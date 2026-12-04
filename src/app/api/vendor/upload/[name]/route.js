import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { connectDB } from '@/lib/db';
import { Upload } from '@/models';
const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
// Public: serves uploaded covers from MongoDB (with local public/uploads fallback). The strict name check rules out path traversal.
export async function GET(_req, { params }) {
  const { name } = await params;
  const m = /^[0-9a-f-]{36}\.(jpg|png|webp)$/.exec(name);
  if (!m) return new Response('Not found', { status: 404 });
  await connectDB();
  const doc = await Upload.findOne({ name });
  if (doc?.data) {
    return new Response(doc.data, {
      headers: {
        'Content-Type': doc.contentType || TYPES[m[1]],
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }
  try {
    const body = await readFile(path.join(process.cwd(), 'public', 'uploads', name));
    return new Response(body, {
      headers: { 'Content-Type': TYPES[m[1]], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
