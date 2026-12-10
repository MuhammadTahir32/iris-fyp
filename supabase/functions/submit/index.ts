// I.R.I.S. website form endpoint (Supabase Edge Function, Deno).
//
// POST JSON:
//   { type: "inquiry", kind, name, organisation, email, message, website, turnstileToken }
//   { type: "waitlist", email, website, turnstileToken }
//
// Steps: CORS check -> honeypot -> validate -> Turnstile -> rate limit -> insert -> email the team.
// Deploy with JWT verification off (it's a public form):  supabase functions deploy submit --no-verify-jwt
//
// Secrets (supabase secrets set ...): TURNSTILE_SECRET_KEY, RESEND_API_KEY, NOTIFY_EMAIL, ALLOWED_ORIGINS, IP_SALT
// Provided by Supabase automatically: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

const env = (k: string) => Deno.env.get(k) ?? "";

const SUPABASE_URL = env("SUPABASE_URL");
const SERVICE_KEY = env("SUPABASE_SERVICE_ROLE_KEY");
const TURNSTILE_SECRET = env("TURNSTILE_SECRET_KEY");
const RESEND_API_KEY = env("RESEND_API_KEY");
const NOTIFY_EMAIL = env("NOTIFY_EMAIL");
const IP_SALT = env("IP_SALT");
const ALLOWED_ORIGINS = env("ALLOWED_ORIGINS")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const KINDS = ["investor", "incubator", "university", "press", "caregiver", "other"] as const;
const KIND_LABELS: Record<string, string> = {
  investor: "Investor",
  incubator: "Incubator or accelerator",
  university: "University",
  press: "Press",
  caregiver: "Family member or caregiver",
  other: "Something else",
};
const LIMITS = { name: 120, organisation: 160, email: 254, message: 4000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE = { max: 5, windowMinutes: 10 }; // per IP hash, per table

// ---------- helpers ----------

function cors(origin: string | null): Record<string, string> {
  const allowed = origin && ALLOWED_ORIGINS.includes(origin) ? origin : "";
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function reply(status: number, body: Record<string, unknown>, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...cors(origin) },
  });
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function dbHeaders(extra: Record<string, string> = {}) {
  const h: Record<string, string> = { apikey: SERVICE_KEY, "Content-Type": "application/json", ...extra };
  // Legacy service_role keys are JWTs and also go in Authorization; new sb_secret_ keys go in apikey only.
  if (SERVICE_KEY.startsWith("eyJ")) h.Authorization = `Bearer ${SERVICE_KEY}`;
  return h;
}

async function recentCount(table: string, ipHash: string) {
  const since = new Date(Date.now() - RATE.windowMinutes * 60_000).toISOString();
  const url = `${SUPABASE_URL}/rest/v1/${table}?select=id&ip_hash=eq.${ipHash}&created_at=gte.${encodeURIComponent(since)}`;
  const res = await fetch(url, { method: "HEAD", headers: dbHeaders({ Prefer: "count=exact" }) });
  const range = res.headers.get("content-range") ?? "*/0"; // e.g. "0-2/3"
  return Number(range.split("/")[1]) || 0;
}

async function insert(table: string, row: Record<string, unknown>) {
  return fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: dbHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify(row),
  });
}

async function verifyTurnstile(token: string, ip: string) {
  if (!token) return false;
  const form = new FormData();
  form.append("secret", TURNSTILE_SECRET);
  form.append("response", token);
  if (ip) form.append("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
  const data = (await res.json().catch(() => ({}))) as { success?: boolean };
  return data.success === true;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function notify(subject: string, lines: [string, string][], replyTo: string) {
  if (!RESEND_API_KEY || !NOTIFY_EMAIL) return;
  const html = lines
    .map(([k, v]) => `<p><strong>${escapeHtml(k)}</strong><br>${escapeHtml(v).replace(/\n/g, "<br>")}</p>`)
    .join("");
  const text = lines.map(([k, v]) => `${k}\n${v}`).join("\n\n");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "I.R.I.S. website <onboarding@resend.dev>",
      to: [NOTIFY_EMAIL],
      reply_to: replyTo,
      subject,
      html,
      text,
    }),
  });
  if (!res.ok) console.error("resend failed", res.status, await res.text());
}

// ---------- handler ----------

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return reply(405, { error: "Method not allowed." }, origin);
  if (!origin || !ALLOWED_ORIGINS.includes(origin)) return reply(403, { error: "Origin not allowed." }, origin);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return reply(400, { error: "The form data couldn't be read." }, origin);
  }

  // Honeypot filled: answer like a success so bots learn nothing, store nothing.
  if (str(body.website)) return reply(200, { ok: true }, origin);

  const type = str(body.type);
  const email = str(body.email).toLowerCase();
  if (!email || email.length > LIMITS.email || !EMAIL_RE.test(email)) {
    return reply(400, { error: "Enter an email address like name@example.com." }, origin);
  }

  let row: Record<string, unknown>;
  if (type === "inquiry") {
    const kind = str(body.kind);
    const name = str(body.name);
    const organisation = str(body.organisation);
    const message = str(body.message);
    if (!KINDS.includes(kind as (typeof KINDS)[number])) return reply(400, { error: "Choose who you are." }, origin);
    if (!name || name.length > LIMITS.name) return reply(400, { error: "Enter your name." }, origin);
    if (organisation.length > LIMITS.organisation)
      return reply(400, { error: "The organisation name is too long." }, origin);
    if (message.length < 10 || message.length > LIMITS.message) {
      return reply(400, { error: "Write a message between 10 and 4,000 characters." }, origin);
    }
    row = { kind, name, organisation: organisation || null, email, message };
  } else if (type === "waitlist") {
    row = { email };
  } else {
    return reply(400, { error: "Unknown form." }, origin);
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  if (!(await verifyTurnstile(str(body.turnstileToken), ip))) {
    return reply(403, { error: "We couldn't confirm you're a person. Reload the page and try again." }, origin);
  }

  const table = type === "inquiry" ? "inquiries" : "waitlist";
  const ipHash = await sha256(`${IP_SALT}:${ip}`);
  if ((await recentCount(table, ipHash)) >= RATE.max) {
    return reply(429, { error: "Too many messages from this connection. Please try again in a few minutes." }, origin);
  }

  const res = await insert(table, { ...row, ip_hash: ipHash });
  // Already on the waitlist: treat as success without revealing it.
  if (res.status === 409 && table === "waitlist") return reply(200, { ok: true }, origin);
  if (!res.ok) {
    console.error("insert failed", table, res.status, await res.text());
    return reply(500, { error: "Something went wrong on our side." }, origin);
  }

  if (type === "inquiry") {
    await notify(
      `New ${KIND_LABELS[row.kind as string].toLowerCase()} inquiry from ${row.name}`,
      [
        ["Who", KIND_LABELS[row.kind as string]],
        ["Name", row.name as string],
        ["Organisation", (row.organisation as string) || "Not given"],
        ["Email", email],
        ["Message", row.message as string],
      ],
      email,
    );
  } else {
    await notify("New waitlist sign-up", [["Email", email]], email);
  }

  return reply(200, { ok: true }, origin);
});
