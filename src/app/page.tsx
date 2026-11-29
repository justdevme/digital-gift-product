import Link from "next/link";
import { ContactLink } from "@/components/ContactLink";
import type { ReactNode } from "react";
import { Reveal } from "@/components/Reveal";
import { Bokeh } from "@/components/christmas/Bokeh";
import { Snowfall } from "@/components/christmas/Snowfall";
import { VelvetEnvelope } from "@/components/christmas/VelvetEnvelope";
import { WishTree } from "@/components/christmas/WishTree";
import { ChristmasCountdown } from "@/components/christmas/ChristmasCountdown";
import { OrnamentIcon } from "@/components/christmas/OrnamentIcon";
import { TEMPLATES } from "@/lib/templates";
import type { Wish } from "@/lib/types";

const RED = "#8E1C16";
const GOLD = "#D2AE5C";

const ICONS: Record<string, ReactNode> = {
  tree: (
    <>
      <path d="M12 3 7 10h3l-4 6h12l-4-6h3z" />
      <path d="M12 16v4" />
    </>
  ),
  envelope: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="1.5" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  pen: <path d="m4 20 4-1L19 8l-3-3L5 16z" />,
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="1.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
};

function LineIcon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {ICONS[name]}
    </svg>
  );
}

const FEATURES: { icon: keyof typeof ICONS; title: string; text: string }[] = [
  {
    icon: "tree",
    title: "Cây điều ước",
    text: "Mỗi điều ước là một tờ giấy ghim đinh màu, chồng lên nhau thành hình cây thông.",
  },
  {
    icon: "envelope",
    title: "Phong bì nhung và bưu thiếp",
    text: "Chạm vào phong bì, tấm thiệp trượt ra, bài hát Giáng sinh của hai bạn vang lên cùng lúc.",
  },
  {
    icon: "clock",
    title: "Đếm ngược tới Noel",
    text: "Đồng hồ đếm từng giây tới Giáng sinh, kèm số ngày hai bạn đã ở bên nhau.",
  },
  {
    icon: "camera",
    title: "Quyển sổ ảnh lật trang",
    text: "Ảnh kỷ niệm nằm trong một quyển sổ bìa kem, lật từng trang như một cuốn album thật.",
  },
  {
    icon: "pen",
    title: "Chúng mình dựng giúp",
    text: "Bạn chỉ cần nhắn ảnh, lá thư và bài hát. Trang hoàn chỉnh sẽ được gửi lại bằng một đường link.",
  },
  {
    icon: "lock",
    title: "Riêng tư",
    text: "Trang chỉ có ở đường link bạn gửi, không công khai trên danh sách nào.",
  },
];

const STEPS = [
  { title: "Chọn mẫu", text: "Xem thử mẫu Giáng sinh, ưng rồi mới nhắn." },
  { title: "Nhắn ảnh và lời của bạn", text: "Ảnh, lá thư, bài hát, ngày hai bạn bắt đầu. Gửi qua tin nhắn là đủ." },
  { title: "Nhận đường link", text: "Gửi cho người ấy vào đúng đêm Giáng sinh." },
];

const SHOWCASE_WISHES: Wish[] = [
  { id: "s1", text: "Mong năm nào mình cũng ghim điều ước lên cây này.", from: "An" },
  { id: "s2", text: "Cùng nhau đi Đà Lạt một chuyến thật dài.", from: "Minh" },
  { id: "s3", text: "Được nấu cho em một bữa tối Giáng sinh.", from: "An" },
  { id: "s4", text: "Mãi bình yên như lúc này.", from: "Minh" },
  { id: "s5", text: "Nuôi một bé mèo tên là Noel." },
  { id: "s6", text: "Ba mẹ hai bên luôn khoẻ mạnh.", from: "An" },
  { id: "s7", text: "Một ngôi nhà nhỏ có cây thông thật." },
];

function SnowEdge({ fill }: { fill: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className="absolute inset-x-0 bottom-0 h-14 w-full sm:h-20"
    >
      <path d="M0 48 C 240 10 420 70 720 40 C 1000 12 1200 64 1440 34 L1440 80 L0 80 Z" fill={fill} />
    </svg>
  );
}

