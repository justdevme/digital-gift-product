import { GiftBoxTemplate } from "@/components/GiftBoxTemplate";
import { TemplateTopBar } from "@/components/TemplateTopBar";

export default function TemplateHopQua() {
  return (
    <GiftBoxTemplate
      coupleNames="An & Minh"
      theme={{ primary: "#b8577a", accent: "#cfe3c3" }}
      songs={[
        { id: "1", title: "Perfect", artist: "Ed Sheeran", url: "https://open.spotify.com/track/0tgVpDi06FyKpA1z0VMD4v" },
        { id: "2", title: "Can't Help Falling in Love", artist: "Elvis Presley", url: "https://open.spotify.com/track/44AyOl4qVkzS48vBsbNXaC" },
        { id: "3", title: "Starboy", artist: "The Weeknd, Daft Punk", url: "https://open.spotify.com/track/7MXVkk9YMctZqd1Srtv4MB" },
      ]}
      bouquet={[]}
      bouquetNote="Yêu em rất nhiều"
      bouquetNoteColor="#b8577a"
      photos={[]}
      topBar={<TemplateTopBar className="bg-[#3d2130] text-[#f4f1eb]" />}
    />
  );
}
