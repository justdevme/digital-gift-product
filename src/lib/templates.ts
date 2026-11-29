import type { SiteTheme } from "./types";

export type TemplateInfo = {
  id: string;
  name: string;
  description: string;
  defaultTheme: SiteTheme;
  /** Shown as a badge on the template gallery. */
  badge?: string;
};

export const TEMPLATES: TemplateInfo[] = [
  {
    id: "giang-sinh",
    name: "Giáng sinh",
    description:
      "Phong bì nhung đỏ, bưu thiếp viền tem, album polaroid xếp thành cây thông và cây thông để hai bạn cùng treo quà.",
    defaultTheme: { primary: "#8E1C16", accent: "#D2AE5C" },
    badge: "mới · mùa noel",
  },
  {
    id: "ruou-vang",
    name: "Rượu vang",
    description: "Tông đỏ vang + kem, sang trọng, dành cho cặp đôi lâu năm.",
    defaultTheme: { primary: "#6B1E2C", accent: "#E8C9B4" },
  },
  {
    id: "love-letter",
    name: "Thư tình",
    description: "Mở phong thư, đọc thư và ngỏ lời — kèm nút \"Không\" hay né.",
    defaultTheme: { primary: "#8fa48c", accent: "#f4f1eb" },
  },
  {
    id: "hop-qua",
    name: "Hộp quà dù",
    description:
      "Hộp quà thả dù xuống đồi hoa, mở ra danh sách bài hát, bó hoa kèm lời nhắn thoại và ảnh kỷ niệm.",
    defaultTheme: { primary: "#b8577a", accent: "#cfe3c3" },
  },
  {
    id: "note-hong",
    name: "Note hồng",
    description:
      "Thiệp hồng nhỏ xinh: 1 ảnh, 1 lời nhắn, 1 bài hát, 1 mốc kỷ niệm — mở là thấy ngay.",
    defaultTheme: { primary: "#d1668c", accent: "#fbe4ec" },
  },
];

export function isKnownTemplate(id: unknown): id is string {
  return typeof id === "string" && TEMPLATES.some((t) => t.id === id);
}

export function getTemplate(id: string): TemplateInfo | undefined {
  return TEMPLATES.find((t) => t.id === id);
}
