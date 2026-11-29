import { LoveLetterTemplate } from "@/components/LoveLetterTemplate";
import { TemplateTopBar } from "@/components/TemplateTopBar";

export default function TemplateLoveLetter() {
  return (
    <LoveLetterTemplate
      coupleNames="An & Minh"
      theme={{ primary: "#8fa48c", accent: "#f4f1eb" }}
      letterTitle="Gửi Tùng Anh dấu yêu,"
      letterBody={`Suốt những năm tháng dại khờ, em vẫn luôn tự hỏi tình yêu rốt cuộc là gì. Trong trí tưởng tượng của em, tình yêu từng là ánh trăng rằm xua tan bóng tối, là chiếc kẹo bông ngọt ngào buổi tan trường, hay là chốn nương náu, vỗ về mỗi khi gục ngã.
Ngày đó, với sự ngô nghê non nớt, em từng thấy nực cười trước cụm từ "tình yêu không điều kiện". Thế là em cứ rong ruổi, mải miết đi tìm một đáp án chính xác cho riêng mình.
Cho đến khi gặp anh, mọi thắc mắc ngày ấy bỗng nhiên chẳng còn quan trọng nữa.
Nhờ có anh, em nhận ra mình không cần phải đi tìm một định nghĩa nào lớn lao cả. Tình yêu với em bây giờ chỉ đơn giản là sự bình yên và chân thành khi chúng mình ở cạnh nhau.`}
      backgroundImage="https://i.postimg.cc/pmmTxWGV/787d8569-8c9d-4df9-8ef4-1ea26d471081.jpg"
      songUrl="https://open.spotify.com/track/5WkuMbkHX7yR7nnBKCn7tV"
      topBar={<TemplateTopBar className="bg-[#38222e] text-[#f4f1eb]" />}
    />
  );
}
