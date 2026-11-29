import { CoupleTemplate } from "@/components/CoupleTemplate";
import { TemplateTopBar } from "@/components/TemplateTopBar";

export default function TemplateRuouVang() {
  return (
    <CoupleTemplate
      coupleNames="An & Minh"
      startDate="2024-06-10"
      theme={{ primary: "#6B1E2C", accent: "#E8C9B4" }}
      letterTitle="một lá thư cho em"
      letterBody="Cảm ơn vì đã chọn anh, giữa muôn vàn lựa chọn khác..."
      songTitle="Perfect"
      songArtist="Ed Sheeran"
      songUrl="https://open.spotify.com/track/0tgVpDi06FyKpA1z0VMD4v"
      photos={[]}
      milestones={[
        { id: "m1", date: "2024-06-10", title: "Ngày đầu tiên quen nhau", description: "" },
        { id: "m2", date: "2024-12-24", title: "Giáng sinh đầu tiên cùng nhau", description: "" },
      ]}
      bouquet={[
        { id: "f1", kind: "rose", x: 50, y: 42, rotate: -6, scale: 1.15 },
        { id: "f2", kind: "tulip", x: 34, y: 53, rotate: 8, scale: 0.95 },
        { id: "f3", kind: "peony", x: 66, y: 53, rotate: -10, scale: 0.95 },
        { id: "f4", kind: "leaf", x: 44, y: 62, rotate: 16, scale: 0.85 },
        { id: "f5", kind: "leaf", x: 58, y: 62, rotate: -16, scale: 0.85 },
      ]}
      bouquetNote="Yêu em rất nhiều"
      bouquetNoteColor="#6B1E2C"
      topBar={<TemplateTopBar className="bg-wine-900 text-gold" />}
    />
  );
}
