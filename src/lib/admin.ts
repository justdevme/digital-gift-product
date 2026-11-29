import { createHash } from "crypto";
import { cookies, headers } from "next/headers";
import { safeEqualStrings } from "./auth";

export const ADMIN_COOKIE = "dam_say_admin";
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_SECRET);
}

/** What the admin cookie holds: derived from the secret so the secret itself never sits in a cookie. */
export function adminCookieValue(): string {
  return createHash("sha256")
    .update(`dam-say-admin:${process.env.ADMIN_SECRET ?? ""}`)
    .digest("hex");
}

export function secretMatches(candidate: string): boolean {
  const secret = process.env.ADMIN_SECRET;
  return Boolean(secret) && safeEqualStrings(candidate, secret as string);
}

/** True for a request carrying either the admin cookie (browser) or a Bearer secret (curl/scripts). */
export async function isAdmin(): Promise<boolean> {
  if (!adminConfigured()) return false;

  const bearer = (await headers()).get("authorization")?.replace(/^Bearer\s+/i, "");
  if (bearer && secretMatches(bearer)) return true;

  const cookie = (await cookies()).get(ADMIN_COOKIE)?.value;
  return Boolean(cookie) && safeEqualStrings(cookie as string, adminCookieValue());
}
