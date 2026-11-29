import type { Metadata } from "next";
import { AnniversaryTemplate } from "@/components/AnniversaryTemplate";
import { TemplateTopBar } from "@/components/TemplateTopBar";

export const metadata: Metadata = {
  title: "Mẫu Kỷ niệm — đắm say",
  description: "Xem thử mẫu kỷ niệm: nhẫn vàng, đồng hồ đếm ngày bên nhau, cột mốc kèm video và lá thư dưới ánh rượu vang.",
};

export default function TemplateKyNiem() {
  return (
    <AnniversaryTemplate
      coupleNames="An & Minh"
      startDate="2023-03-14"
      theme={{ primary: "#4A1420", accent: "#D9BE86" }}
      letterTitle="Gửi em, sau từng ấy ngày"
      letterBody={
        "Có những buổi sáng anh tỉnh dậy và thấy mình may mắn đến lạ: vì em vẫn ở đây.\n\nCảm ơn em vì đã kiên nhẫn với anh, vì những lần mình giận nhau rồi lại cười. Anh muốn đi cùng em thêm thật nhiều năm nữa."
      }
      songTitle="Perfect"
      songArtist="Ed Sheeran"
      songUrl="https://open.spotify.com/track/0tgVpDi06FyKpA1z0VMD4v"
      photos={[]}
      milestones={[
        { id: "m1", date: "2023-03-14", title: "Buổi hẹn đầu tiên", description: "Quán cà phê nhỏ cuối con hẻm." },
        { id: "m2", date: "2023-09-02", title: "Chuyến biển đầu tiên", description: "Em sợ sóng nhưng vẫn chạy ra trước." },
        { id: "m3", date: "2024-12-24", title: "Giáng sinh đầu tiên", description: "Lạc nhau giữa đám đông rồi lại tìm thấy nhau." },
      ]}
      topBar={<TemplateTopBar className="bg-[#2A0B12] text-[#D9BE86]" />}
    />
  );
}
