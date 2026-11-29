import { isKnownTemplate } from "./templates";
import type { SitePatch } from "./store";
import {
  MAX_WISHES,
  MAX_WISH_LENGTH,
  type DecorKind,
  type FlowerItem,
  type Milestone,
  type SitePhoto,
  type SiteSong,
  type Wish,
} from "./types";

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const DECOR_KINDS: readonly string[] = [
  "rose", "tulip", "peony", "daisy", "leaf",
  "ball", "star", "gift", "candy", "bell",
];

const HEX = /^#[0-9a-fA-F]{6}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

class Invalid extends Error {}

function fail(field: string, why: string): never {
  throw new Invalid(`${field}: ${why}`);
}

function str(v: unknown, field: string, max: number): string {
  if (typeof v !== "string") fail(field, "must be a string");
  if (v.length > max) fail(field, `max ${max} characters`);
  return v;
}

function hex(v: unknown, field: string): string {
  const s = str(v, field, 7);
  if (!HEX.test(s)) fail(field, "must be a #RRGGBB color");
  return s;
}

function num(v: unknown, field: string, min: number, max: number): number {
  if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max) {
    fail(field, `must be a number between ${min} and ${max}`);
  }
  return v;
}

function arr(v: unknown, field: string, max: number): unknown[] {
  if (!Array.isArray(v)) fail(field, "must be an array");
  if (v.length > max) fail(field, `max ${max} items`);
  return v;
}

function obj(v: unknown, field: string): Record<string, unknown> {
  if (typeof v !== "object" || v === null || Array.isArray(v)) fail(field, "must be an object");
  return v as Record<string, unknown>;
}

