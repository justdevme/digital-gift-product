import type { Metadata } from "next";
import { WrappedTemplate } from "@/components/WrappedTemplate";
import { TemplateTopBar } from "@/components/TemplateTopBar";

export const metadata: Metadata = {
  title: "Mẫu Wrapped cặp đôi — đắm say",
  description: "Xem thử mẫu tổng kết năm cho cặp đôi: số ngày bên nhau, bài hát của năm, những con số và tấm thẻ Wrapped của hai người.",
};

export default function TemplateWrapped() {
  return (
    <WrappedTemplate
      coupleNames="An & Minh"
      startDate="2024-06-10"
      theme={{ primary: "#0E0609", accent: "#E8577A" }}
      letterTitle="Cảm ơn em vì một năm"
      letterBody={
        "Tin nhắn đã gửi cho nhau: 48.210 | trung bình 132 tin mỗi ngày\nCuộc gọi sau 12 giờ đêm: 312 | dài nhất 4 tiếng 17 phút\nMón ăn chung nhiều nhất: Lẩu Thái | 27 lần, lần nào cũng gọi thêm nấm\nLần giận nhau: 7 | và làm lành đủ cả 7\nKiểu cặp đôi: Người im lặng & người hay nói | Một người kể, một người nghe.; Giận nhau không quá một đêm.; Món tráng miệng luôn chia đôi.\nNăm nay có nhiều thứ thay đổi, chỉ có em là vẫn vậy.\nNăm sau mình đi Đà Lạt, nuôi thêm một con mèo, và vẫn gọi nhau sau 12 giờ đêm nhé."
      }
      songTitle="Người Im Lặng Gặp Người Hay Nói"
      songArtist="HIEUTHUHAI"
      songUrl="https://open.spotify.com/track/0wvpRHXXuImyrccNEPAXBo"
      photos={[]}
      milestones={[
        { id: "m1", date: "2026-02-14", title: "Valentine ở Hội An", description: "" },
        { id: "m2", date: "2026-05-01", title: "Chuyến biển đầu tiên", description: "" },
        { id: "m3", date: "2026-08-20", title: "Ra mắt gia đình", description: "" },
        { id: "m4", date: "2026-10-03", title: "Nhận nuôi bé mèo Mochi", description: "" },
        { id: "m5", date: "2026-11-28", title: "Lần đầu nấu bữa tối chung", description: "" },
      ]}
      topBar={<TemplateTopBar className="bg-[#07030A] text-[#F6BFCB]/80" />}
    />
  );
}
