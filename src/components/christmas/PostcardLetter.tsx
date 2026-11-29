import { OrnamentIcon } from "@/components/christmas/OrnamentIcon";

type PostcardLetterProps = {
  coupleNames: string;
  letterTitle: string;
  letterBody: string;
  /** e.g. "2024" shown on the seal as EST. */
  sinceLabel: string;
  stampPhotoUrl?: string;
  burgundy?: string;
  gold?: string;
};

/** "An & Minh" → { from: "An", to: "Minh" }; anything else is the sender, the recipient is "bạn". */
export function splitNames(names: string): { from: string; to: string } {
  const parts = names
    .split(/\s*(?:&|\bvà\b|\+|,)\s*/i)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) return { from: parts[0], to: parts[1] };
  return { from: names.trim() || "mình", to: "bạn" };
}

function initials(names: string) {
  return names
    .split(/\s*(?:&|\bvà\b|\+|,)\s*/i)
    .map((p) => p.trim().charAt(0).toUpperCase())
    .filter(Boolean)
    .slice(0, 2);
}

export function PostcardLetter({
  coupleNames,
  letterTitle,
  letterBody,
  sinceLabel,
  stampPhotoUrl,
  burgundy = "#8E1C16",
  gold = "#D2AE5C",
}: PostcardLetterProps) {
  const { from, to } = splitNames(coupleNames);
  const [a, b] = initials(coupleNames);

  return (
    <div className="mx-auto w-full max-w-3xl" style={{ filter: "drop-shadow(0 22px 28px rgba(0,0,0,.45))" }}>
      <div className="stamp-edge paper-grain bg-[#EDE9E1] px-8 pb-12 pt-10 sm:px-12 sm:pb-14 sm:pt-12">
        <div className="grid gap-8 sm:grid-cols-[1.12fr_1fr] sm:gap-10">
          <div className="flex flex-col">
            <h2 className="font-cormorant whitespace-nowrap text-[40px] font-semibold uppercase leading-[0.92] tracking-tight text-[#241a14] sm:text-[44px]">
              Bưu thiếp
              <br />
              Giáng sinh
            </h2>

            <div className="mt-8 space-y-4 text-[15px] text-[#2a211b] sm:mt-14">
              <p className="border-b border-[#2a211b]/30 pb-1.5">
                <span className="text-[#2a211b]/60">Gửi: </span>
                {to}
              </p>
              <p className="border-b border-[#2a211b]/30 pb-1.5">
                <span className="text-[#2a211b]/60">Từ: </span>
                {from}
              </p>
            </div>

            <div className="mt-8 hidden sm:block">
              <PostmarkSeal burgundy={burgundy} sinceLabel={sinceLabel} names={coupleNames} />
            </div>
          </div>

          <div>
            <div className="mb-6 flex justify-end">
              <div className="relative">
                <div
                  className="absolute -left-14 top-6 flex h-[72px] w-[56px] items-center justify-center bg-[#D9D3C6] text-[#241a14] stamp-edge"
                  style={{ ["--notch" as string]: "3px", ["--pitch" as string]: "10px" }}
                >
                  <span className="font-cormorant text-[22px] font-semibold leading-none">
                    {a}
                    <br />
                    <span className="ml-2">{b}</span>
                  </span>
                </div>
                <div
                  className="stamp-edge bg-[#E4DED2] p-[7px]"
                  style={{ ["--notch" as string]: "3.5px", ["--pitch" as string]: "11px" }}
                >
                  <div className="flex h-[118px] w-[158px] items-center justify-center overflow-hidden bg-[#2b2118]/10 sm:h-[134px] sm:w-[180px]">
                    {stampPhotoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={stampPhotoUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <OrnamentIcon kind="bell" gold={gold} size={64} />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {letterTitle && (
              <p className="font-hand mb-3 text-[17px] leading-[2] text-[#241a14] sm:text-[19px]">
                {letterTitle}
              </p>
            )}
            <p className="font-hand whitespace-pre-line text-[14px] leading-[2.15] text-[#241a14]/90 sm:text-[15px]">
              {letterBody}
            </p>

            <div className="mt-8 sm:hidden">
              <PostmarkSeal burgundy={burgundy} sinceLabel={sinceLabel} names={coupleNames} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PostmarkSeal({
  burgundy,
  sinceLabel,
  names,
}: {
  burgundy: string;
  sinceLabel: string;
  names: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 64 64" width="58" height="58" aria-hidden className="shrink-0 text-[#241a14]">
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="32" cy="32" r="26" />
          <ellipse cx="32" cy="32" rx="11" ry="26" />
          <path d="M6 32 H 58 M10 20 H 54 M10 44 H 54" />
        </g>
      </svg>
      <div
        className="rotate-[-6deg] rounded-[50%] px-5 py-2.5 text-center text-white"
        style={{ backgroundColor: burgundy, boxShadow: "inset 0 0 0 2px rgba(255,255,255,.35)" }}
      >
        <p className="font-script text-[20px] leading-none">With love</p>
        <p className="mt-1 max-w-[120px] truncate text-[8.5px] uppercase tracking-[0.2em] opacity-90">
          {names} · {sinceLabel}
        </p>
      </div>
    </div>
  );
}
