import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { HttpError, route } from '@/lib/api';
import { Kitchen, Upload } from '@/models';
import { UPLOAD_URL, imageType } from '@/app/vendor/_lib';
const MAX_BYTES = 4 * 1024 * 1024;
const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
// Multipart { file }. Returns { url }. If the vendor already has a kitchen it becomes the cover right away;
// during onboarding the form keeps the url and sends it with the new kitchen.
export const POST = route(['vendor'], async ({ req, session }) => {
  const file = (await req.formData().catch(() => null))?.get('file');
  if (!(file instanceof File)) throw new HttpError(400, 'Choose a photo to upload');
  if (file.size > MAX_BYTES) throw new HttpError(413, 'Photo must be 4 MB or smaller');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = imageType(bytes);
  if (!ext) throw new HttpError(415, 'Upload a JPEG, PNG or WebP photo');
  const name = `${randomUUID()}.${ext}`;
  await Upload.create({ name, contentType: TYPES[ext], data: Buffer.from(bytes) });
  const url = `/api/vendor/upload/${name}`; // served by ./[name]/route.js
  const kitchen = await Kitchen.findOne({ vendorId: session.user.id });
  if (kitchen) {
    const old = kitchen.coverImage;
    kitchen.coverImage = url;
    await kitchen.save();
    // Clean up the previous upload; stock photos and pasted links are left alone.
    if (old && UPLOAD_URL.test(old)) await Upload.deleteOne({ name: path.basename(old) }).catch(() => {});
  }
  return { url };
});
