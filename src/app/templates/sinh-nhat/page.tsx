import type { Metadata } from "next";
import { BirthdayTemplate } from "@/components/BirthdayTemplate";
import { TemplateTopBar } from "@/components/TemplateTopBar";

export const metadata: Metadata = {
  title: "Mẫu Sinh nhật — đắm say",
  description: "Xem thử mẫu sinh nhật: thổi nến trên chiếc bánh hai tầng, lời chúc, sổ ảnh và một năm qua.",
};

export default function TemplateSinhNhat() {
  return (
    <BirthdayTemplate
      coupleNames="An & Minh"
      startDate="2024-06-10"
      theme={{ primary: "#2E241D", accent: "#B8913F" }}
      letterTitle="Gửi em, ngày sinh nhật"
      letterBody={
        "Hôm nay em lại lớn thêm một tuổi, mà với anh em vẫn là cô gái ngồi cười ở góc quán cà phê hôm nào.\n\nChúc em một năm mới thật nhẹ nhàng: ngủ đủ giấc, ăn thật ngon, và có thật nhiều điều khiến em bật cười.\n\nAnh ở đây, như mọi năm."
      }
      songTitle="Can't Help Falling in Love"
      songArtist="Elvis Presley"
      songUrl="https://open.spotify.com/track/44AyOl4qVkzS48vBsbNXaC"
      photos={[]}
      milestones={[
        { id: "m1", date: "2025-02-14", title: "Valentine đầu tiên", description: "Em nấu mì, anh rửa chén." },
        { id: "m2", date: "2025-07-20", title: "Chuyến đi biển", description: "Em ngủ quên trên vai anh suốt đường về." },
        { id: "m3", date: "2025-11-02", title: "Em được thăng chức", description: "Mình ăn mừng bằng một nồi lẩu." },
      ]}
      topBar={<TemplateTopBar className="bg-[#2E241D] text-[#F8F3EC]" />}
    />
  );
}
