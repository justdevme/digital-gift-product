import { promises as fs } from "fs";
import path from "path";
import { getSupabase, isSupabaseConfigured } from "./supabase";
import type { PublicSiteData, SiteData } from "./types";

/**
 * Two interchangeable backends behind one API:
 *  - Supabase Postgres when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set (production)
 *  - a local JSON file otherwise, so `npm run dev` works with zero setup
 */

export const MAX_LOGIN_FAILURES = 5;
export const LOCKOUT_MINUTES = 15;

type SiteRow = {
  slug: string;
  template_id: string;
  passcode_hash: string;
  session_hash: string | null;
  failed_attempts: number;
  locked_until: string | null;
  data: Omit<
    SiteData,
    "slug" | "templateId" | "passcodeHash" | "sessionHash" | "failedAttempts" | "lockedUntil"
  >;
};

function rowToSite(row: SiteRow): SiteData {
  return {
    ...row.data,
    slug: row.slug,
    templateId: row.template_id,
    passcodeHash: row.passcode_hash,
    sessionHash: row.session_hash,
    failedAttempts: row.failed_attempts,
    lockedUntil: row.locked_until,
  };
}

function splitContent(site: SiteData): SiteRow["data"] {
  const {
    slug,
    templateId,
    passcodeHash,
    sessionHash,
    failedAttempts,
    lockedUntil,
    ...content
  } = site;
  void [slug, templateId, passcodeHash, sessionHash, failedAttempts, lockedUntil];
  return content;
}

// ---------- local JSON backend ----------

const DATA_FILE = path.join(process.cwd(), "data", "sites.json");

type LocalSite = Partial<SiteData> & { slug: string; sessionToken?: unknown };

async function readLocal(): Promise<SiteData[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const sites = JSON.parse(raw) as LocalSite[];
    return sites.map((s) => {
      // Files written before auth hardening carried a plaintext `sessionToken`.
      const { sessionToken, ...rest } = s;
      void sessionToken;
      return {
        sessionHash: null,
        failedAttempts: 0,
        lockedUntil: null,
        ...rest,
      } as SiteData;
    });
  } catch {
    return [];
  }
}

async function writeLocal(sites: SiteData[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(sites, null, 2), "utf-8");
}

// ---------- public API ----------

export async function getSite(slug: string): Promise<SiteData | null> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("sites")
      .select("*")
      .eq("slug", slug)
      .maybeSingle<SiteRow>();
    if (error) throw new Error(`getSite failed: ${error.message}`);
    return data ? rowToSite(data) : null;
  }
  const sites = await readLocal();
  return sites.find((s) => s.slug === slug) ?? null;
}

export function toPublicSite(site: SiteData): PublicSiteData {
  const { passcodeHash, sessionHash, failedAttempts, lockedUntil, ...publicData } = site;
  void [passcodeHash, sessionHash, failedAttempts, lockedUntil];
  return publicData;
}

export type SitePatch = Partial<
  Pick<
    SiteData,
    | "templateId"
    | "coupleNames"
    | "startDate"
    | "theme"
    | "letterTitle"
    | "letterBody"
    | "songTitle"
    | "songArtist"
    | "songUrl"
    | "photos"
    | "milestones"
    | "bouquet"
    | "bouquetNote"
    | "bouquetNoteColor"
    | "backgroundImage"
    | "envelopeImage"
    | "sealImage"
    | "letterImage"
    | "introImage"
    | "proposerGender"
    | "celebrationVideo"
    | "songs"
    | "voiceMessageUrl"
    | "wishes"
  >
>;

export async function updateSite(slug: string, patch: SitePatch): Promise<SiteData | null> {
  // Fields missing from the request arrive as undefined; skip them so a partial
  // update never wipes existing data.
  const defined = Object.fromEntries(
    Object.entries(patch).filter(([, value]) => value !== undefined)
  ) as SitePatch;

  const current = await getSite(slug);
  if (!current) return null;
  const next: SiteData = { ...current, ...defined };

  if (isSupabaseConfigured()) {
    const { error } = await getSupabase()
      .from("sites")
      .update({ template_id: next.templateId, data: splitContent(next) })
      .eq("slug", slug);
    if (error) throw new Error(`updateSite failed: ${error.message}`);
    return next;
  }

  const sites = await readLocal();
  const index = sites.findIndex((s) => s.slug === slug);
  if (index === -1) return null;
  sites[index] = next;
  await writeLocal(sites);
  return next;
}

