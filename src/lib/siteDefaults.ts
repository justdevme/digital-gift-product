import { getTemplate } from "./templates";
import type { NewSite } from "./store";

/** Starting content for a brand-new customer site; the customer edits it afterwards. */
export function defaultContent(templateId: string, coupleNames: string): NewSite["content"] {
  const theme = getTemplate(templateId)?.defaultTheme ?? { primary: "#6B1E2C", accent: "#E8C9B4" };
  const today = new Date().toISOString().slice(0, 10);
  return {
    coupleNames,
    startDate: today,
    theme,
    letterTitle: "Gửi người thương",
    letterBody: "Viết vài dòng thật lòng ở đây nhé.",
    songTitle: "",
    songArtist: "",
    songUrl: "",
    photos: [],
    milestones: [],
    bouquet: [],
    bouquetNote: "",
    bouquetNoteColor: theme.primary,
    songs: [],
    wishes: [],
    proposerGender: "female",
  };
}
