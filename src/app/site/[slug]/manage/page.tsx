"use client";

import {
  use,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Link from "next/link";
import { FlowerVase } from "@/components/FlowerVase";
import { DecorIcon } from "@/components/DecorIcon";
import { WishTree } from "@/components/christmas/WishTree";
import { PREMIUM_TEMPLATE_IDS, TEMPLATES, getTemplate } from "@/lib/templates";
import { UploadError, uploadErrorMessage, uploadFile } from "@/lib/uploadClient";
import { MAX_WISHES, MAX_WISH_LENGTH } from "@/lib/types";
import type {
  DecorKind,
  FlowerItem,
  Milestone,
  PublicSiteData,
  SitePhoto,
  SiteSong,
  Wish,
} from "@/lib/types";

type Status = "checking" | "locked" | "unlocking" | "ready";

const FLOWER_PALETTE: { kind: DecorKind; label: string }[] = [
  { kind: "rose", label: "Hồng" },
  { kind: "tulip", label: "Tulip" },
  { kind: "peony", label: "Mẫu đơn" },
  { kind: "daisy", label: "Cúc" },
  { kind: "leaf", label: "Lá" },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Slightly scattered starting spot so newly added items don't stack exactly. */
function randomPlacement(onTree: boolean) {
  if (onTree) {
    // Stay inside the tree silhouette: it widens towards the bottom.
    const y = 32 + Math.random() * 44;
    const halfWidth = 6 + (y - 30) * 0.55;
    return {
      x: 50 + (Math.random() * 2 - 1) * halfWidth,
      y,
      rotate: Math.round(Math.random() * 20 - 10),
    };
  }
  return {
    x: 50 + (Math.random() * 30 - 15),
    y: 45 + (Math.random() * 20 - 10),
    rotate: Math.round(Math.random() * 40 - 20),
  };
}

export default function ManagePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [status, setStatus] = useState<Status>("checking");
  const [passcode, setPasscode] = useState("");
  const [loginError, setLoginError] = useState("");
  const [data, setData] = useState<PublicSiteData | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [selectedFlowerId, setSelectedFlowerId] = useState<string | null>(null);
  const vaseCanvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/api/sites/${slug}/session`)
      .then((r) => r.json())
      .then(async (r) => {
        if (r.authed) {
          const site = await fetch(`/api/sites/${slug}`).then((res) => res.json());
          setData(site);
          setStatus("ready");
        } else {
          setStatus("locked");
        }
      });
  }, [slug]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError("");
    setStatus("unlocking");
    const res = await fetch(`/api/sites/${slug}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode }),
    });
    if (!res.ok) {
      setLoginError(
        res.status === 429
          ? "Nhập sai quá nhiều lần. Hãy thử lại sau 15 phút."
          : "Passcode không đúng, thử lại nhé."
      );
      setStatus("locked");
      return;
    }
    const site = await fetch(`/api/sites/${slug}`).then((r) => r.json());
    setData(site);
    setStatus("ready");
  }

  async function handleSave() {
    if (!data) return;
    setSaving(true);
    setSaved(false);
    setSaveError("");
    try {
      const res = await fetch(`/api/sites/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setSaved(true);
      } else if (res.status === 401) {
        setSaveError("Phiên đăng nhập đã hết hạn, hãy tải lại trang và nhập passcode lại.");
      } else {
        const body = await res.json().catch(() => null);
        setSaveError(
          body?.detail ? `Không lưu được: ${body.detail}` : "Không lưu được, thử lại nhé."
        );
      }
    } catch {
      setSaveError("Mất kết nối, thử lại nhé.");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file || !data) return;
    setUploading(true);
    try {
      const { url, type } = await uploadFile(slug, file);
      setUploadError("");
      const mediaType = type === "video" ? "video" : "image";
      const newItem: SitePhoto = { id: crypto.randomUUID(), url, type: mediaType };
      setData((prev) => (prev ? { ...prev, photos: [...prev.photos, newItem] } : prev));
    } catch (err) {
      setUploadError(uploadErrorMessage(err instanceof UploadError ? err.code : ""));
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  async function handleSingleImageUpload(
    e: ChangeEvent<HTMLInputElement>,
    field:
      | "backgroundImage"
      | "envelopeImage"
      | "sealImage"
      | "letterImage"
      | "introImage"
      | "celebrationVideo"
      | "voiceMessageUrl"
  ) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file || !data) return;
    setUploading(true);
    try {
      const { url } = await uploadFile(slug, file);
      setUploadError("");
      setData((prev) => (prev ? { ...prev, [field]: url } : prev));
    } catch (err) {
      setUploadError(uploadErrorMessage(err instanceof UploadError ? err.code : ""));
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  function removePhoto(id: string) {
    if (!data) return;
    setData({ ...data, photos: data.photos.filter((p) => p.id !== id) });
  }

  function addMilestone() {
    if (!data) return;
    const newMilestone: Milestone = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().slice(0, 10),
      title: "",
      description: "",
    };
    setData({ ...data, milestones: [...data.milestones, newMilestone] });
  }

  function updateMilestone(id: string, patch: Partial<Milestone>) {
    if (!data) return;
    setData({
      ...data,
      milestones: data.milestones.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });
  }

  async function handleMilestoneVideo(e: ChangeEvent<HTMLInputElement>, id: string) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file || !data) return;
    if (!file.type.startsWith("video/")) {
      setUploadError("Hãy chọn một tệp video.");
      input.value = "";
      return;
    }
    setUploading(true);
    try {
      const { url } = await uploadFile(slug, file);
      setUploadError("");
      setData((prev) =>
        prev
          ? { ...prev, milestones: prev.milestones.map((m) => (m.id === id ? { ...m, videoUrl: url } : m)) }
          : prev
      );
    } catch (err) {
      setUploadError(uploadErrorMessage(err instanceof UploadError ? err.code : ""));
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  function removeMilestone(id: string) {
    if (!data) return;
    setData({ ...data, milestones: data.milestones.filter((m) => m.id !== id) });
  }

  function addSong() {
    if (!data) return;
    const newSong: SiteSong = { id: crypto.randomUUID(), title: "", artist: "", url: "" };
    setData({ ...data, songs: [...(data.songs ?? []), newSong] });
  }

  function updateSong(id: string, patch: Partial<SiteSong>) {
    if (!data) return;
    setData({
      ...data,
      songs: (data.songs ?? []).map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  }

  function removeSong(id: string) {
    if (!data) return;
    setData({ ...data, songs: (data.songs ?? []).filter((s) => s.id !== id) });
  }

  function changeTemplate(templateId: string) {
    if (!data) return;
    const template = getTemplate(templateId);
    if (!template) return;
    setData({ ...data, templateId, theme: template.defaultTheme });
  }

  function addWish() {
    if (!data) return;
    const list = data.wishes ?? [];
    if (list.length >= MAX_WISHES) return;
    setData({ ...data, wishes: [...list, { id: crypto.randomUUID(), text: "" }] });
  }

  function updateWish(id: string, patch: Partial<Wish>) {
    setData((prev) =>
      prev ? { ...prev, wishes: (prev.wishes ?? []).map((w) => (w.id === id ? { ...w, ...patch } : w)) } : prev
    );
  }

  function removeWish(id: string) {
    setData((prev) => (prev ? { ...prev, wishes: (prev.wishes ?? []).filter((w) => w.id !== id) } : prev));
  }

  function addFlower(kind: DecorKind) {
    if (!data) return;
    const newFlower: FlowerItem = {
      id: crypto.randomUUID(),
      kind,
      ...randomPlacement(data.templateId === "giang-sinh"),
      scale: 1,
    };
    setData({ ...data, bouquet: [...data.bouquet, newFlower] });
    setSelectedFlowerId(newFlower.id);
  }

  function removeFlower(id: string) {
    if (!data) return;
    setData({ ...data, bouquet: data.bouquet.filter((f) => f.id !== id) });
    setSelectedFlowerId(null);
  }

  function handleFlowerPointerDown(id: string, e: ReactPointerEvent<HTMLButtonElement>) {
    setSelectedFlowerId(id);
    const canvas = vaseCanvasRef.current;
    const flower = data?.bouquet.find((f) => f.id === id);
    if (!canvas || !flower) return;

    const rect = canvas.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const startFlowerX = flower.x;
    const startFlowerY = flower.y;

    function handleMove(ev: PointerEvent) {
      const dx = ((ev.clientX - startX) / rect.width) * 100;
      const dy = ((ev.clientY - startY) / rect.height) * 100;
      setData((prev) =>
        prev
          ? {
              ...prev,
              bouquet: prev.bouquet.map((f) =>
                f.id === id
                  ? {
                      ...f,
                      x: clamp(startFlowerX + dx, 5, 95),
                      y: clamp(startFlowerY + dy, 10, 92),
                    }
                  : f
              ),
            }
          : prev
      );
    }

    function handleUp() {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    }

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  }

  if (status === "checking") {
    return <main className="min-h-full flex items-center justify-center text-sm text-wine-500">đang tải...</main>;
  }

  if (status === "locked" || status === "unlocking") {
    return (
      <main className="min-h-full flex items-center justify-center px-6">
        <form
          onSubmit={handleLogin}
          className="bg-white border border-wine-200 rounded-lg px-6 py-8 w-full max-w-sm text-center"
        >
          <h1 className="font-voice text-xl text-wine-700 mb-2">Nhập passcode</h1>
          <p className="text-xs text-wine-500 mb-5">
            Trang riêng của bạn — chỉ bạn mới chỉnh sửa được.
          </p>
          <input
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="passcode"
            className="w-full border border-wine-300 rounded-md px-3 py-2 text-sm mb-3 text-center tracking-widest"
          />
          {loginError && (
            <p className="text-xs text-red-600 mb-3">{loginError}</p>
          )}
          <button
            type="submit"
            disabled={status === "unlocking"}
            className="w-full bg-wine-700 text-white text-sm px-4 py-2 rounded-md hover:bg-wine-800 transition-colors disabled:opacity-60"
          >
            {status === "unlocking" ? "đang kiểm tra..." : "vào chỉnh sửa"}
          </button>
        </form>
      </main>
    );
  }

  if (!data) return null;

  const isChristmas = data.templateId === "giang-sinh";

  return (
    <main className="min-h-full flex flex-col">
      <header className="flex items-center justify-between px-6 py-4 border-b border-wine-200 bg-cream">
        <span className="font-voice text-lg text-wine-700">chỉnh sửa trang của bạn</span>
        <Link
          href={`/site/${slug}`}
          target="_blank"
          className="text-xs text-wine-600 hover:underline"
        >
          xem trang thật →
        </Link>
      </header>

      <section className="px-6 py-8 max-w-xl w-full mx-auto space-y-6">
        <div>
          <label className="block text-xs text-wine-500 mb-1">Mẫu trang</label>
          <select
            value={data.templateId}
            onChange={(e) => changeTemplate(e.target.value)}
            className="w-full border border-wine-300 rounded-md px-3 py-2 text-sm bg-white"
          >
            {TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
                {t.badge ? ` (${t.badge})` : ""}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-wine-400 mt-1">
            Đổi mẫu sẽ đặt lại màu theo mẫu mới; ảnh, thư, nhạc vẫn giữ nguyên. Bấm &quot;lưu
            thay đổi&quot; để áp dụng.
          </p>
        </div>

        <div>
          <label className="block text-xs text-wine-500 mb-1">Tên hai người</label>
          <input
            value={data.coupleNames}
            onChange={(e) => setData({ ...data, coupleNames: e.target.value })}
            className="w-full border border-wine-300 rounded-md px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs text-wine-500 mb-1">Ngày bắt đầu yêu</label>
          <input
            type="date"
            value={data.startDate}
            onChange={(e) => setData({ ...data, startDate: e.target.value })}
            className="w-full border border-wine-300 rounded-md px-3 py-2 text-sm"
          />
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-xs text-wine-500 mb-1">Màu chủ đạo</label>
            <input
              type="color"
              value={data.theme.primary}
              onChange={(e) =>
                setData({ ...data, theme: { ...data.theme, primary: e.target.value } })
              }
              className="w-full h-10 border border-wine-300 rounded-md"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-wine-500 mb-1">Màu điểm nhấn</label>
            <input
              type="color"
              value={data.theme.accent}
              onChange={(e) =>
                setData({ ...data, theme: { ...data.theme, accent: e.target.value } })
              }
              className="w-full h-10 border border-wine-300 rounded-md"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-wine-500 mb-1">Tiêu đề lá thư</label>
          <input
            value={data.letterTitle}
            onChange={(e) => setData({ ...data, letterTitle: e.target.value })}
            className="w-full border border-wine-300 rounded-md px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs text-wine-500 mb-1">Nội dung thư</label>
          <textarea
            value={data.letterBody}
            onChange={(e) => setData({ ...data, letterBody: e.target.value })}
            rows={data.templateId === "wrapped" ? 8 : 4}
            className="w-full border border-wine-300 rounded-md px-3 py-2 text-sm"
          />
          {data.templateId === "wrapped" && (
            <p className="mt-1 text-[11px] text-wine-400">
              Mỗi dòng dạng “Nhãn: giá trị | ghi chú” là một trang con số (tối đa 5), ví dụ “Tin nhắn đã gửi: 48.210 | trung bình 132 tin mỗi ngày”. Dòng “Kiểu cặp đôi: Người im lặng & người hay nói | câu 1; câu 2; câu 3” thành trang kiểu cặp đôi. Các dòng còn lại là lời nhắn cuối. Ảnh, cột mốc và bài hát bên dưới cũng được dùng.
            </p>
          )}
        </div>

        {data.templateId === "love-letter" && (
          <div className="space-y-4 border border-wine-200 rounded-md px-4 py-4">
            <div>
              <label className="block text-xs text-wine-500 mb-1">Ai là người tỏ tình?</label>
              <select
                value={data.proposerGender ?? "female"}
                onChange={(e) =>
                  setData({
                    ...data,
                    proposerGender: e.target.value as "male" | "female",
                  })
                }
                className="w-full border border-wine-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="female">Nữ tỏ tình nam (em → anh)</option>
                <option value="male">Nam tỏ tình nữ (anh → em)</option>
              </select>
              <p className="text-[11px] text-wine-400 mt-1">
                Tự đổi đại từ &quot;anh/em&quot; ở câu hỏi cuối thư và lời chúc mừng.
              </p>
            </div>

            <p className="text-xs text-wine-500">
              Ảnh riêng cho mẫu &quot;Thư tình&quot; (phong bì, con dấu, ảnh nền) — bỏ trống sẽ
              dùng hình vẽ mặc định.
            </p>
            {(
              [
                { field: "backgroundImage" as const, label: "Ảnh nền (phía sau phong thư)" },
                { field: "envelopeImage" as const, label: "Ảnh phong thư" },
                { field: "sealImage" as const, label: "Ảnh con dấu / cameo" },
              ]
            ).map(({ field, label }) => (
              <div key={field} className="flex items-center gap-3">
                {data[field] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data[field]}
                    alt=""
                    className="w-16 h-16 object-cover rounded-md border border-wine-300 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-md border border-dashed border-wine-300 shrink-0" />
                )}
                <div className="flex-1">
                  <label className="block text-xs text-wine-500 mb-1">{label}</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleSingleImageUpload(e, field)}
                    disabled={uploading}
                  />
                  {data[field] && (
                    <button
                      onClick={() => setData({ ...data, [field]: "" })}
                      className="ml-2 text-[11px] text-wine-600 hover:underline"
                    >
                      xoá
                    </button>
                  )}
                </div>
              </div>
            ))}

            <div className="flex items-center gap-3">
              {data.celebrationVideo ? (
                <video
                  src={data.celebrationVideo}
                  className="w-16 h-16 object-cover rounded-md border border-wine-300 shrink-0 bg-black"
                  muted
                />
              ) : (
                <div className="w-16 h-16 rounded-md border border-dashed border-wine-300 shrink-0" />
              )}
              <div className="flex-1">
                <label className="block text-xs text-wine-500 mb-1">
                  Video bất ngờ (hiện ra sau khi bấm &quot;Có&quot;)
                </label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => handleSingleImageUpload(e, "celebrationVideo")}
                  disabled={uploading}
                />
                {data.celebrationVideo && (
                  <button
                    onClick={() => setData({ ...data, celebrationVideo: "" })}
                    className="ml-2 text-[11px] text-wine-600 hover:underline"
                  >
                    xoá
                  </button>
                )}
              </div>
            </div>

            {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
          </div>
        )}

        {data.templateId === "note-hong" && (
          <div className="space-y-4 border border-wine-200 rounded-md px-4 py-4">
            <div className="flex items-center gap-3">
              {data.envelopeImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.envelopeImage}
                  alt=""
                  className="w-16 h-16 object-cover rounded-md border border-wine-300 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-md border border-dashed border-wine-300 shrink-0" />
              )}
              <div className="flex-1">
                <label className="block text-xs text-wine-500 mb-1">
                  Ảnh phong thư (bìa thiệp trước khi mở)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleSingleImageUpload(e, "envelopeImage")}
                  disabled={uploading}
                />
                {data.envelopeImage && (
                  <button
                    onClick={() => setData({ ...data, envelopeImage: "" })}
                    className="ml-2 text-[11px] text-wine-600 hover:underline"
                  >
                    xoá
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {data.letterImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.letterImage}
                  alt=""
                  className="w-16 h-16 object-cover rounded-md border border-wine-300 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-md border border-dashed border-wine-300 shrink-0" />
              )}
              <div className="flex-1">
                <label className="block text-xs text-wine-500 mb-1">
                  Ảnh nền lá thư (giấy xé + dấu sáp, hiện sau khi mở)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleSingleImageUpload(e, "letterImage")}
                  disabled={uploading}
                />
                {data.letterImage && (
                  <button
                    onClick={() => setData({ ...data, letterImage: "" })}
                    className="ml-2 text-[11px] text-wine-600 hover:underline"
                  >
                    xoá
                  </button>
                )}
              </div>
            </div>

            {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
          </div>
        )}

        {PREMIUM_TEMPLATE_IDS.includes(data.templateId) && (
          <div className="space-y-3 border border-wine-200 rounded-md px-4 py-4">
            <div className="flex items-center gap-3">
              {data.introImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.introImage}
                  alt=""
                  className="w-16 h-16 object-cover rounded-md border border-wine-300 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-md border border-dashed border-wine-300 shrink-0" />
              )}
              <div className="flex-1">
                <label className="block text-xs text-wine-500 mb-1">
                  Ảnh mở màn thiết kế riêng ({getTemplate(data.templateId)?.customNote})
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleSingleImageUpload(e, "introImage")}
                  disabled={uploading}
                />
                {data.introImage && (
                  <button
                    onClick={() => setData({ ...data, introImage: "" })}
                    className="ml-2 text-[11px] text-wine-600 hover:underline"
                  >
                    xoá
                  </button>
                )}
              </div>
            </div>
            <p className="text-[11px] text-wine-400">
              Để trống thì dùng ảnh mẫu. Ảnh dọc tỉ lệ 9:16 sẽ đẹp nhất.
              {data.templateId === "lam-lanh" &&
                " Ở mẫu này, mỗi đoạn trong thư là một lời xin lỗi; dòng bắt đầu bằng dấu “-” là một lời hứa có ô tick."}
            </p>
            {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
          </div>
        )}

        {data.templateId !== "hop-qua" && (
          <>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-xs text-wine-500 mb-1">Tên bài hát</label>
                <input
                  value={data.songTitle}
                  onChange={(e) => setData({ ...data, songTitle: e.target.value })}
                  className="w-full border border-wine-300 rounded-md px-3 py-2 text-sm"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs text-wine-500 mb-1">Ca sĩ</label>
                <input
                  value={data.songArtist}
                  onChange={(e) => setData({ ...data, songArtist: e.target.value })}
                  className="w-full border border-wine-300 rounded-md px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-wine-500 mb-1">Link bài hát Spotify</label>
              <input
                value={data.songUrl}
                onChange={(e) => setData({ ...data, songUrl: e.target.value })}
                placeholder="https://open.spotify.com/track/..."
                className="w-full border border-wine-300 rounded-md px-3 py-2 text-sm"
              />
              <p className="text-[11px] text-wine-400 mt-1">
                Mở bài hát trên Spotify → Share → Copy link bài hát, dán vào đây.
              </p>
            </div>
          </>
        )}

        {data.templateId === "hop-qua" && (
          <div className="space-y-4 border border-wine-200 rounded-md px-4 py-4">
            <p className="text-xs text-wine-500">
              Danh sách bài hát hiển thị trên vé &quot;OUR SONGS&quot;.
            </p>
            <div className="space-y-3">
              {(data.songs ?? []).map((song) => (
                <div key={song.id} className="border border-wine-200 rounded-md px-3 py-3 space-y-2">
                  <div className="flex gap-2">
                    <input
                      value={song.title}
                      onChange={(e) => updateSong(song.id, { title: e.target.value })}
                      placeholder="Tên bài hát"
                      className="flex-1 border border-wine-300 rounded-md px-2 py-1.5 text-xs"
                    />
                    <input
                      value={song.artist}
                      onChange={(e) => updateSong(song.id, { artist: e.target.value })}
                      placeholder="Ca sĩ"
                      className="flex-1 border border-wine-300 rounded-md px-2 py-1.5 text-xs"
                    />
                    <button
                      onClick={() => removeSong(song.id)}
                      className="bg-wine-800 text-white text-[10px] w-6 h-6 rounded-full shrink-0"
                    >
                      ×
                    </button>
                  </div>
                  <input
                    value={song.url}
                    onChange={(e) => updateSong(song.id, { url: e.target.value })}
                    placeholder="https://open.spotify.com/track/..."
                    className="w-full border border-wine-300 rounded-md px-2 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
            <button
              onClick={addSong}
              className="text-xs text-wine-700 border border-wine-300 rounded-md px-3 py-1.5 hover:bg-wine-50 transition-colors"
            >
              + thêm bài hát
            </button>

            <div className="flex items-center gap-3 pt-2">
              {data.voiceMessageUrl ? (
                <audio src={data.voiceMessageUrl} controls className="h-10 flex-1" />
              ) : (
                <div className="w-16 h-10 rounded-md border border-dashed border-wine-300 shrink-0" />
              )}
              <div className="flex-1">
                <label className="block text-xs text-wine-500 mb-1">Lời nhắn thoại (voice)</label>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => handleSingleImageUpload(e, "voiceMessageUrl")}
                  disabled={uploading}
                />
                {data.voiceMessageUrl && (
                  <button
                    onClick={() => setData({ ...data, voiceMessageUrl: "" })}
                    className="ml-2 text-[11px] text-wine-600 hover:underline"
                  >
                    xoá
                  </button>
                )}
              </div>
            </div>
            <p className="text-[11px] text-wine-400">File âm thanh tối đa 15MB.</p>
            {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
          </div>
        )}

        <div>
          <label className="block text-xs text-wine-500 mb-2">Ảnh &amp; video kỷ niệm</label>
          <div className="grid grid-cols-4 gap-2 mb-3">
            {data.photos.map((photo) => (
              <div key={photo.id} className="relative aspect-square">
                {photo.type === "video" ? (
                  <video
                    src={photo.url}
                    controls
                    className="w-full h-full object-cover rounded-md border border-wine-300 bg-black"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo.url}
                    alt=""
                    className="w-full h-full object-cover rounded-md border border-wine-300"
                  />
                )}
                <button
                  onClick={() => removePhoto(photo.id)}
                  className="absolute top-1 right-1 bg-wine-800 text-white text-[10px] w-5 h-5 rounded-full"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <input
            type="file"
            accept="image/*,video/*"
            onChange={handleUpload}
            disabled={uploading}
          />
          <p className="text-[11px] text-wine-400 mt-1">
            Ảnh tối đa 5MB, video tối đa 50MB.
          </p>
          {uploading && <p className="text-xs text-wine-500 mt-1">đang tải lên...</p>}
          {uploadError && <p className="text-xs text-red-600 mt-1">{uploadError}</p>}
        </div>

        {isChristmas && (
          <div>
            <label className="block text-xs text-wine-500 mb-2">Cây điều ước</label>
            <div className="max-w-sm mx-auto mb-4 rounded-lg bg-[#134A35] px-3 pb-6 pt-6">
              <WishTree wishes={data.wishes ?? []} ink={data.theme.primary} />
            </div>
            <div className="space-y-3 mb-3">
              {(data.wishes ?? []).map((w, i) => (
                <div key={w.id} className="border border-wine-200 rounded-md px-3 py-3 space-y-2">
                  <div className="flex gap-2 items-start">
                    <span className="mt-1.5 text-[11px] text-wine-400 w-4 shrink-0">{i + 1}</span>
                    <textarea
                      value={w.text}
                      onChange={(e) => updateWish(w.id, { text: e.target.value })}
                      rows={2}
                      maxLength={MAX_WISH_LENGTH}
                      placeholder="Viết một điều ước..."
                      className="flex-1 border border-wine-300 rounded-md px-2 py-1.5 text-xs"
                    />
                    <button
                      onClick={() => removeWish(w.id)}
                      aria-label="xoá điều ước"
                      className="bg-wine-800 text-white text-[10px] w-6 h-6 rounded-full shrink-0"
                    >
                      ×
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 pl-6">
                    <input
                      value={w.from ?? ""}
                      onChange={(e) => updateWish(w.id, { from: e.target.value })}
                      maxLength={30}
                      placeholder="Ai viết? (không bắt buộc)"
                      className="w-44 border border-wine-300 rounded-md px-2 py-1 text-xs"
                    />
                    <span className="text-[11px] text-wine-400">
                      {w.text.length}/{MAX_WISH_LENGTH}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={addWish}
              disabled={(data.wishes ?? []).length >= MAX_WISHES}
              className="text-xs text-wine-700 border border-wine-300 rounded-md px-3 py-1.5 hover:bg-wine-50 transition-colors disabled:opacity-50"
            >
              + thêm điều ước
            </button>
            <p className="text-[11px] text-wine-400 mt-1">
              Tối đa {MAX_WISHES} điều ước, mỗi điều ước ghim lên cây thông bằng một chiếc đinh màu.
            </p>
          </div>
        )}

        {(data.templateId === "ruou-vang" || data.templateId === "hop-qua") && (
          <div>
            <label className="block text-xs text-wine-500 mb-2">
              Cắm hoa tặng
            </label>
            <div className="max-w-xs mx-auto mb-3">
              <FlowerVase
                ref={vaseCanvasRef}
                flowers={data.bouquet}
                primaryColor={data.theme.primary}
                accentColor={data.theme.accent}
                interactive
                selectedId={selectedFlowerId}
                onFlowerPointerDown={handleFlowerPointerDown}
                note={data.bouquetNote}
                noteColor={data.bouquetNoteColor}
              />
            </div>
            <div className="flex flex-wrap gap-2 justify-center mb-2">
              {FLOWER_PALETTE.map((item) => (
                <button
                  key={item.kind}
                  onClick={() => addFlower(item.kind)}
                  title={item.label}
                  aria-label={`thêm ${item.label}`}
                  className="border border-wine-200 rounded-md w-11 h-11 flex items-center justify-center hover:bg-wine-50 transition-colors"
                >
                  <DecorIcon
                    kind={item.kind}
                    color={data.theme.primary}
                    accent={data.theme.accent}
                    size={28}
                  />
                </button>
              ))}
            </div>
            {selectedFlowerId && (
              <button
                onClick={() => removeFlower(selectedFlowerId)}
                className="w-full text-xs text-wine-700 border border-wine-300 rounded-md px-3 py-1.5 hover:bg-wine-50 transition-colors"
              >
                xoá hoa đang chọn
              </button>
            )}
            <p className="text-[11px] text-wine-400 mt-1 text-center">
              Bấm hoa ở dưới để thêm, kéo để sắp xếp trong bình.
            </p>

            <div className="mt-4 flex gap-2">
              <div className="flex-1">
                <label className="block text-xs text-wine-500 mb-1">
                  Lời nhắn viết tay kèm hoa
                </label>
                <input
                  value={data.bouquetNote}
                  onChange={(e) => setData({ ...data, bouquetNote: e.target.value })}
                  placeholder="Yêu em rất nhiều"
                  maxLength={60}
                  className="w-full border border-wine-300 rounded-md px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-wine-500 mb-1">Màu chữ</label>
                <input
                  type="color"
                  value={data.bouquetNoteColor}
                  onChange={(e) =>
                    setData({ ...data, bouquetNoteColor: e.target.value })
                  }
                  className="h-[38px] w-12 border border-wine-300 rounded-md"
                />
              </div>
            </div>
            <p className="text-[11px] text-wine-400 mt-1">
              Chữ sẽ hiện ngay trên khung bình hoa như thiệp đính kèm.
            </p>
          </div>
        )}

        <div>
          <label className="block text-xs text-wine-500 mb-2">Timeline kỷ niệm</label>
          <div className="space-y-3 mb-3">
            {data.milestones.map((m) => (
              <div
                key={m.id}
                className="border border-wine-200 rounded-md px-3 py-3 space-y-2"
              >
                <div className="flex gap-2 items-start">
                  <input
                    type="date"
                    value={m.date}
                    onChange={(e) => updateMilestone(m.id, { date: e.target.value })}
                    className="border border-wine-300 rounded-md px-2 py-1.5 text-xs"
                  />
                  <input
                    value={m.title}
                    onChange={(e) => updateMilestone(m.id, { title: e.target.value })}
                    placeholder="Tên mốc kỷ niệm"
                    className="flex-1 border border-wine-300 rounded-md px-2 py-1.5 text-xs"
                  />
                  <button
                    onClick={() => removeMilestone(m.id)}
                    className="bg-wine-800 text-white text-[10px] w-6 h-6 rounded-full shrink-0"
                  >
                    ×
                  </button>
                </div>
                <input
                  value={m.description}
                  onChange={(e) => updateMilestone(m.id, { description: e.target.value })}
                  placeholder="Ghi chú thêm (không bắt buộc)"
                  className="w-full border border-wine-300 rounded-md px-2 py-1.5 text-xs"
                />
                {m.videoUrl ? (
                  <div className="space-y-1">
                    <video src={m.videoUrl} controls playsInline preload="metadata" className="w-full max-h-48 rounded-md bg-black" />
                    <button
                      onClick={() => updateMilestone(m.id, { videoUrl: undefined })}
                      className="text-[11px] text-wine-600 underline"
                    >
                      gỡ video
                    </button>
                  </div>
                ) : (
                  <label className="inline-block cursor-pointer text-[11px] text-wine-700 border border-dashed border-wine-300 rounded-md px-3 py-1.5 hover:bg-wine-50">
                    {uploading ? "đang tải..." : "+ đính kèm video (tối đa 50MB)"}
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => handleMilestoneVideo(e, m.id)}
                    />
                  </label>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={addMilestone}
            className="text-xs text-wine-700 border border-wine-300 rounded-md px-3 py-1.5 hover:bg-wine-50 transition-colors"
          >
            + thêm mốc kỷ niệm
          </button>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-wine-700 text-white text-sm px-4 py-3 rounded-md hover:bg-wine-800 transition-colors disabled:opacity-60"
        >
          {saving ? "đang lưu..." : "lưu thay đổi"}
        </button>
        {saved && <p className="text-xs text-green-700 text-center">đã lưu thành công.</p>}
        {saveError && <p className="text-xs text-red-600 text-center">{saveError}</p>}
      </section>
    </main>
  );
}
