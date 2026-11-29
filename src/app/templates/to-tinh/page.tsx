import type { Metadata } from "next";
import { ProposalTemplate } from "@/components/ProposalTemplate";
import { TemplateTopBar } from "@/components/TemplateTopBar";

export const metadata: Metadata = {
  title: "Mẫu Tỏ tình — đắm say",
  description: "Xem thử mẫu tỏ tình: bẻ dấu sáp mở thư, đọc từng dòng, và câu hỏi với nút “không” biết chạy trốn.",
};

export default function TemplateToTinh() {
  return (
    <ProposalTemplate
      coupleNames="An & Minh"
      startDate="2026-03-14"
      theme={{ primary: "#6A0A16", accent: "#B88E3C" }}
      letterTitle="An à,"
      letterBody={
        "Từ hôm mình ngồi chung bàn ở thư viện, anh đã muốn nói điều này. Anh thích cách em cười khi đọc được một câu hay, thích cả lúc em cau mày giải bài.\n\nAnh không giỏi nói, nên anh viết cho em lá thư này.\n\nMong là em đọc đến hết."
      }
      songTitle="Perfect"
      songArtist="Ed Sheeran"
      songUrl="https://open.spotify.com/track/0tgVpDi06FyKpA1z0VMD4v"
      photos={[]}
      milestones={[
        { id: "m1", date: "2026-01-09", title: "Ngày đầu ngồi chung bàn", description: "" },
        { id: "m2", date: "2026-02-20", title: "Lần đầu đi ăn cùng nhau", description: "" },
      ]}
      topBar={<TemplateTopBar className="bg-[#6A0A16] text-[#F5E4DA]" />}
    />
  );
}
