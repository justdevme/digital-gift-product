import type { Metadata } from "next";
import Link from "next/link";
import { ContactLink } from "@/components/ContactLink";
import { TEMPLATES } from "@/lib/templates";
import { Reveal } from "@/components/Reveal";
import { Snowfall } from "@/components/christmas/Snowfall";
import { ChristmasTree } from "@/components/christmas/ChristmasTree";

export const metadata: Metadata = {
  title: "Chọn mẫu — đắm say",
  description: "Các mẫu trang web dành cho cặp đôi, có mẫu Giáng sinh mới cho mùa Noel.",
};

export default function TemplatesPage() {
  return (
    <main className="flex min-h-full flex-col">
      <header className="flex items-center justify-between border-b border-wine-200 bg-cream px-6 py-4">
        <Link href="/" className="font-voice text-lg tracking-wide text-wine-700">
          đắm say
        </Link>
        <nav className="flex gap-5 text-xs text-wine-500">
          <Link href="/templates" className="text-wine-700">
            mẫu
          </Link>
        </nav>
      </header>

      <section className="mx-auto w-full max-w-5xl px-6 py-12">
        <p className="mb-2 text-xs uppercase tracking-[0.2em] text-wine-500">chọn mẫu</p>
        <h1 className="font-voice mb-10 text-2xl text-wine-800 sm:text-3xl">
          Chọn một mẫu trang để bắt đầu câu chuyện của bạn
        </h1>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((t, i) => {
            const isChristmas = t.id === "giang-sinh";
            return (
              <Reveal key={t.id} delay={i * 80}>
                <Link
                  href={`/templates/${t.id}`}
                  className={`group block h-full overflow-hidden rounded-xl border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                    isChristmas ? "border-pine-600 ring-1 ring-pine-600/20" : "border-wine-200"
                  }`}
                >
                  <div
                    className="relative flex h-44 items-center justify-center overflow-hidden"
                    style={{ backgroundColor: t.defaultTheme.primary }}
                  >
                    {isChristmas ? (
                      <>
                        <Snowfall count={18} />
                        <ChristmasTree
                          className="relative h-36 w-auto transition-transform duration-500 group-hover:scale-105"
                          green="#2C6A50"
                          gold={t.defaultTheme.accent}
                        />
                      </>
                    ) : (
                      <span className="font-voice text-lg text-white">an &amp; minh</span>
                    )}
                    {t.badge && (
                      <span className="absolute left-3 top-3 rounded-full bg-berry px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] text-white">
                        {t.badge}
                      </span>
                    )}
                  </div>
                  <div className="px-5 py-4">
                    <h2 className="mb-1 text-sm font-medium text-wine-800">{t.name}</h2>
                    <p className="mb-3 text-xs leading-relaxed text-wine-500">{t.description}</p>
                    <span className="text-xs text-wine-700 group-hover:underline">xem thử mẫu →</span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>

        <div className="mx-auto mt-14 max-w-xl rounded-xl border border-wine-200 bg-white/60 px-6 py-6 text-center">
          <p className="text-sm font-medium text-wine-800">Thích mẫu nào?</p>
          <p className="mt-2 text-xs leading-relaxed text-wine-500">
            Nhắn cho chúng mình ảnh, lá thư và bài hát của bạn. Chúng mình dựng trang rồi gửi lại một đường link riêng. Nhắn để biết giá.
          </p>
          <ContactLink className="mt-4 inline-block rounded-full bg-wine-700 px-6 py-2.5 text-xs text-white transition-colors hover:bg-wine-800">
            nhắn để đặt mẫu
          </ContactLink>
        </div>
      </section>
    </main>
  );
}
