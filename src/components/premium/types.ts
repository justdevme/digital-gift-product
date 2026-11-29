import type { ReactNode } from "react";
import type { Milestone, SitePhoto, SiteTheme } from "@/lib/types";

/** Props shared by the four newer templates (sinh-nhat, ky-niem, to-tinh, lam-lanh). */
export type PremiumTemplateProps = {
  slug?: string;
  /** "An & Minh": the first name is the person the gift is for. */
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
  /** Per-customer opening painting (with their engraved letter). Falls back to the demo artwork. */
  introImage?: string;
  topBar?: ReactNode;
};
