import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContactLink } from "@/components/ContactLink";
import { Reveal } from "@/components/Reveal";
import { TEMPLATES } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Chọn mẫu — đắm say",
  description: "6 mẫu quà cho 6 dịp: Giáng sinh, sinh nhật, kỷ niệm, tỏ tình, làm lành và tổng kết năm.",
};

export default function TemplatesPage() {
  return (
    <main className="flex min-h-full flex-col">
      <header className="border-b border-wine-200 bg-cream">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="font-voice text-2xl text-wine-700">
            đắm say
          </Link>
          <ContactLink className="rounded-full bg-wine-700 px-5 py-2.5 text-sm text-white transition-colors hover:bg-wine-800">
            nhắn để đặt
          </ContactLink>
        </div>
      </header>

      <section className="mx-auto w-full max-w-6xl px-6 py-14">
        <p className="mb-2 text-[12px] uppercase tracking-[0.3em] text-wine-500">thư viện mẫu</p>
        <h1 className="mb-3 font-voice text-4xl text-wine-900 sm:text-5xl">Bạn đang chuẩn bị cho dịp nào?</h1>
        <p className="mb-12 max-w-xl text-base leading-relaxed">
          Bấm “xem thử” để mở mẫu đúng như người nhận sẽ thấy trên điện thoại. Mọi mẫu đều đổi được ảnh, nhạc và lời; chữ cái khắc trên màn mở đầu có thể thiết kế riêng cho bạn.
        </p>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((t, i) => (
            <Reveal key={t.id} delay={(i % 3) * 90}>
              <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-wine-200 bg-white">
                <Link href={`/templates/${t.id}`} className="group relative block aspect-[4/3] overflow-hidden" style={{ backgroundColor: t.coverBg }}>
                  <Image
                    src={t.cover}
                    alt={t.name}
                    fill
                    sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 95vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-[11px] uppercase tracking-[0.12em] text-wine-800">
                    {t.occasion}
                  </span>
                  {t.badge && (
                    <span className="absolute right-4 top-4 rounded-full bg-berry px-3 py-1 text-[11px] uppercase tracking-[0.12em] text-white">
                      {t.badge}
                    </span>
                  )}
                </Link>
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <h2 className="font-voice text-2xl text-wine-900">{t.name}</h2>
                  <p className="text-[15px] leading-relaxed">{t.description}</p>
                  <p className="text-xs text-wine-500">Thiết kế riêng: {t.customNote}</p>
                  <div className="mt-auto flex flex-wrap gap-3 pt-3">
                    <Link
                      href={`/templates/${t.id}`}
                      className="rounded-full bg-wine-700 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-wine-800"
                    >
                      xem thử
                    </Link>
                    <ContactLink className="rounded-full border border-wine-300 px-5 py-2.5 text-sm text-wine-700 transition-colors hover:bg-wine-50">
                      đặt mẫu này
                    </ContactLink>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mx-auto mt-16 max-w-2xl rounded-3xl border border-dashed border-wine-300 px-8 py-8 text-center">
          <p className="font-voice text-2xl text-wine-900">Có dịp khác?</p>
          <p className="mt-2 text-[15px] leading-relaxed">
            Valentine, cầu hôn, tốt nghiệp… nhắn ý tưởng của bạn, chúng mình sẽ dựng một mẫu riêng theo câu chuyện của hai người.
          </p>
          <ContactLink className="mt-5 inline-block rounded-full bg-wine-900 px-7 py-3 text-sm text-white transition-colors hover:bg-black">
            nhắn ý tưởng của bạn
          </ContactLink>
        </div>
      </section>
    </main>
  );
}
