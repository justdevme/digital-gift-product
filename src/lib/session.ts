import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isAdmin } from "./admin";
import { sessionMatches } from "./auth";
import { getSite } from "./store";
import type { SiteData } from "./types";

export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export function sessionCookieName(slug: string) {
  return `dam_say_session_${slug}`;
}

export async function readSessionToken(slug: string): Promise<string | undefined> {
  return (await cookies()).get(sessionCookieName(slug))?.value;
}

/** The customer holding the site's session cookie, or the operator, may edit a site. */
export async function canEdit(site: SiteData): Promise<boolean> {
  if (sessionMatches(await readSessionToken(site.slug), site.sessionHash)) return true;
  return isAdmin();
}

export async function requireOwner(
  slug: string
): Promise<{ site: SiteData } | { response: NextResponse }> {
  const site = await getSite(slug);
  if (!site) {
    return { response: NextResponse.json({ error: "not_found" }, { status: 404 }) };
  }
  if (!(await canEdit(site))) {
    return { response: NextResponse.json({ error: "unauthorized" }, { status: 401 }) };
  }
  return { site };
}
