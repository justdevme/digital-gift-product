import { NoteCardTemplate } from "@/components/NoteCardTemplate";
import { TemplateTopBar } from "@/components/TemplateTopBar";

export default function TemplateNoteHong() {
  return (
    <NoteCardTemplate
      coupleNames="Anh & Em"
      theme={{ primary: "#d1668c", accent: "#fbe4ec" }}
      message="Tui iu em nhìu lắm đóooooooo"
      envelopeImage="/template-assets/note-hong/envelope.jpg"
      letterImage="/template-assets/note-hong/letter-bg.jpg"
      songTitle="xương rồng (intro)"
      songArtist="Dangrangto, DONAL"
      songUrl="https://open.spotify.com/track/6CTdPSNvUYw7UjerVIkUia"
      milestoneDate="2026-03-14"
      topBar={<TemplateTopBar className="bg-[#d1668c] text-white" hoverClass="hover:text-white/80" />}
    />
  );
}
