/** Zalo / Messenger link customers use to order. Set NEXT_PUBLIC_CONTACT_URL (https only); empty hides the order buttons. */
const raw = process.env.NEXT_PUBLIC_CONTACT_URL ?? "";

export const CONTACT_URL = /^https:\/\//i.test(raw) ? raw : "";
