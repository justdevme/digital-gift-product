import type { SiteTheme } from "./types";

export type TemplateInfo = {
  id: string;
  name: string;
  /** The occasion this template is for, e.g. "Giáng sinh". */
  occasion: string;
  description: string;
  defaultTheme: SiteTheme;
  /** Painting shown on the gallery card (also the opening scene of the template). */
  cover: string;
  /** Colour behind the cover while it loads. */
  coverBg: string;
  /** What the made-to-order design is for this template (the engraved letter, the wax seal, ...). */
  customNote: string;
  /** Shown as a badge on the template gallery. */
  badge?: string;
};

export const TEMPLATES: TemplateInfo[] = [
  {
    id: "giang-sinh",
    name: "Quả châu ước nguyện",
    occasion: "Giáng sinh",
    description:
      "Quả châu đỏ khắc tên người nhận đung đưa trên nền xanh ngọc. Chạm vào là hộp quà nhung hiện ra, rồi bưu thiếp, quyển sổ ảnh lật trang và cây thông điều ước để hai bạn cùng treo quà.",
    defaultTheme: { primary: "#8E1C16", accent: "#D2AE5C" },
    cover: "/premium/ornament.webp",
    coverBg: "#0B241D",
    customNote: "chữ cái của người nhận khắc vàng trên quả châu",
    badge: "mùa noel",
  },
  {
    id: "sinh-nhat",
    name: "Thổi nến ước nguyện",
    occasion: "Sinh nhật",
    description:
      "Chạm để thổi nến trên chiếc bánh hai tầng viền vàng, kim tuyến rơi. Tiếp theo là lời chúc, quyển sổ ảnh và một năm qua của người ấy.",
    defaultTheme: { primary: "#2E241D", accent: "#B8913F" },
    cover: "/premium/cake.webp",
    coverBg: "#E3C6B1",
    customNote: "số tuổi, màu bánh và dòng chữ trên bánh theo ý bạn",
  },
  {
    id: "ky-niem",
    name: "Ngày mình yêu",
    occasion: "Kỷ niệm",
    description:
      "Hai chiếc nhẫn vàng mở màn, đồng hồ đếm từng ngày bên nhau, dòng thời gian cột mốc kèm video và lá thư dưới ánh rượu vang.",
    defaultTheme: { primary: "#4A1420", accent: "#D9BE86" },
    cover: "/premium/rings.webp",
    coverBg: "#2A0B12",
    customNote: "tên hai người khắc trong lòng nhẫn",
  },
  {
    id: "to-tinh",
    name: "Bức thư niêm sáp",
    occasion: "Tỏ tình",
    description:
      "Bẻ dấu sáp để mở lá thư, từng dòng hiện dần, cuối thư là câu hỏi với một nút “không” biết chạy trốn.",
    defaultTheme: { primary: "#6A0A16", accent: "#B88E3C" },
    cover: "/premium/envelope.webp",
    coverBg: "#C99C8C",
    customNote: "chữ cái của người gửi khắc trên dấu sáp",
  },
  {
    id: "lam-lanh",
    name: "Lời xin lỗi trên kính",
    occasion: "Làm lành",
    description:
      "Những lời xin lỗi hiện lần lượt trên thẻ kính mờ, tiếp theo là danh sách lời hứa có tick và tấm phiếu hẹn khi được tha thứ.",
    defaultTheme: { primary: "#2E1823", accent: "#C9A25A" },
    cover: "/premium/glass.webp",
    coverBg: "#D7BFCA",
    customNote: "màu thẻ kính và dòng chữ trên phiếu hẹn",
  },
  {
    id: "wrapped",
    name: "Năm của mình · Wrapped",
    occasion: "Tổng kết năm",
    description:
      "Một năm yêu nhau kể bằng những trang story ánh đỏ phát sáng: số ngày bên nhau, bài hát của năm, những con số đếm chạy, kiểu cặp đôi, top khoảnh khắc và tấm thẻ tổng kết để chụp màn hình khoe.",
    defaultTheme: { primary: "#0E0609", accent: "#E8577A" },
    cover: "/premium/wrapped.webp",
    coverBg: "#0E0609",
    customNote: "các con số, màu sắc và tấm thẻ tổng kết theo năm của hai bạn",
    badge: "mới",
  },
];

/**
 * Older templates. They are no longer shown in the gallery, but sites that were created with them
 * keep rendering and saving.
 */
const LEGACY_TEMPLATES: TemplateInfo[] = [
  {
    id: "ruou-vang",
    name: "Rượu vang (cũ)",
    occasion: "Kỷ niệm",
    description: "",
    defaultTheme: { primary: "#6B1E2C", accent: "#E8C9B4" },
    cover: "",
    coverBg: "#6B1E2C",
    customNote: "",
  },
  {
    id: "love-letter",
    name: "Thư tình (cũ)",
    occasion: "Tỏ tình",
    description: "",
    defaultTheme: { primary: "#8fa48c", accent: "#f4f1eb" },
    cover: "",
    coverBg: "#8fa48c",
    customNote: "",
  },
  {
    id: "hop-qua",
    name: "Hộp quà dù (cũ)",
    occasion: "Sinh nhật",
    description: "",
    defaultTheme: { primary: "#b8577a", accent: "#cfe3c3" },
    cover: "",
    coverBg: "#b8577a",
    customNote: "",
  },
  {
    id: "note-hong",
    name: "Note hồng (cũ)",
    occasion: "Làm lành",
    description: "",
    defaultTheme: { primary: "#d1668c", accent: "#fbe4ec" },
    cover: "",
    coverBg: "#d1668c",
    customNote: "",
  },
];

/** Templates built on the shared premium scenes; they take a per-customer opening painting. */
export const PREMIUM_TEMPLATE_IDS = ["giang-sinh", "sinh-nhat", "ky-niem", "to-tinh", "lam-lanh"];

export function isKnownTemplate(id: unknown): id is string {
  return typeof id === "string" && [...TEMPLATES, ...LEGACY_TEMPLATES].some((t) => t.id === id);
}

export function getTemplate(id: string): TemplateInfo | undefined {
  return [...TEMPLATES, ...LEGACY_TEMPLATES].find((t) => t.id === id);
}
