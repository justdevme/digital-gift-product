// End-to-end check of the backend against a running dev/prod server.
//   BASE_URL=http://localhost:3100 ADMIN_SECRET=... SUPABASE_URL=... SUPABASE_ANON_KEY=... \
//     node scripts/integration-test.mjs
// Creates throwaway sites (slugs start with "itest-"). Exits non-zero on any failure.

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const ADMIN = process.env.ADMIN_SECRET;
const SUPABASE_URL = process.env.SUPABASE_URL;
const ANON = process.env.SUPABASE_ANON_KEY;
if (!ADMIN) throw new Error("ADMIN_SECRET is required");

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? `  -> ${detail}` : ""}`);
  if (!ok) failures++;
}

const run = Date.now().toString(36);
const json = (res) => res.json().catch(() => ({}));

async function api(path, { method = "GET", body, cookie, headers = {} } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
  return res;
}

async function createSite(slug, templateId = "giang-sinh") {
  const res = await api("/api/admin/sites", {
    method: "POST",
    headers: { Authorization: `Bearer ${ADMIN}` },
    body: { slug, templateId, coupleNames: "Test & Test" },
  });
  return { res, body: await json(res.clone()) };
}

async function login(slug, passcode) {
  const res = await api(`/api/sites/${slug}/login`, { method: "POST", body: { passcode } });
  const setCookie = res.headers.get("set-cookie") ?? "";
  return { res, cookie: setCookie.split(";")[0], setCookie };
}

// ---- admin create ----
const slugA = `itest-a-${run}`;
const slugB = `itest-b-${run}`;

const noAuth = await api("/api/admin/sites", { method: "POST", body: { slug: slugA } });
check("admin create without secret -> 401", noAuth.status === 401, String(noAuth.status));

const badSlug = await createSite("Bad Slug!");
check("admin create invalid slug -> 400", badSlug.res.status === 400, String(badSlug.res.status));

const badTpl = await createSite(slugA, "khong-co");
check("admin create unknown template -> 400", badTpl.res.status === 400, String(badTpl.res.status));

const a = await createSite(slugA);
check("admin create -> 201 with passcode", a.res.status === 201 && /^[A-Z0-9]{8}$/.test(a.body.passcode ?? ""), JSON.stringify(a.body));
const passA = a.body.passcode;

const dup = await createSite(slugA);
check("admin create duplicate slug -> 409", dup.res.status === 409, String(dup.res.status));

// ---- public surface ----
const pub = await api(`/api/sites/${slugA}`);
const pubBody = await json(pub);
check("public GET -> 200", pub.status === 200, String(pub.status));
check("public GET hides passcodeHash/sessionHash/lockout",
  !("passcodeHash" in pubBody) && !("sessionHash" in pubBody) && !("failedAttempts" in pubBody) && !("lockedUntil" in pubBody),
  Object.keys(pubBody).join(","));

const page = await api(`/site/${slugA}`);
const html = await page.text();
check("site page renders 200 with couple name", page.status === 200 && html.includes("Test"), String(page.status));

const missing = await api(`/api/sites/khong-ton-tai-${run}`);
check("unknown site -> 404", missing.status === 404, String(missing.status));

// ---- auth ----
const sessionNo = await json(await api(`/api/sites/${slugA}/session`));
check("session without cookie -> authed:false", sessionNo.authed === false);

const patchNoAuth = await api(`/api/sites/${slugA}`, { method: "PATCH", body: { coupleNames: "Hacker" } });
check("PATCH without cookie -> 401", patchNoAuth.status === 401, String(patchNoAuth.status));

const signNoAuth = await api(`/api/sites/${slugA}/upload`, { method: "POST", body: { contentType: "image/png", size: 10 } });
check("upload sign without cookie -> 401", signNoAuth.status === 401, String(signNoAuth.status));

const good = await login(slugA, passA);
check("login correct passcode -> 200", good.res.status === 200, String(good.res.status));
check("session cookie is HttpOnly + SameSite", /httponly/i.test(good.setCookie) && /samesite=lax/i.test(good.setCookie), good.setCookie);
const cookie = good.cookie;

const sessionYes = await json(await api(`/api/sites/${slugA}/session`, { cookie }));
check("session with cookie -> authed:true", sessionYes.authed === true);

const forged = await json(await api(`/api/sites/${slugA}/session`, { cookie: `dam_say_session_${slugA}=deadbeef` }));
check("forged cookie -> authed:false", forged.authed === false);

// ---- editing + validation ----
const ok = await api(`/api/sites/${slugA}`, {
  method: "PATCH",
  cookie,
  body: {
    coupleNames: "An & Minh",
    letterBody: "Xin chào, dấu tiếng Việt ổn: ắ ằ ẳ ẵ ặ ế ề ể ễ ệ",
    theme: { primary: "#1F4D3A", accent: "#D4A44C" },
    milestones: [{ id: "m1", date: "2025-12-24", title: "Noel đầu tiên", description: "" }],
    bouquet: [{ id: "o1", kind: "ball", x: 50, y: 40, rotate: 5, scale: 1 }],
  },
});
const okBody = await json(ok);
check("PATCH valid -> 200", ok.status === 200, JSON.stringify(okBody));

const reread = await json(await api(`/api/sites/${slugA}`));
check("PATCH persisted (names, Vietnamese text, theme, nested arrays)",
  reread.coupleNames === "An & Minh" &&
  reread.letterBody.includes("ắ ằ ẳ ẵ ặ ế ề ể ễ ệ") &&
  reread.theme.primary === "#1F4D3A" &&
  reread.milestones?.[0]?.title === "Noel đầu tiên" &&
  reread.bouquet?.[0]?.kind === "ball",
  JSON.stringify(reread).slice(0, 300));

const partial = await api(`/api/sites/${slugA}`, { method: "PATCH", cookie, body: { bouquetNote: "Giáng sinh an lành" } });
const afterPartial = await json(await api(`/api/sites/${slugA}`));
check("partial PATCH keeps other fields", partial.status === 200 && afterPartial.coupleNames === "An & Minh" && afterPartial.bouquetNote === "Giáng sinh an lành");

const rejects = [
  ["bad hex color", { theme: { primary: "red", accent: "#D4A44C" } }],
  ["javascript: URL in media field", { envelopeImage: "javascript:alert(1)" }],
  ["protocol-relative URL", { sealImage: "//evil.example/x.png" }],
  ["http (non-https) song link", { songUrl: "http://open.spotify.com/track/x" }],
  ["unknown template", { templateId: "hack" }],
  ["oversized letter", { letterBody: "x".repeat(5001) }],
  ["bad flower kind", { bouquet: [{ id: "x", kind: "bomb", x: 1, y: 1, rotate: 0, scale: 1 }] }],
  ["flower out of range", { bouquet: [{ id: "x", kind: "ball", x: 500, y: 1, rotate: 0, scale: 1 }] }],
  ["bad date", { startDate: "2025-13-99" }],
  ["songs with javascript: link", { songs: [{ id: "s", title: "t", artist: "a", url: "javascript:alert(1)" }] }],
];
for (const [name, body] of rejects) {
  const r = await api(`/api/sites/${slugA}`, { method: "PATCH", cookie, body });
  check(`PATCH rejects ${name} -> 400`, r.status === 400, String(r.status));
}

const hugeRes = await api(`/api/sites/${slugA}`, { method: "PATCH", cookie, body: { letterBody: "y".repeat(600_000) } });
check("PATCH rejects >512KB body -> 413", hugeRes.status === 413, String(hugeRes.status));

const unchanged = await json(await api(`/api/sites/${slugA}`));
check("rejected PATCHes changed nothing", unchanged.theme.primary === "#1F4D3A" && !unchanged.envelopeImage);

// ---- uploads ----
const badType = await api(`/api/sites/${slugA}/upload`, { method: "POST", cookie, body: { contentType: "text/html", size: 100 } });
check("upload sign rejects text/html -> 400", badType.status === 400, String(badType.status));
const svg = await api(`/api/sites/${slugA}/upload`, { method: "POST", cookie, body: { contentType: "image/svg+xml", size: 100 } });
check("upload sign rejects SVG (script vector) -> 400", svg.status === 400, String(svg.status));
const tooBig = await api(`/api/sites/${slugA}/upload`, { method: "POST", cookie, body: { contentType: "image/png", size: 6 * 1024 * 1024 } });
check("upload sign rejects 6MB image -> 400", tooBig.status === 400, String(tooBig.status));
const zero = await api(`/api/sites/${slugA}/upload`, { method: "POST", cookie, body: { contentType: "image/png", size: 0 } });
check("upload sign rejects size 0 -> 400", zero.status === 400, String(zero.status));

// a real 1x1 PNG
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);
const sign = await api(`/api/sites/${slugA}/upload`, { method: "POST", cookie, body: { contentType: "image/png", size: png.length } });
const plan = await json(sign);
check("upload sign -> direct plan", sign.status === 200 && plan.mode === "direct" && plan.type === "image", JSON.stringify(plan));

if (plan.mode === "direct") {
  const put = await fetch(plan.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": "image/png", "cache-control": "max-age=31536000", "x-upsert": "false" },
    body: png,
  });
  check("browser-style PUT to signed URL succeeds", put.ok, `${put.status} ${await put.text()}`);

  const got = await fetch(plan.url);
  const bytes = Buffer.from(await got.arrayBuffer());
  check("uploaded file readable at public URL, bytes identical", got.ok && bytes.equals(png), `${got.status} ${bytes.length}`);
  check("public URL path is under the site slug", plan.url.includes(`/${slugA}/`), plan.url);

  const wrongMime = await api(`/api/sites/${slugA}/upload`, { method: "POST", cookie, body: { contentType: "image/png", size: 20 } });
  const plan2 = await json(wrongMime);
  const evil = await fetch(plan2.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": "text/html", "x-upsert": "false" },
    body: "<script>alert(1)</script>",
  });
  check("bucket rejects mismatched text/html PUT even with a valid signed URL", !evil.ok, String(evil.status));

  const reuse = await fetch(plan.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": "image/png", "x-upsert": "false" },
    body: png,
  });
  check("signed URL can't overwrite an existing object", !reuse.ok, String(reuse.status));

  const attach = await api(`/api/sites/${slugA}`, { method: "PATCH", cookie, body: { photos: [{ id: "p1", url: plan.url, type: "image" }] } });
  check("storage URL accepted as a photo URL", attach.status === 200, String(attach.status));
}

const localFile = await api(`/api/sites/${slugA}/upload/file`, { method: "POST", cookie });
check("local upload route disabled when Supabase is configured -> 404", localFile.status === 404, String(localFile.status));

// ---- lockout (separate site so it can't disturb the tests above) ----
const b = await createSite(slugB);
const passB = b.body.passcode;
const statuses = [];
for (let i = 0; i < 5; i++) statuses.push((await login(slugB, "WRONGPASS")).res.status);
check("5 wrong passcodes -> 401 each", statuses.every((s) => s === 401), statuses.join(","));
const locked = await login(slugB, "WRONGPASS");
check("6th attempt -> 429 locked", locked.res.status === 429, String(locked.res.status));
const lockedCorrect = await login(slugB, passB);
check("correct passcode is also refused while locked -> 429", lockedCorrect.res.status === 429, String(lockedCorrect.res.status));
const pubB = await json(await api(`/api/sites/${slugB}`));
check("lockout state not exposed publicly", !("lockedUntil" in pubB));

// ---- RLS: the public anon key must not read the table ----
if (SUPABASE_URL && ANON) {
  const rest = await fetch(`${SUPABASE_URL}/rest/v1/sites?select=slug,passcode_hash`, {
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}` },
  });
  const rows = await rest.json().catch(() => null);
  const leaked = Array.isArray(rows) && rows.length > 0;
  check("anon key cannot read sites (RLS) — no rows leaked", !leaked, JSON.stringify(rows).slice(0, 200));
  const write = await fetch(`${SUPABASE_URL}/rest/v1/sites`, {
    method: "POST",
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
    body: JSON.stringify({ slug: `itest-anon-${run}`, template_id: "x", passcode_hash: "x" }),
  });
  check("anon key cannot insert into sites (RLS)", !write.ok, String(write.status));
  const list = await fetch(`${SUPABASE_URL}/storage/v1/object/list/uploads`, {
    method: "POST",
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
    body: JSON.stringify({ prefix: "", limit: 5 }),
  });
  const listed = await list.json().catch(() => null);
  check("anon key cannot list the uploads bucket", !(Array.isArray(listed) && listed.length > 0), JSON.stringify(listed).slice(0, 200));
} else {
  console.log("SKIP  RLS checks (set SUPABASE_URL + SUPABASE_ANON_KEY)");
}

console.log(failures === 0 ? "\nALL PASSED" : `\n${failures} FAILED`);
process.exit(failures === 0 ? 0 : 1);