export type NewSite = {
  slug: string;
  templateId: string;
  passcodeHash: string;
  content: Omit<
    SiteData,
    "slug" | "templateId" | "passcodeHash" | "sessionHash" | "failedAttempts" | "lockedUntil"
  >;
};

/** Returns false when the slug is already taken. */
export async function createSite(input: NewSite): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const { error } = await getSupabase().from("sites").insert({
      slug: input.slug,
      template_id: input.templateId,
      passcode_hash: input.passcodeHash,
      data: input.content,
    });
    if (error) {
      if (error.code === "23505") return false;
      throw new Error(`createSite failed: ${error.message}`);
    }
    return true;
  }

  const sites = await readLocal();
  if (sites.some((s) => s.slug === input.slug)) return false;
  sites.push({
    ...input.content,
    slug: input.slug,
    templateId: input.templateId,
    passcodeHash: input.passcodeHash,
    sessionHash: null,
    failedAttempts: 0,
    lockedUntil: null,
  });
  await writeLocal(sites);
  return true;
}

type LoginState = Pick<SiteData, "sessionHash" | "failedAttempts" | "lockedUntil">;

async function setLoginState(slug: string, state: Partial<LoginState>): Promise<void> {
  if (isSupabaseConfigured()) {
    const columns: Record<string, unknown> = {};
    if ("sessionHash" in state) columns.session_hash = state.sessionHash;
    if ("failedAttempts" in state) columns.failed_attempts = state.failedAttempts;
    if ("lockedUntil" in state) columns.locked_until = state.lockedUntil;
    const { error } = await getSupabase().from("sites").update(columns).eq("slug", slug);
    if (error) throw new Error(`setLoginState failed: ${error.message}`);
    return;
  }
  const sites = await readLocal();
  const index = sites.findIndex((s) => s.slug === slug);
  if (index === -1) return;
  sites[index] = { ...sites[index], ...state };
  await writeLocal(sites);
}

export function isLockedOut(site: SiteData, now = new Date()): boolean {
  return Boolean(site.lockedUntil && new Date(site.lockedUntil) > now);
}

/** Records a wrong passcode; after MAX_LOGIN_FAILURES the site locks for LOCKOUT_MINUTES. */
export async function recordLoginFailure(site: SiteData): Promise<void> {
  const failedAttempts = site.failedAttempts + 1;
  const lock = failedAttempts >= MAX_LOGIN_FAILURES;
  await setLoginState(site.slug, {
    failedAttempts: lock ? 0 : failedAttempts,
    lockedUntil: lock ? new Date(Date.now() + LOCKOUT_MINUTES * 60_000).toISOString() : null,
  });
}

export async function startSession(slug: string, sessionHash: string): Promise<void> {
  await setLoginState(slug, { sessionHash, failedAttempts: 0, lockedUntil: null });
}

export type SiteSummary = {
  slug: string;
  templateId: string;
  coupleNames: string;
  createdAt: string | null;
};

export async function listSites(limit = 200): Promise<SiteSummary[]> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("sites")
      .select("slug, template_id, created_at, data")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw new Error(`listSites failed: ${error.message}`);
    return (data ?? []).map((r) => ({
      slug: r.slug,
      templateId: r.template_id,
      coupleNames: typeof r.data?.coupleNames === "string" ? r.data.coupleNames : "",
      createdAt: r.created_at,
    }));
  }
  return (await readLocal()).slice(0, limit).map((s) => ({
    slug: s.slug,
    templateId: s.templateId,
    coupleNames: s.coupleNames ?? "",
    createdAt: null,
  }));
}

/** Replaces the passcode, signs out whoever was logged in, and clears any lockout. */
export async function replacePasscode(slug: string, passcodeHash: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("sites")
      .update({ passcode_hash: passcodeHash, session_hash: null, failed_attempts: 0, locked_until: null })
      .eq("slug", slug)
      .select("slug");
    if (error) throw new Error(`replacePasscode failed: ${error.message}`);
    return (data?.length ?? 0) > 0;
  }
  const sites = await readLocal();
  const index = sites.findIndex((s) => s.slug === slug);
  if (index === -1) return false;
  sites[index] = { ...sites[index], passcodeHash, sessionHash: null, failedAttempts: 0, lockedUntil: null };
  await writeLocal(sites);
  return true;
}
