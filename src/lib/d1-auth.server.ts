import { z } from 'zod';
import { createSessionToken, hashPassword, hashSessionToken, verifyPassword } from './d1-password.server';

export interface D1Statement {
  bind(...values: (string | number | null)[]): D1Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
export interface D1Database { prepare(sql: string): D1Statement }
type UserRow = { id: number; email: string; password_hash: string };
type PublicUser = { id: number; email: string };
const SESSION_DAYS = 30;
const credentials = z.object({
  email: z.string().trim().email().max(254).transform(value => value.toLowerCase()),
  password: z.string().min(8).max(128),
}).strict();
const savedTitle = z.object({ tmdb_id: z.number().int().positive().max(2_147_483_647), media_type: z.enum(['movie', 'tv']) }).strict();

class ApiError extends Error {
  constructor(public readonly status: number, message: string) { super(message); }
}

export function databaseFor(request: Request, context?: unknown): D1Database {
  const runtime = (request as Request & { runtime?: { cloudflare?: { env?: { DB?: D1Database } } } }).runtime;
  const ctx = context as { cloudflare?: { env?: { DB?: D1Database } } } | undefined;
  const db = runtime?.cloudflare?.env?.DB ?? ctx?.cloudflare?.env?.DB;
  if (!db || typeof db.prepare !== 'function') throw new ApiError(503, 'The Cloudflare D1 binding DB is not configured.');
  return db;
}

function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}

function checkOrigin(request: Request) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) throw new ApiError(403, 'Cross-origin requests are not allowed.');
  if (request.headers.get('Sec-Fetch-Site') === 'cross-site') throw new ApiError(403, 'Cross-origin requests are not allowed.');
}

async function body(request: Request): Promise<unknown> {
  checkOrigin(request);
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) throw new ApiError(415, 'Send an application/json request.');
  // Read bounded chunks; Content-Length cannot be trusted.
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, 'A JSON request body is required.');
  let text = '', size = 0;
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 4096) { await reader.cancel(); throw new ApiError(413, 'Request body is too large.'); }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    try { return JSON.parse(text); } catch { throw new ApiError(400, 'Invalid JSON request.'); }
  } finally { reader.releaseLock(); }
}

async function authenticated(db: D1Database, request: Request): Promise<{ user: PublicUser; digest: string }> {
  const match = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get('Authorization') ?? '');
  const token = match?.[1];
  if (!token) throw new ApiError(401, 'Sign in to continue.');
  const digest = await hashSessionToken(token);
  const user = await db.prepare(`SELECT u.id, u.email FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token = ? AND datetime(s.created_at) > datetime('now', '-30 days')`).bind(digest).first<PublicUser>();
  if (!user) throw new ApiError(401, 'Your session has expired. Please sign in again.');
  return { user, digest };
}

async function session(db: D1Database, user: PublicUser) {
  const token = createSessionToken();
  await db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').bind(await hashSessionToken(token), user.id).run();
  return { token, user, expires_at: new Date(Date.now() + SESSION_DAYS * 86400_000).toISOString() };
}

type Action = 'signup' | 'login' | 'session' | 'logout' | 'my-list' | 'watch-history';
// Route modules load this server-only module inside their handlers.
export async function handleD1(action: Action, request: Request, context?: unknown): Promise<Response> {
  try {
    checkOrigin(request);
    const db = databaseFor(request, context);
    if (action === 'signup' || action === 'login') {
      const input = credentials.parse(await body(request));
      if (action === 'signup') {
        const passwordHash = await hashPassword(input.password);
        let user: PublicUser | null;
        try {
          user = await db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?) RETURNING id, email').bind(input.email, passwordHash).first<PublicUser>();
        } catch (error) {
          if (error instanceof Error && /unique constraint failed: users.email/i.test(error.message)) throw new ApiError(409, 'An account with this email already exists.');
          throw error;
        }
        if (!user) throw new Error('Signup did not return a user');
        return json(await session(db, user), 201);
      }
      const user = await db.prepare('SELECT id, email, password_hash FROM users WHERE email = ? COLLATE NOCASE').bind(input.email).first<UserRow>();
      // Unknown users also perform PBKDF2 to reduce timing-based enumeration.
      const digest = user?.password_hash ?? 'pbkdf2-sha256$100000$00000000000000000000000000000000$0000000000000000000000000000000000000000000000000000000000000000';
      const valid = await verifyPassword(input.password, digest);
      if (!user || !valid) throw new ApiError(401, 'Email or password is incorrect.');
      return json(await session(db, { id: user.id, email: user.email }));
    }

    const { user, digest } = await authenticated(db, request);
    if (action === 'session') return json({ user });
    if (action === 'logout') {
      await db.prepare('DELETE FROM sessions WHERE token = ? AND user_id = ?').bind(digest, user.id).run();
      return json({ ok: true });
    }
    if (action === 'watch-history') {
      if (request.method === 'GET') return json(await db.prepare('SELECT tmdb_id, media_type, watched_at FROM watch_history WHERE user_id = ? ORDER BY watched_at DESC, id DESC LIMIT 100').bind(user.id).all());
      const title = savedTitle.parse(await body(request));
      await db.prepare('INSERT INTO watch_history (user_id, tmdb_id, media_type) VALUES (?, ?, ?)').bind(user.id, title.tmdb_id, title.media_type).run();
      return json({ ok: true }, 201);
    }
    if (request.method === 'GET') return json(await db.prepare('SELECT tmdb_id, media_type, created_at FROM my_list WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 500').bind(user.id).all());
    const title = savedTitle.parse(await body(request));
    if (request.method === 'POST') {
      await db.prepare('INSERT INTO my_list (user_id, tmdb_id, media_type) VALUES (?, ?, ?) ON CONFLICT(user_id, tmdb_id, media_type) DO NOTHING').bind(user.id, title.tmdb_id, title.media_type).run();
      return json({ ok: true }, 201);
    }
    await db.prepare('DELETE FROM my_list WHERE user_id = ? AND tmdb_id = ? AND media_type = ?').bind(user.id, title.tmdb_id, title.media_type).run();
    return json({ ok: true });
  } catch (error) {
    if (error instanceof ApiError) return json({ error: error.message }, error.status);
    if (error instanceof z.ZodError) return json({ error: 'Check the email, password, or title details and try again.' }, 400);
    // Never log passwords, session tokens, or database error details.
    return json({ error: 'The database request could not be completed.' }, 500);
  }
}