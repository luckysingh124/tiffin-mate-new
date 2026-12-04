import { randomUUID } from 'node:crypto';
import { unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { HttpError, route } from '@/lib/api';
import { Kitchen } from '@/models';
import { UPLOAD_URL, imageType } from '@/app/vendor/_lib';
const MAX_BYTES = 4 * 1024 * 1024;
const DIR = path.join(process.cwd(), 'public', 'uploads');
// Multipart { file }. Returns { url }. If the vendor already has a kitchen it becomes the cover right away;
// during onboarding the form keeps the url and sends it with the new kitchen.
// ponytail: local disk under public/uploads, fine for one server; move to object storage (e.g. Vercel Blob) for serverless or multiple instances.
export const POST = route(['vendor'], async ({ req, session }) => {
  const file = (await req.formData().catch(() => null))?.get('file');
  if (!(file instanceof File)) throw new HttpError(400, 'Choose a photo to upload');
  if (file.size > MAX_BYTES) throw new HttpError(413, 'Photo must be 4 MB or smaller');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = imageType(bytes);
  if (!ext) throw new HttpError(415, 'Upload a JPEG, PNG or WebP photo');
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(DIR, name), bytes);
  const url = `/api/vendor/upload/${name}`; // served by ./[name]/route.ts
  const kitchen = await Kitchen.findOne({ vendorId: session.user.id });
  if (kitchen) {
    const old = kitchen.coverImage;
    kitchen.coverImage = url;
    await kitchen.save();
    // Clean up the previous upload; stock photos and pasted links are left alone.
    if (old && UPLOAD_URL.test(old)) await unlink(path.join(DIR, path.basename(old))).catch(() => {});
  }
  return { url };
});
