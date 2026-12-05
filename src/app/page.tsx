import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ContactLink } from "@/components/ContactLink";
import { Reveal } from "@/components/Reveal";
import { TEMPLATES } from "@/lib/templates";

const FEATURES: { title: string; text: string; icon: ReactNode }[] = [
  {
    title: "Màn mở đầu riêng cho từng dịp",
    text: "Quả châu, chiếc bánh có nến, dấu sáp hay thẻ kính mờ: mỗi mẫu có một khoảnh khắc “mở quà” trước khi vào nội dung.",
    icon: <path d="M5 3l14 9-14 9z" />,
  },
  {
    title: "Bài hát của hai bạn",
    text: "Nhạc bật lên đúng lúc người ấy chạm mở quà, không phải dò tìm nút phát.",
    icon: (
      <>
        <path d="M9 18V5l11-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="17" cy="16" r="3" />
      </>
    ),
  },
  {
    title: "Quyển sổ ảnh lật trang",
    text: "8 đến 36 trang ảnh và video, lật bằng tay như một cuốn album thật.",
    icon: <path d="M2 5c3-1 7-1 10 1v14c-3-2-7-2-10-1zM22 5c-3-1-7-1-10 1v14c3-2 7-2 10-1z" />,
  },
  {
    title: "Cột mốc kèm video",
    text: "Lần đầu gặp, lần đầu nắm tay… mỗi cột mốc có ngày, lời kể và một đoạn video ngắn.",
    icon: (
      <>
        <path d="M12 2v20" />
        <circle cx="12" cy="6" r="2.2" />
        <circle cx="12" cy="13" r="2.2" />
        <path d="M15 6h5M15 13h5M4 9.5h5" />
      </>
    ),
  },
  {
    title: "Cây điều ước hai chiều",
    text: "Mẫu Giáng sinh có cây thông để người nhận ghim thêm điều ước của họ ngay trên trang.",
    icon: (
      <>
        <path d="M12 2l6 9h-3l4 6H5l4-6H6z" />
        <path d="M12 17v5" />
      </>
    ),
  },
  {
    title: "Riêng tư",
    text: "Trang chỉ có ở đường link bạn gửi, không công khai trên danh sách nào.",
    icon: (
      <>
        <rect x="5" y="11" width="14" height="9" rx="1.5" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </>
    ),
  },
];

const STEPS = [
  { title: "Chọn mẫu và dịp", text: "Xem thử cả 6 mẫu như người nhận sẽ thấy trên điện thoại, chọn mẫu hợp với dịp của bạn." },
  { title: "Nhắn ảnh, lời và bài hát", text: "Gửi qua Zalo hoặc Messenger. Chúng mình dựng trang rồi gửi bản xem thử để bạn góp ý." },
  { title: "Nhận đường link", text: "Gửi cho người thương vào đúng ngày. Bạn vẫn tự sửa ảnh và lời được sau này." },
];

const PLANS = [
  {
    name: "Mẫu chuẩn",
    text: "Chọn một trong 6 mẫu, dùng ảnh mở màn của mẫu. Thay ảnh, lời nhắn, bài hát và cột mốc bằng nội dung của bạn.",
    perks: ["Màn mở đầu của mẫu", "Sổ ảnh lật trang", "Cột mốc kèm video", "Đường link riêng"],
  },
  {
    name: "Thiết kế riêng",
    text: "Như mẫu chuẩn, nhưng ảnh mở màn được dựng riêng: chữ cái, tên và màu theo ý bạn.",
    perks: ["Chữ khắc riêng trên màn mở đầu", "Chọn màu và chất liệu", "Chúng mình gửi bản xem thử", "Chỉnh 1 lần miễn phí"],
    highlight: true,
  },
  {
    name: "Riêng một bản",
    text: "Dành cho dịp đặc biệt: hoạt hình, câu chữ và tên miền riêng cho hai người.",
    perks: ["Mọi thứ của gói thiết kế riêng", "Đổi hoạt hình theo ý bạn", "Tên miền riêng", "Lưu trữ lâu dài"],
  },
];

const FAQ = [
  { q: "Người nhận có cần cài gì không?", a: "Không. Chỉ cần mở link trên điện thoại hoặc máy tính, Zalo hay Messenger đều mở được." },
  { q: "Chữ cái khắc trên quả châu hay dấu sáp là gì?", a: "Đó là dịch vụ thiết kế riêng. Bạn cho chúng mình biết chữ cái hoặc tên muốn khắc, chúng mình dựng riêng một bức tranh mở màn cho bạn và gửi bản xem thử trước khi hoàn thiện." },
  { q: "Ảnh của mình có bị công khai không?", a: "Trang không hiện trên Google, chỉ ai có link mới xem được." },
  { q: "Gửi xong rồi có sửa được không?", a: "Có. Bạn nhận thêm một link quản lý để đổi ảnh, lời nhắn, video và xem điều ước người ấy để lại." },
  { q: "Giá bao nhiêu?", a: "Giá tuỳ mẫu và gói. Nhắn cho chúng mình để được báo giá, chỉ thanh toán sau khi bạn đã xem bản thử." },
];

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="26"
      height="26"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

