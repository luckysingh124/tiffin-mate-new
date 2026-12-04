import { readFile } from 'node:fs/promises';
import path from 'node:path';
const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
// Public: serves uploaded covers. `next start` only serves files that were in public/ at build time,
// so uploads made at runtime go through here. The strict name check also rules out path traversal.
export async function GET(_req, { params }) {
  const { name } = await params;
  const m = /^[0-9a-f-]{36}\.(jpg|png|webp)$/.exec(name);
  if (!m) return new Response('Not found', { status: 404 });
  try {
    const body = await readFile(path.join(process.cwd(), 'public', 'uploads', name));
    return new Response(body, {
      headers: { 'Content-Type': TYPES[m[1]], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