/** Empty, an https URL, or a site-relative path. Rejects javascript:, data:, //host. */
function mediaUrl(v: unknown, field: string): string {
  const s = str(v, field, 600);
  if (s === "") return s;
  if (/^https:\/\//i.test(s)) return s;
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  return fail(field, "must be an https URL or a relative path");
}

function link(v: unknown, field: string): string {
  const s = str(v, field, 400);
  if (s === "" || /^https:\/\//i.test(s)) return s;
  return fail(field, "must be an https URL");
}

function validDate(v: unknown, field: string): string {
  const s = str(v, field, 10);
  if (!DATE.test(s) || Number.isNaN(new Date(`${s}T00:00:00Z`).getTime())) {
    fail(field, "must be a YYYY-MM-DD date");
  }
  return s;
}

function parsePhotos(v: unknown): SitePhoto[] {
  return arr(v, "photos", 60).map((raw, i) => {
    const p = obj(raw, `photos[${i}]`);
    const type = p.type;
    if (type !== undefined && type !== "image" && type !== "video") {
      fail(`photos[${i}].type`, "must be image or video");
    }
    return {
      id: str(p.id, `photos[${i}].id`, 64),
      url: mediaUrl(p.url, `photos[${i}].url`),
      ...(type ? { type } : {}),
    };
  });
}

function parseMilestones(v: unknown): Milestone[] {
  return arr(v, "milestones", 100).map((raw, i) => {
    const m = obj(raw, `milestones[${i}]`);
    const videoUrl =
      m.videoUrl === undefined || m.videoUrl === ""
        ? undefined
        : mediaUrl(m.videoUrl, `milestones[${i}].videoUrl`);
    return {
      id: str(m.id, `milestones[${i}].id`, 64),
      date: validDate(m.date, `milestones[${i}].date`),
      title: str(m.title, `milestones[${i}].title`, 120),
      description: str(m.description ?? "", `milestones[${i}].description`, 500),
      ...(videoUrl ? { videoUrl } : {}),
    };
  });
}

function parseBouquet(v: unknown): FlowerItem[] {
  return arr(v, "bouquet", 200).map((raw, i) => {
    const f = obj(raw, `bouquet[${i}]`);
    const kind = str(f.kind, `bouquet[${i}].kind`, 20);
    if (!DECOR_KINDS.includes(kind)) fail(`bouquet[${i}].kind`, "unknown kind");
    return {
      id: str(f.id, `bouquet[${i}].id`, 64),
      kind: kind as DecorKind,
      x: num(f.x, `bouquet[${i}].x`, 0, 100),
      y: num(f.y, `bouquet[${i}].y`, 0, 100),
      rotate: num(f.rotate, `bouquet[${i}].rotate`, -180, 180),
      scale: num(f.scale, `bouquet[${i}].scale`, 0.3, 3),
    };
  });
}

function parseWishes(v: unknown): Wish[] {
  return arr(v, "wishes", MAX_WISHES).map((raw, i) => {
    const w = obj(raw, `wishes[${i}]`);
    const from = w.from === undefined || w.from === "" ? undefined : str(w.from, `wishes[${i}].from`, 30);
    return {
      id: str(w.id, `wishes[${i}].id`, 64),
      text: str(w.text, `wishes[${i}].text`, MAX_WISH_LENGTH),
      ...(from ? { from } : {}),
    };
  });
}

function parseSongs(v: unknown): SiteSong[] {
  return arr(v, "songs", 50).map((raw, i) => {
    const s = obj(raw, `songs[${i}]`);
    return {
      id: str(s.id, `songs[${i}].id`, 64),
      title: str(s.title, `songs[${i}].title`, 120),
      artist: str(s.artist, `songs[${i}].artist`, 120),
      url: link(s.url, `songs[${i}].url`),
    };
  });
}

/**
 * Validates an untrusted edit request. Unknown keys are dropped; known keys that
 * are present must be well-formed. Absent keys stay undefined so they are not touched.
 */
export function parseSitePatch(input: unknown): Result<SitePatch> {
  try {
    const b = obj(input, "body");
    const patch: SitePatch = {};

    if (b.templateId !== undefined) {
      if (!isKnownTemplate(b.templateId)) fail("templateId", "unknown template");
      patch.templateId = b.templateId;
    }
    if (b.coupleNames !== undefined) patch.coupleNames = str(b.coupleNames, "coupleNames", 80);
    if (b.startDate !== undefined) patch.startDate = validDate(b.startDate, "startDate");
    if (b.theme !== undefined) {
      const t = obj(b.theme, "theme");
      patch.theme = { primary: hex(t.primary, "theme.primary"), accent: hex(t.accent, "theme.accent") };
    }
    if (b.letterTitle !== undefined) patch.letterTitle = str(b.letterTitle, "letterTitle", 120);
    if (b.letterBody !== undefined) patch.letterBody = str(b.letterBody, "letterBody", 5000);
    if (b.songTitle !== undefined) patch.songTitle = str(b.songTitle, "songTitle", 120);
    if (b.songArtist !== undefined) patch.songArtist = str(b.songArtist, "songArtist", 120);
    if (b.songUrl !== undefined) patch.songUrl = link(b.songUrl, "songUrl");
    if (b.photos !== undefined) patch.photos = parsePhotos(b.photos);
    if (b.milestones !== undefined) patch.milestones = parseMilestones(b.milestones);
    if (b.bouquet !== undefined) patch.bouquet = parseBouquet(b.bouquet);
    if (b.bouquetNote !== undefined) patch.bouquetNote = str(b.bouquetNote, "bouquetNote", 60);
    if (b.bouquetNoteColor !== undefined) patch.bouquetNoteColor = hex(b.bouquetNoteColor, "bouquetNoteColor");
    if (b.backgroundImage !== undefined) patch.backgroundImage = mediaUrl(b.backgroundImage, "backgroundImage");
    if (b.envelopeImage !== undefined) patch.envelopeImage = mediaUrl(b.envelopeImage, "envelopeImage");
    if (b.introImage !== undefined) patch.introImage = mediaUrl(b.introImage, "introImage");
    if (b.sealImage !== undefined) patch.sealImage = mediaUrl(b.sealImage, "sealImage");
    if (b.letterImage !== undefined) patch.letterImage = mediaUrl(b.letterImage, "letterImage");
    if (b.celebrationVideo !== undefined) patch.celebrationVideo = mediaUrl(b.celebrationVideo, "celebrationVideo");
    if (b.voiceMessageUrl !== undefined) patch.voiceMessageUrl = mediaUrl(b.voiceMessageUrl, "voiceMessageUrl");
    if (b.proposerGender !== undefined) {
      if (b.proposerGender !== "male" && b.proposerGender !== "female") {
        fail("proposerGender", "must be male or female");
      }
      patch.proposerGender = b.proposerGender;
    }
    if (b.songs !== undefined) patch.songs = parseSongs(b.songs);
    if (b.wishes !== undefined) patch.wishes = parseWishes(b.wishes);

    return { ok: true, value: patch };
  } catch (e) {
    if (e instanceof Invalid) return { ok: false, error: e.message };
    throw e;
  }
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === "string" && slug.length >= 3 && slug.length <= 40 && SLUG.test(slug);
}
