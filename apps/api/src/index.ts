import { CredentialsSchema, GenerateRequestSchema, MAX_PHOTO_BYTES, PhotoUploadQuerySchema, ProfileUpdateSchema, type Me, type PhotoDto, type Story } from "@emastories/shared";
import { AiError, generateStory, type AiEnv } from "./ai";
import { findPictogram } from "./pictogram";
import { hashPassword, newToken, sha256Hex, verifyPassword } from "./crypto";
import { isJpeg } from "./photo";

export interface Env extends AiEnv {
  DB: D1Database;
  ASSETS: Fetcher;
}

const SESSION_DAYS = 30;
const COOKIE = "session";

const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers } });
const err = (status: number, message: string) => json({ error: message }, status);

function cookie(token: string, maxAge: number): string {
  return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
function readCookie(req: Request): string | null {
  const m = /(?:^|;\s*)session=([^;]+)/.exec(req.headers.get("cookie") ?? "");
  return m?.[1] ?? null;
}

interface Auth { userId: string }

async function authenticate(req: Request, env: Env): Promise<Auth | null> {
  const token = readCookie(req);
  if (!token) return null;
  const row = await env.DB.prepare("SELECT user_id, expires_at FROM sessions WHERE token_hash = ?").bind(await sha256Hex(token)).first<{ user_id: string; expires_at: number }>();
  if (!row || row.expires_at < Date.now()) return null;
  return { userId: row.user_id };
}

async function startSession(env: Env, userId: string): Promise<string> {
  const token = newToken();
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .bind(await sha256Hex(token), userId, Date.now() + SESSION_DAYS * 86_400_000).run();
  return cookie(token, SESSION_DAYS * 86_400);
}

async function loadMe(env: Env, userId: string): Promise<Me> {
  const u = await env.DB.prepare("SELECT email, caregiver_name, role, onboarded FROM users WHERE id = ?").bind(userId).first<{ email: string; caregiver_name: string | null; role: Me["role"]; onboarded: number }>();
  const c = await env.DB.prepare("SELECT id, name, pronoun, level FROM children WHERE user_id = ? ORDER BY rowid LIMIT 1").bind(userId).first<NonNullable<Me["child"]>>();
  return { email: u!.email, caregiverName: u!.caregiver_name, role: u!.role, onboarded: u!.onboarded === 1, child: c ?? null };
}

async function readJson(req: Request): Promise<unknown> {
  try { return await req.json(); } catch { return null; }
}

/** Mutating requests must come from our own origin (CSRF defence on top of SameSite=Lax). */
function sameOrigin(req: Request): boolean {
  if (req.method === "GET" || req.method === "HEAD") return true;
  const origin = req.headers.get("origin");
  return origin !== null && origin === new URL(req.url).origin;
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;
    if (!path.startsWith("/api/")) return env.ASSETS.fetch(req);
    if (!sameOrigin(req)) return err(403, "Bad origin");

    try {
      // --- Auth (FR-1.1) ---
      if (path === "/api/auth/signup" && req.method === "POST") {
        const p = CredentialsSchema.safeParse(await readJson(req));
        if (!p.success) return err(400, "Enter a valid email and a password of at least 8 characters.");
        const { hash, salt, iterations } = await hashPassword(p.data.password);
        const id = crypto.randomUUID();
        try {
          await env.DB.prepare("INSERT INTO users (id, email, password_hash, salt, iterations) VALUES (?, ?, ?, ?, ?)").bind(id, p.data.email, hash, salt, iterations).run();
        } catch {
          return err(409, "That email already has an account. Try signing in.");
        }
        return json(await loadMe(env, id), 201, { "set-cookie": await startSession(env, id) });
      }

      if (path === "/api/auth/login" && req.method === "POST") {
        const p = CredentialsSchema.safeParse(await readJson(req));
        if (!p.success) return err(400, "Enter your email and password.");
        const u = await env.DB.prepare("SELECT id, password_hash, salt, iterations FROM users WHERE email = ?").bind(p.data.email).first<{ id: string; password_hash: string; salt: string; iterations: number }>();
        // Hash even for unknown emails so timing does not reveal which accounts exist.
        const ok = u ? await verifyPassword(p.data.password, u.password_hash, u.salt, u.iterations) : (await hashPassword(p.data.password), false);
        if (!u || !ok) return err(401, "Email or password is not right.");
        return json(await loadMe(env, u.id), 200, { "set-cookie": await startSession(env, u.id) });
      }

      if (path === "/api/auth/logout" && req.method === "POST") {
        const token = readCookie(req);
        if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256Hex(token)).run();
        return json({ ok: true }, 200, { "set-cookie": cookie("", 0) });
      }

      // Everything below needs a session.
      const auth = await authenticate(req, env);
      if (!auth) return err(401, "Please sign in.");

      if (path === "/api/me" && req.method === "GET") return json(await loadMe(env, auth.userId));

      // --- Profile (FR-1.3 to FR-1.5) ---
      if (path === "/api/profile" && req.method === "PUT") {
        const p = ProfileUpdateSchema.safeParse(await readJson(req));
        if (!p.success) return err(400, "Some details are not valid.");
        const { caregiverName, role, onboarded, child } = p.data;
        await env.DB.prepare("UPDATE users SET caregiver_name = COALESCE(?, caregiver_name), role = COALESCE(?, role), onboarded = COALESCE(?, onboarded) WHERE id = ?")
          .bind(caregiverName ?? null, role ?? null, onboarded === undefined ? null : onboarded ? 1 : 0, auth.userId).run();
        if (child) {
          const existing = await env.DB.prepare("SELECT id FROM children WHERE user_id = ? ORDER BY rowid LIMIT 1").bind(auth.userId).first<{ id: string }>();
          if (existing) {
            await env.DB.prepare("UPDATE children SET name = COALESCE(?, name), pronoun = COALESCE(?, pronoun), level = COALESCE(?, level) WHERE id = ?")
              .bind(child.name ?? null, child.pronoun ?? null, child.level ?? null, existing.id).run();
          } else if (child.name) {
            await env.DB.prepare("INSERT INTO children (id, user_id, name, pronoun, level) VALUES (?, ?, ?, ?, ?)")
              .bind(crypto.randomUUID(), auth.userId, child.name, child.pronoun ?? "he", child.level ?? "medium").run();
          } else return err(400, "Tell us the child's name first.");
        }
        return json(await loadMe(env, auth.userId));
      }

      // --- Photos (FR-1.6, FR-1.8, FR-6.2): private, never sent to the AI ---
      if (path === "/api/photos" && req.method === "GET") {
        const { results } = await env.DB.prepare("SELECT id, label, category FROM photos WHERE user_id = ? ORDER BY created_at, rowid").bind(auth.userId).all<Omit<PhotoDto, "url">>();
        return json(results.map((r) => ({ ...r, url: `/api/photos/${r.id}` })) satisfies PhotoDto[]);
      }

      if (path === "/api/photos" && req.method === "POST") {
        const q = PhotoUploadQuerySchema.safeParse(Object.fromEntries(url.searchParams));
        if (!q.success) return err(400, "Give the photo a label and a category.");
        const child = await env.DB.prepare("SELECT id FROM children WHERE user_id = ? ORDER BY rowid LIMIT 1").bind(auth.userId).first<{ id: string }>();
        if (!child) return err(400, "Add the child's name before adding photos.");
        const bytes = new Uint8Array(await req.arrayBuffer());
        if (bytes.length > MAX_PHOTO_BYTES) return err(413, "That photo is too large.");
        if (!isJpeg(bytes)) return err(415, "Photos must be JPEG.");
        const id = crypto.randomUUID();
        await env.DB.prepare("INSERT INTO photos (id, child_id, user_id, label, category, data) VALUES (?, ?, ?, ?, ?, ?)").bind(id, child.id, auth.userId, q.data.label, q.data.category, bytes).run();
        return json({ id, label: q.data.label, category: q.data.category, url: `/api/photos/${id}` } satisfies PhotoDto, 201);
      }

      const photo = /^\/api\/photos\/([0-9a-f-]{36})$/.exec(path);
      if (photo) {
        const id = photo[1]!;
        if (req.method === "GET") {
          const row = await env.DB.prepare("SELECT data FROM photos WHERE id = ? AND user_id = ?").bind(id, auth.userId).first<{ data: ArrayBuffer | number[] | null }>();
          if (!row?.data) return err(404, "Not found");
          const body = Array.isArray(row.data) ? new Uint8Array(row.data) : row.data;
          return new Response(body, { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=86400", "x-content-type-options": "nosniff" } });
        }
        if (req.method === "DELETE") {
          await env.DB.prepare("DELETE FROM photos WHERE id = ? AND user_id = ?").bind(id, auth.userId).run();
          return json({ ok: true });
        }
        if (req.method === "PATCH") {
          const body = (await readJson(req)) as { label?: unknown } | null;
          const label = typeof body?.label === "string" ? body.label.trim().slice(0, 40) : "";
          if (!label) return err(400, "Give the photo a label.");
          await env.DB.prepare("UPDATE photos SET label = ? WHERE id = ? AND user_id = ?").bind(label, id, auth.userId).run();
          return json({ ok: true });
        }
      }

      // --- Story generation (FR-3.4, FR-4) ---
      if (path === "/api/stories/generate" && req.method === "POST") {
        const p = GenerateRequestSchema.safeParse(await readJson(req));
        if (!p.success) return err(400, "Tell me a little more about what will happen.");
        const child = await env.DB.prepare("SELECT id, name, pronoun, level FROM children WHERE user_id = ? ORDER BY rowid LIMIT 1").bind(auth.userId).first<{ id: string; name: string; pronoun: "he" | "she" | "they"; level: "basic" | "medium" | "advanced" }>();
        if (!child) return err(400, "Finish setting up your child's profile first.");
        // Only labels are read here: photo bytes are never selected, let alone sent (CLAUDE.md rule 1).
        const { results } = await env.DB.prepare("SELECT label FROM photos WHERE user_id = ? ORDER BY created_at").bind(auth.userId).all<{ label: string }>();
        try {
          const { story, notes } = await generateStory(env, { childName: child.name, pronoun: child.pronoun, level: child.level, transcript: p.data.transcript, photoLabels: results.map((r) => r.label) });
          const full: Story = { id: crypto.randomUUID(), type: "social_story", language: "en", level: child.level, rule_check: { passed: notes.length === 0, notes }, ...story };
          await env.DB.prepare("INSERT INTO stories (id, user_id, child_id, title, json) VALUES (?, ?, ?, ?, ?)").bind(full.id, auth.userId, child.id, full.title, JSON.stringify(full)).run();
          return json(full, 201);
        } catch (e) {
          if (e instanceof AiError && e.kind === "not_configured") return err(503, "Story writing is not switched on yet.");
          console.error("generate failed:", e instanceof Error ? `${e.name}: ${e.message}` : String(e));
          // AI errors carry only a status or shape note, never the key, so they are safe to show.
          const detail = e instanceof AiError ? ` (${e.message})` : "";
          return err(502, `I could not write the story just now${detail}. Your words are kept. Please try again.`);
        }
      }

      const storyMatch = /^\/api\/stories\/([0-9a-f-]{36})$/.exec(path);
      if (storyMatch && req.method === "GET") {
        const row = await env.DB.prepare("SELECT json FROM stories WHERE id = ? AND user_id = ?").bind(storyMatch[1]!, auth.userId).first<{ json: string }>();
        return row ? json(JSON.parse(row.json) as Story) : err(404, "Story not found");
      }

      // --- Pictograms via server-side cache (FR-6.1, FR-6.4) ---
      const pic = /^\/api\/pictograms\/([a-z0-9_]{1,40})$/.exec(path);
      if (pic && req.method === "GET") {
        const res = await findPictogram(env.DB, pic[1]!);
        return res ?? err(404, "No picture found");
      }

      return err(404, "Not found");
    } catch (e) {
      console.error("request failed:", e instanceof Error ? `${e.name}: ${e.message}` : String(e));
      return err(500, "Something went wrong. Please try again.");
    }
  },
} satisfies ExportedHandler<Env>;
