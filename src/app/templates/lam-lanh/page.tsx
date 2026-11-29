import type { Metadata } from "next";
import { ApologyTemplate } from "@/components/ApologyTemplate";
import { TemplateTopBar } from "@/components/TemplateTopBar";

export const metadata: Metadata = {
  title: "Mẫu Làm lành — đắm say",
  description: "Xem thử mẫu làm lành: lời xin lỗi trên thẻ kính mờ, danh sách lời hứa và phiếu hẹn khi được tha thứ.",
};

export default function TemplateLamLanh() {
  return (
    <ApologyTemplate
      coupleNames="An & Minh"
      startDate="2024-06-10"
      theme={{ primary: "#2E1823", accent: "#C9A25A" }}
      letterTitle="Anh có lời muốn nói"
      letterBody={
        "Anh xin lỗi vì hôm qua đã nói lớn tiếng với em.\nĐáng lẽ anh phải nghe em nói hết.\nMột ngày không có tin nhắn của em, dài lắm.\n- Không cáu khi đói nữa\n- Trả lời tin nhắn thật sớm\n- Cuối tuần đưa em đi ăn\n- Nghe hết rồi mới nói"
      }
      songTitle="Perfect"
      songArtist="Ed Sheeran"
      songUrl="https://open.spotify.com/track/0tgVpDi06FyKpA1z0VMD4v"
      photos={[]}
      milestones={[
        { id: "m1", date: "2024-06-10", title: "Ngày đầu tiên quen nhau", description: "" },
        { id: "m2", date: "2025-02-14", title: "Valentine đầu tiên", description: "Em nấu mì, anh rửa chén." },
      ]}
      topBar={<TemplateTopBar className="bg-[#2E1823] text-[#F1E2E8]" />}
    />
  );
}
