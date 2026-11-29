export type SiteTheme = {
  primary: string;
  accent: string;
};

export type MediaType = "image" | "video";

export type SitePhoto = {
  id: string;
  url: string;
  type?: MediaType;
};

export type Milestone = {
  id: string;
  date: string;
  title: string;
  description: string;
  /** Optional video clip shown with this milestone. */
  videoUrl?: string;
};

export type FlowerKind = "rose" | "tulip" | "peony" | "daisy" | "leaf";

/** Christmas template: ornaments hung on the tree instead of flowers in a vase. */
export type OrnamentKind = "ball" | "star" | "gift" | "candy" | "bell";

/** Christmas wish tree: one pinned paper note. */
export type Wish = {
  id: string;
  text: string;
  /** Who wrote it, e.g. "An". Optional. */
  from?: string;
};

export const MAX_WISHES = 20;
export const MAX_WISH_LENGTH = 90;

export type DecorKind = FlowerKind | OrnamentKind;

export type FlowerItem = {
  id: string;
  kind: DecorKind;
  x: number;
  y: number;
  rotate: number;
  scale: number;
};

export type SiteSong = {
  id: string;
  title: string;
  artist: string;
  url: string;
};

export type SiteData = {
  slug: string;
  templateId: string;
  passcodeHash: string;
  /** sha256 of the active session token — the token itself lives only in the cookie. */
  sessionHash: string | null;
  failedAttempts: number;
  lockedUntil: string | null;
  coupleNames: string;
  startDate: string;
  theme: SiteTheme;
  letterTitle: string;
  letterBody: string;
  songTitle: string;
  songArtist: string;
  songUrl: string;
  photos: SitePhoto[];
  milestones: Milestone[];
  bouquet: FlowerItem[];
  bouquetNote: string;
  bouquetNoteColor: string;
  /** Love-letter template only: background photo behind the envelope/letter. */
  backgroundImage?: string;
  /** Love-letter / note-hong templates: envelope image shown before opening. */
  envelopeImage?: string;
  /** Love-letter template only: wax-seal / cameo image on the opened letter. */
  sealImage?: string;
  /** Note-hong template only: torn-paper + wax-seal artwork behind the opened letter. */
  letterImage?: string;
  /** Love-letter template only: who is confessing — flips "anh"/"em" pronouns. */
  proposerGender?: "male" | "female";
  /** Love-letter template only: video shown after "Có" is confirmed. */
  celebrationVideo?: string;
  /** Gift-box template only: list of songs shown on the "OUR SONGS" ticket. */
  songs?: SiteSong[];
  /** Gift-box template only: voice message audio played next to the bouquet. */
  voiceMessageUrl?: string;
  /** Christmas template only: wishes pinned on the wish tree. */
  wishes?: Wish[];
  /** Newer templates: made-to-order opening painting (e.g. ornament engraved with the recipient's letter). */
  introImage?: string;
};

export type PublicSiteData = Omit<
  SiteData,
  "passcodeHash" | "sessionHash" | "failedAttempts" | "lockedUntil"
>;