function PhoneMockup() {
  return (
    <div className="relative mx-auto w-[250px] sm:w-[270px]">
      <div className="absolute -left-10 top-16 float-soft" style={{ animationDelay: "0.4s" }}>
        <OrnamentIcon kind="ball" gold={GOLD} size={46} />
      </div>
      <div className="absolute -right-8 top-6 float-soft" style={{ animationDelay: "1.2s" }}>
        <OrnamentIcon kind="star" gold={GOLD} size={40} />
      </div>
      <div className="absolute -right-12 bottom-24 float-soft" style={{ animationDelay: "0.8s" }}>
        <OrnamentIcon kind="gift" gold={GOLD} size={48} />
      </div>

      <div className="relative overflow-hidden rounded-[2.4rem] border-[10px] border-black bg-black shadow-2xl">
        <div className="relative isolate aspect-[9/18] overflow-hidden px-3 pt-16">
          <Bokeh count={18} />
          <div className="absolute left-1/2 top-2 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-black" />
          <p className="relative z-10 mb-2 text-center text-[8px] uppercase tracking-[0.3em]" style={{ color: GOLD }}>
            mùa giáng sinh thứ 3
          </p>
          <div className="relative z-10">
            <VelvetEnvelope
              open
              eyebrow="bạn được mời đến"
              title="Merry Christmas"
              names="An & Minh"
              detail="đêm 24 · 12"
              gold={GOLD}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const otherTemplates = TEMPLATES.filter((t) => t.id !== "giang-sinh");

  return (
    <main className="flex min-h-full flex-col bg-snow text-xmas-ink">
      <div className="bg-berry px-4 py-2 text-center text-[11px] tracking-wide text-white sm:text-xs">
        Mùa Giáng sinh đã về · mẫu trang Giáng sinh mới đã sẵn sàng{" "}
        <Link href="/templates/giang-sinh" className="underline underline-offset-2 hover:text-xmas-gold-soft">
          xem ngay
        </Link>
      </div>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-pine-100 bg-snow/90 px-5 py-3.5 backdrop-blur sm:px-8">
        <Link href="/" className="font-voice text-xl tracking-wide text-pine-700">
          đắm say
        </Link>
        <nav className="flex items-center gap-4 text-xs text-stone-500 sm:gap-6">
          <Link href="/templates" className="transition-colors hover:text-pine-700">
            các mẫu
          </Link>
          <Link
            href="/templates/giang-sinh"
            className="rounded-full bg-pine-700 px-4 py-2 text-white transition-colors hover:bg-pine-800"
          >
            mẫu giáng sinh
          </Link>
          <ContactLink className="hidden rounded-full border border-pine-700 px-4 py-2 text-pine-700 transition-colors hover:bg-pine-700 hover:text-white sm:inline-block">
            nhắn để đặt
          </ContactLink>
        </nav>
      </header>

      {/* HERO */}
      <section className="relative isolate overflow-hidden px-6 pb-28 pt-14 text-white sm:pt-20">
        <Bokeh count={44} />
        <Snowfall count={40} />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-[1.15fr_1fr]">
          <div className="text-center md:text-left">
            <p className="rise-in mb-4 text-[11px] uppercase tracking-[0.35em] text-xmas-gold">
              quà giáng sinh cho người thương
            </p>
            <h1
              className="rise-in font-voice text-4xl leading-tight sm:text-5xl"
              style={{ animationDelay: "0.1s" }}
            >
              Giáng sinh này, tặng người ấy một thế giới chỉ của hai người
            </h1>
            <p
              className="rise-in mx-auto mt-5 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base md:mx-0"
              style={{ animationDelay: "0.2s" }}
            >
              Một trang web riêng có phong bì nhung mở ra cùng tiếng nhạc, bưu thiếp viết tay, quyển sổ ảnh lật trang và một cây điều ước để hai bạn cùng ghim, gói gọn trong một đường link.
            </p>
            <div
              className="rise-in mt-8 flex flex-col justify-center gap-3 sm:flex-row md:justify-start"
              style={{ animationDelay: "0.3s" }}
            >
              <Link
                href="/templates/giang-sinh"
                className="rounded-full bg-xmas-gold px-7 py-3 text-sm font-medium text-pine-950 transition-transform hover:-translate-y-0.5"
              >
                xem mẫu giáng sinh →
              </Link>
              <Link
                href="/templates"
                className="rounded-full px-7 py-3 text-sm text-white ring-1 ring-white/30 transition-colors hover:bg-white/10"
              >
                tất cả các mẫu
              </Link>
              <ContactLink className="rounded-full px-7 py-3 text-sm text-white ring-1 ring-white/30 transition-colors hover:bg-white/10">
                nhắn để đặt mẫu
              </ContactLink>
            </div>

            <div className="rise-in mt-12" style={{ animationDelay: "0.45s" }}>
              <p className="mb-3 text-xs text-white/60">còn lại đến Giáng sinh</p>
              <div className="md:[&>div]:justify-start">
                <ChristmasCountdown tone="onDark" accent={GOLD} />
              </div>
            </div>
          </div>

          <div className="rise-in" style={{ animationDelay: "0.25s" }}>
            <PhoneMockup />
          </div>
        </div>

        <SnowEdge fill="#FBF8F3" />
      </section>

      {/* FEATURES */}
      <section className="mx-auto w-full max-w-6xl px-6 py-20">
        <Reveal className="mb-12 text-center">
          <p className="mb-2 text-[11px] uppercase tracking-[0.3em] text-berry">tính năng</p>
          <h2 className="font-voice text-3xl text-pine-800">Mọi thứ cho một mùa Giáng sinh đáng nhớ</h2>
        </Reveal>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 100}>
              <div className="h-full rounded-xl border border-pine-100 bg-white px-6 py-6 transition-shadow hover:shadow-md">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-pine-100 text-pine-700">
                  <LineIcon name={f.icon} />
                </div>
                <h3 className="mb-2 text-sm font-medium text-pine-800">{f.title}</h3>
                <p className="text-sm leading-relaxed text-stone-500">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* WISH TREE SHOWCASE */}
      <section
        className="relative isolate overflow-hidden px-6 py-20"
        style={{ background: "radial-gradient(90% 70% at 50% 40%, #1E6A4C 0%, #134A35 50%, #0A2C1F 100%)" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 2px, rgba(0,0,0,.06) 2px 5px)" }}
        />
        <div className="relative mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-2">
          <Reveal>
            <p className="mb-2 text-[11px] uppercase tracking-[0.3em]" style={{ color: GOLD }}>mới mùa này</p>
            <h2 className="font-cormorant text-4xl font-semibold uppercase leading-tight text-white">
              Cây điều ước
              <br />
              của hai bạn
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/75">
              Hai bạn viết từng điều ước và ghim lên cây bằng những chiếc đinh màu. Người ấy mở
              link ra là thấy cả cây đầy điều ước, chạm vào từng tờ giấy để đọc.
            </p>
            <Link
              href="/templates/giang-sinh#tree"
              className="mt-7 inline-block rounded-full px-6 py-3 text-sm font-medium text-[#2b1d08] transition-transform hover:-translate-y-0.5"
              style={{ backgroundColor: GOLD }}
            >
              xem cây điều ước mẫu
            </Link>
          </Reveal>
          <Reveal delay={150}>
            <WishTree wishes={SHOWCASE_WISHES} ink={RED} />
          </Reveal>
        </div>
      </section>

      {/* STEPS */}
      <section className="mx-auto w-full max-w-5xl px-6 py-20">
        <Reveal className="mb-12 text-center">
          <p className="mb-2 text-[11px] uppercase tracking-[0.3em] text-berry">cách làm</p>
          <h2 className="font-voice text-3xl text-pine-800">Ba bước, kịp trước đêm Noel</h2>
        </Reveal>
        <ol className="grid gap-8 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 120}>
              <li className="text-center">
                <span className="font-voice mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-xmas-gold text-lg text-pine-950">
                  {i + 1}
                </span>
                <h3 className="mb-1 text-sm font-medium text-pine-800">{s.title}</h3>
                <p className="text-sm text-stone-500">{s.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* OTHER TEMPLATES */}
      <section className="border-t border-pine-100 px-6 py-16">
        <Reveal className="mx-auto max-w-5xl">
          <p className="mb-6 text-center text-sm text-stone-500">
            Không chỉ Giáng sinh, còn những mẫu khác cho mọi dịp
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {otherTemplates.map((t) => (
              <Link
                key={t.id}
                href={`/templates/${t.id}`}
                className="flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2 text-xs text-stone-600 transition-colors hover:border-stone-400"
              >
                <span
                  aria-hidden
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: t.defaultTheme.primary }}
                />
                {t.name}
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-pine-900 px-6 py-20 text-center text-white">
        <Snowfall count={36} />
        <Reveal className="relative">
          <p className="font-handwriting text-4xl text-xmas-gold sm:text-5xl">Merry Christmas</p>
          <h2 className="font-voice mx-auto mt-3 max-w-xl text-2xl sm:text-3xl">
            Đừng để Giáng sinh năm nay chỉ là một tin nhắn
          </h2>
          <div className="mt-8">
            <ChristmasCountdown tone="onDark" accent={GOLD} />
          </div>
          <Link
            href="/templates/giang-sinh"
            className="mt-9 inline-block rounded-full bg-xmas-gold px-8 py-3 text-sm font-medium text-pine-950 transition-transform hover:-translate-y-0.5"
          >
            xem mẫu giáng sinh
          </Link>
          <p className="mt-4 text-xs text-white/65">
            Ưng rồi thì nhắn cho chúng mình, trang của bạn sẽ sẵn sàng trước đêm 24.
          </p>
          <ContactLink className="mt-4 inline-block rounded-full px-8 py-3 text-sm text-white ring-1 ring-white/40 transition-colors hover:bg-white/10">
            nhắn để đặt ngay
          </ContactLink>
        </Reveal>
      </section>

      <footer className="bg-pine-950 px-6 py-6 text-center text-[11px] text-white/50">
        đắm say © 2026
      </footer>
    </main>
  );
}