function PhoneMockup() {
  return (
    <div className="relative mx-auto w-[260px] sm:w-[290px]">
      <div className="absolute left-1/2 top-1/2 -z-10 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-wine-100" />
      <div className="relative overflow-hidden rounded-[2.6rem] border-[10px] border-[#1D1214] bg-[#1D1214] shadow-[0_40px_80px_-30px_rgba(61,17,25,0.55)]">
        <div className="relative aspect-[9/18] w-full overflow-hidden rounded-[1.9rem]">
          <Image
            src="/premium/ornament.webp"
            alt="Quả châu đỏ khắc chữ A treo trên nền xanh ngọc"
            fill
            priority
            sizes="290px"
            className="object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-1/3"
            style={{ background: "linear-gradient(180deg, rgba(5,15,12,0), rgba(5,15,12,0.85))" }}
          />
          <p className="absolute inset-x-0 top-[66%] text-center font-cormorant text-2xl font-light italic text-[#F4EEDF]">
            Giáng sinh này,
          </p>
          <p className="absolute inset-x-12 bottom-6 rounded-full border border-[#E9CF8E] py-2.5 text-center text-[9px] uppercase tracking-[0.28em] text-[#E9CF8E]">
            chạm để mở
          </p>
        </div>
      </div>
      <div className="absolute -right-4 bottom-20 rounded-2xl bg-white px-4 py-3 text-left shadow-[0_16px_40px_-18px_rgba(61,17,25,0.4)]">
        <p className="text-[11px] text-wine-500">damsay.vn/</p>
        <p className="text-sm font-semibold text-wine-900">minh-va-an</p>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="flex min-h-full flex-col bg-cream text-wine-ink">
      <header className="sticky top-0 z-30 border-b border-wine-200 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <Link href="/" className="font-voice text-2xl text-wine-700">
            đắm say
          </Link>
          <nav className="flex items-center gap-5 text-sm sm:gap-7">
            <Link href="/templates" className="transition-colors hover:text-wine-800">
              mẫu quà
            </Link>
            <a href="#rieng" className="hidden transition-colors hover:text-wine-800 sm:inline">
              thiết kế riêng
            </a>
            <a href="#hoi" className="hidden transition-colors hover:text-wine-800 sm:inline">
              hỏi đáp
            </a>
            <ContactLink className="rounded-full bg-wine-700 px-5 py-2.5 text-white transition-colors hover:bg-wine-800">
              nhắn để đặt
            </ContactLink>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section className="mx-auto grid w-full max-w-6xl items-center gap-14 px-6 pb-24 pt-16 md:grid-cols-[1.1fr_1fr]">
        <div className="text-center md:text-left">
          <p className="rise-in mb-4 text-[12px] uppercase tracking-[0.3em] text-wine-500">quà tặng bằng một đường link</p>
          <h1 className="rise-in font-voice text-4xl leading-[1.1] text-wine-900 sm:text-6xl" style={{ animationDelay: "0.1s" }}>
            Một trang web riêng, chỉ dành cho người bạn thương.
          </h1>
          <p className="rise-in mx-auto mt-6 max-w-lg text-base leading-relaxed md:mx-0 md:text-lg" style={{ animationDelay: "0.2s" }}>
            Gửi ảnh, lời nhắn và bài hát của hai bạn. Chúng mình dựng thành một món quà có màn mở đầu, quyển sổ ảnh lật trang và cột mốc kèm video. Người nhận chỉ cần bấm vào link.
          </p>
          <div className="rise-in mt-8 flex flex-col justify-center gap-3 sm:flex-row md:justify-start" style={{ animationDelay: "0.3s" }}>
            <Link href="/templates" className="rounded-full bg-wine-700 px-8 py-3.5 text-sm font-medium text-white transition-colors hover:bg-wine-800">
              xem 6 mẫu quà
            </Link>
            <ContactLink className="rounded-full border border-wine-700 px-8 py-3.5 text-sm font-medium text-wine-700 transition-colors hover:bg-wine-700 hover:text-white">
              nhắn tư vấn
            </ContactLink>
          </div>
          <ul className="rise-in mt-10 flex flex-wrap justify-center gap-x-7 gap-y-2 text-sm text-wine-500 md:justify-start" style={{ animationDelay: "0.4s" }}>
            <li>✓ Có link nhanh</li>
            <li>✓ Sửa nội dung được</li>
            <li>✓ Mở trên mọi điện thoại</li>
          </ul>
        </div>
        <div className="rise-in" style={{ animationDelay: "0.25s" }}>
          <PhoneMockup />
        </div>
      </section>

      {/* OCCASIONS */}
      <section className="border-y border-wine-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[12px] uppercase tracking-[0.3em] text-wine-500">6 dịp · 6 mẫu</p>
              <h2 className="font-voice text-3xl text-wine-900 sm:text-4xl">Mỗi dịp một câu chuyện riêng</h2>
            </div>
            <Link href="/templates" className="text-sm font-medium text-wine-700 hover:underline">
              xem tất cả mẫu →
            </Link>
          </Reveal>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {TEMPLATES.map((t, i) => (
              <Reveal key={t.id} delay={i * 70}>
                <Link
                  href={`/templates/${t.id}`}
                  className="group block overflow-hidden rounded-2xl border border-wine-200 bg-cream transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative aspect-[3/4] overflow-hidden" style={{ backgroundColor: t.coverBg }}>
                    <Image
                      src={t.cover}
                      alt={t.name}
                      fill
                      sizes="(min-width: 1024px) 220px, 45vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="px-4 py-4">
                    <p className="text-[11px] uppercase tracking-[0.15em] text-wine-500">{t.occasion}</p>
                    <p className="mt-1 font-voice text-base leading-snug text-wine-900">{t.name}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto w-full max-w-6xl px-6 py-24">
        <Reveal className="mb-12 max-w-2xl">
          <p className="mb-2 text-[12px] uppercase tracking-[0.3em] text-wine-500">người nhận sẽ thấy</p>
          <h2 className="font-voice text-3xl leading-tight text-wine-900 sm:text-4xl">
            Không phải một tấm thiệp. Là cả một buổi tối để nhớ.
          </h2>
        </Reveal>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 90}>
              <div className="h-full rounded-2xl border border-wine-200 bg-white px-7 py-7">
                <div className="mb-4 text-wine-700">
                  <Icon>{f.icon}</Icon>
                </div>
                <h3 className="mb-2 font-voice text-xl text-wine-900">{f.title}</h3>
                <p className="text-[15px] leading-relaxed">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* MADE-TO-ORDER LETTER DESIGN */}
      <section id="rieng" className="scroll-mt-20 bg-[#1B0F12] text-[#EFE6DA]">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <Reveal className="mx-auto mb-14 max-w-2xl text-center">
            <p className="mb-3 text-[12px] uppercase tracking-[0.4em] text-[#D9BE86]">dịch vụ thiết kế riêng</p>
            <h2 className="font-cormorant text-4xl font-light italic leading-tight text-white sm:text-6xl">
              Chữ cái của hai bạn, khắc ngay trên món quà
            </h2>
            <p className="mt-6 text-base leading-relaxed text-white/70">
              Chữ <span className="text-[#D9BE86]">A</span> trên quả châu hay chữ <span className="text-[#D9BE86]">M</span> trên dấu sáp không phải ảnh có sẵn. Mỗi bức tranh mở màn được dựng riêng cho từng khách: đúng chữ cái, đúng tên, đúng màu bạn chọn.
            </p>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-3">
            {[
              { src: "/premium/ornament.webp", label: "Quả châu", note: "Chữ cái đầu tên người nhận, khắc vàng" },
              { src: "/premium/envelope.webp", label: "Dấu sáp", note: "Chữ cái của người gửi trên sáp đỏ" },
              { src: "/premium/rings.webp", label: "Nhẫn đôi", note: "Tên hai người khắc trong lòng nhẫn" },
            ].map((item, i) => (
              <Reveal key={item.label} delay={i * 100}>
                <figure className="overflow-hidden rounded-2xl border border-white/10 bg-black/20">
                  <div className="relative aspect-[3/4]">
                    <Image src={item.src} alt={item.label} fill sizes="(min-width: 640px) 360px, 90vw" className="object-cover" />
                  </div>
                  <figcaption className="px-5 py-4">
                    <p className="font-cormorant text-2xl italic text-white">{item.label}</p>
                    <p className="mt-1 text-sm text-white/60">{item.note}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>

          <Reveal className="mx-auto mt-14 grid max-w-3xl gap-6 text-center sm:grid-cols-3">
            <div>
              <p className="font-cormorant text-4xl italic text-[#D9BE86]">1</p>
              <p className="mt-2 text-sm text-white/70">Bạn nhắn chữ cái, tên và màu muốn dùng</p>
            </div>
            <div>
              <p className="font-cormorant text-4xl italic text-[#D9BE86]">2</p>
              <p className="mt-2 text-sm text-white/70">Chúng mình dựng bản thiết kế và gửi xem thử</p>
            </div>
            <div>
              <p className="font-cormorant text-4xl italic text-[#D9BE86]">3</p>
              <p className="mt-2 text-sm text-white/70">Bạn duyệt xong, trang web hoàn chỉnh được gửi lại bằng một đường link</p>
            </div>
          </Reveal>

          <Reveal className="mt-12 text-center">
            <ContactLink className="inline-block rounded-full bg-gradient-to-r from-[#B88E3C] via-[#F3DC9B] to-[#B88E3C] px-8 py-3.5 text-sm font-medium text-[#1c1408] transition-transform hover:-translate-y-0.5">
              nhắn để đặt thiết kế riêng
            </ContactLink>
            <p className="mt-3 text-xs text-white/50">Nhắn để được báo giá. Chỉ thanh toán sau khi bạn đã xem bản thử.</p>
          </Reveal>
        </div>
      </section>

      {/* STEPS */}
      <section className="mx-auto w-full max-w-5xl px-6 py-24">
        <Reveal className="mb-12 text-center">
          <p className="mb-2 text-[12px] uppercase tracking-[0.3em] text-wine-500">chúng mình dựng giúp</p>
          <h2 className="font-voice text-3xl text-wine-900 sm:text-4xl">Ba bước, không cần biết làm web</h2>
        </Reveal>
        <ol className="grid gap-8 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 110}>
              <li className="border-t border-wine-300 pt-6">
                <span className="font-voice text-4xl text-wine-400">0{i + 1}</span>
                <h3 className="mb-2 mt-2 font-voice text-xl text-wine-900">{s.title}</h3>
                <p className="text-[15px] leading-relaxed">{s.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* PLANS */}
      <section className="border-t border-wine-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <Reveal className="mb-12 text-center">
            <p className="mb-2 text-[12px] uppercase tracking-[0.3em] text-wine-500">các gói</p>
            <h2 className="font-voice text-3xl text-wine-900 sm:text-4xl">Chọn mức bạn muốn</h2>
            <p className="mt-3 text-sm text-wine-500">Nhắn cho chúng mình để được báo giá theo mẫu và gói.</p>
          </Reveal>
          <div className="grid gap-5 md:grid-cols-3">
            {PLANS.map((p, i) => (
              <Reveal key={p.name} delay={i * 100}>
                <div
                  className={`relative h-full rounded-2xl bg-cream px-7 py-8 ${
                    p.highlight ? "border-2 border-wine-700" : "border border-wine-200"
                  }`}
                >
                  {p.highlight && (
                    <span className="absolute -top-3 left-7 rounded-full bg-wine-700 px-3 py-1 text-[11px] text-white">
                      được chọn nhiều
                    </span>
                  )}
                  <h3 className="font-voice text-2xl text-wine-900">{p.name}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed">{p.text}</p>
                  <ul className="mt-5 space-y-2 border-t border-wine-200 pt-5 text-sm">
                    {p.perks.map((perk) => (
                      <li key={perk} className="flex gap-2">
                        <span aria-hidden className="text-pine-600">✓</span>
                        {perk}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="hoi" className="mx-auto w-full max-w-3xl scroll-mt-20 px-6 py-24">
        <Reveal>
          <h2 className="mb-8 font-voice text-3xl text-wine-900 sm:text-4xl">Hỏi đáp</h2>
        </Reveal>
        <div className="divide-y divide-wine-200 border-y border-wine-200">
          {FAQ.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium text-wine-900">
                {item.q}
                <span aria-hidden className="text-wine-500 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-wine-700 px-6 py-20 text-center text-white">
        <Reveal>
          <p className="font-handwriting text-3xl text-wine-200">gửi một điều thật lòng</p>
          <h2 className="mx-auto mt-3 max-w-2xl font-voice text-3xl leading-tight sm:text-4xl">
            Kể cho chúng mình nghe câu chuyện của hai bạn.
          </h2>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/templates" className="rounded-full bg-white px-8 py-3.5 text-sm font-medium text-wine-700 transition-transform hover:-translate-y-0.5">
              xem các mẫu
            </Link>
            <ContactLink className="rounded-full px-8 py-3.5 text-sm text-white ring-1 ring-white/40 transition-colors hover:bg-white/10">
              nhắn để đặt
            </ContactLink>
          </div>
        </Reveal>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 px-6 py-8 text-sm text-wine-500 sm:px-12">
        <span className="font-voice text-xl text-wine-700">đắm say</span>
        <span>© 2026</span>
      </footer>
    </main>
  );
}
