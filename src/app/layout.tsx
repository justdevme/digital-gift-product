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
  weight: ["400", "500", "600"],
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
  title: "đắm say — quà Giáng sinh cho người thương",
  description:
    "Tạo một trang web riêng cho hai người: phong bì nhung mở cùng nhạc, bưu thiếp, quyển sổ ảnh lật trang và cây điều ước.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "đắm say",
    title: "đắm say — quà Giáng sinh cho người thương",
    description: "Một trang web riêng cho hai người: ông già Noel thả quà, thiệp nhung, quyển sổ ảnh và cây điều ước.",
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
