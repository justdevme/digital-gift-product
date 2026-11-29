import type { Metadata } from "next";
import { ChristmasTemplate } from "@/components/ChristmasTemplate";
import { TemplateTopBar } from "@/components/TemplateTopBar";

export const metadata: Metadata = {
  title: "Quả châu ước nguyện (Giáng sinh) — đắm say",
  description: "Xem thử mẫu Giáng sinh: quả châu khắc tên, hộp quà nhung, bưu thiếp, sổ ảnh lật trang và cây thông điều ước.",
};

export default function TemplateGiangSinh() {
  return (
    <ChristmasTemplate
      coupleNames="An & Minh"
      startDate="2024-06-10"
      theme={{ primary: "#8E1C16", accent: "#D2AE5C" }}
      letterTitle="Gửi em, mùa Giáng sinh này"
      letterBody={
        "Năm nay trời lạnh sớm, nhưng anh chẳng thấy lạnh chút nào — vì có em ở đây.\n\nCảm ơn em đã cùng anh đi qua thêm một mùa đông nữa. Anh mong năm nào mình cũng được cùng nhau treo một món quà lên cây thông này.\n\nGiáng sinh an lành nhé, người thương của anh."
      }
      songTitle="All I Want for Christmas Is You"
      songArtist="Mariah Carey"
      songUrl="https://open.spotify.com/track/0bYg9bo50gSsH3LtXe2SQn"
      photos={[]}
      milestones={[
        { id: "m1", date: "2024-06-10", title: "Ngày đầu tiên quen nhau", description: "" },
        {
          id: "m2",
          date: "2024-12-24",
          title: "Đêm Giáng sinh đầu tiên",
          description: "Đi nhà thờ Đức Bà, lạc nhau giữa đám đông rồi lại tìm thấy nhau.",
        },
        { id: "m3", date: "2025-12-24", title: "Giáng sinh thứ hai, lần đầu tự trang trí cây thông", description: "" },
      ]}
      wishes={[
        { id: "w1", text: "Mong năm nào mình cũng được cùng nhau ghim điều ước lên cây này.", from: "An" },
        { id: "w2", text: "Cùng nhau đi Đà Lạt một chuyến thật dài.", from: "Minh" },
        { id: "w3", text: "Được nấu cho em một bữa tối Giáng sinh.", from: "An" },
        { id: "w4", text: "Mãi bình yên như lúc này.", from: "Minh" },
        { id: "w5", text: "Nuôi một bé mèo tên là Noel." },
        { id: "w6", text: "Ba mẹ hai bên luôn khoẻ mạnh.", from: "An" },
        { id: "w7", text: "Một ngôi nhà nhỏ có cây thông thật." },
      ]}
      topBar={<TemplateTopBar className="bg-pine-950 text-xmas-gold-soft" />}
    />
  );
}
