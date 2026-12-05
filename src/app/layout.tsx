import type { Metadata } from "next";
import { Lora, Be_Vietnam_Pro, Charmonman } from "next/font/google";
import "./cormorant.css";
import "./script-fonts.css";
import "./globals.css";

const loraSerif = Lora({
  variable: "--font-voice",
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600"],
});

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-sans",
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const charmonman = Charmonman({
  variable: "--font-handwriting",
  subsets: ["vietnamese", "latin"],
  weight: ["400", "700"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "đắm say — quà tặng bằng một đường link",
  description:
    "Một trang web riêng cho người bạn thương: 6 mẫu cho Giáng sinh, sinh nhật, kỷ niệm, tỏ tình, làm lành và tổng kết năm, kèm sổ ảnh lật trang và thiết kế chữ riêng.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "đắm say",
    title: "đắm say — quà tặng bằng một đường link",
    description: "6 mẫu quà cho 6 dịp: quả châu khắc tên, bánh sinh nhật, nhẫn vàng, thư niêm sáp, lời xin lỗi trên kính và Wrapped của hai người.",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${loraSerif.variable} ${beVietnamPro.variable} ${charmonman.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-wine-ink font-sans">
        {children}
      </body>
    </html>
  );
}
