import 'server-only';
import mongoose from 'mongoose';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { HttpError } from '@/lib/api';
import { connectDB } from '@/lib/db';
import { requireRole } from '@/lib/session';
import { DAYS, Kitchen } from '@/models';
/* ---------- Pages ---------- */
/** The signed-in vendor's kitchen, or null before onboarding. */
export async function myKitchen() {
  const session = await requireRole('vendor');
  await connectDB();
  const kitchen = await Kitchen.findOne({ vendorId: session.user.id }).lean();
  return { session, kitchen };
}
/** For pages that only make sense after onboarding: sends the vendor back to /vendor to set up. */
export async function requireMyKitchen() {
  const { session, kitchen } = await myKitchen();
  if (!kitchen) redirect('/vendor');
  return { session, kitchen };
}
/* ---------- Route handlers ---------- */
/** Every vendor handler goes through this, so a vendor can only ever reach their own kitchen. */
export async function kitchenOf(session) {
  const kitchen = await Kitchen.findOne({ vendorId: session.user.id });
  if (!kitchen) throw new HttpError(404, 'Set up your kitchen first');
  return kitchen;
}
/** Path ids → ObjectId; a malformed id is just "not found", never a 500. */
export function oid(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Not found');
  return new mongoose.Types.ObjectId(id);
}
export const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'kitchen';
/* ---------- Schemas ---------- */
/** Sniff the real type from the first bytes; the file name and the browser's MIME type are both client-controlled. */
export function imageType(b) {
  const ascii = (from, to) => String.fromCharCode(...b.subarray(from, to));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((x, i) => b[i] === x)) return 'png';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'webp';
  return null;
}
/** Files saved by /api/vendor/upload. */
export const UPLOAD_URL = /^\/api\/vendor\/upload\/[0-9a-f-]{36}\.(jpg|png|webp)$/;
const text = (max) => z.string().trim().max(max);
// vendorId, slug, status and ratings are deliberately absent: zod strips them, so a vendor can't approve themselves.
export const kitchenInput = z.object({
  name: text(60).min(3, 'Kitchen name needs at least 3 characters'),
  tagline: text(90).default(''),
  description: text(1000).min(20, 'Tell students a little more (at least 20 characters)'),
  cuisines: z.array(text(30).min(1)).min(1, 'Add at least one cuisine').max(8, 'Up to 8 cuisines'),
  diet: z.enum(['veg', 'nonveg', 'both']),
  area: text(60).min(2, 'Add your area or neighbourhood'),
  address: text(200).min(8, 'Add the full pickup address'),
  phone: z
    .string()
    .transform((s) => s.replace(/[\s-]/g, '').replace(/^\+91/, ''))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number')),
  upiId: z
    .string()
    .trim()
    .regex(/^[\w.-]{2,}@[a-zA-Z]{2,}$/, 'Enter a UPI ID like name@okbank'),
  coverImage: z.union([z.string().regex(UPLOAD_URL), z.url({ protocol: /^https$/ })], {
    error: 'Upload a photo or paste an https:// link',
  }),
  deliverySlots: z.object({ lunch: text(30).min(3, 'Add a lunch slot'), dinner: text(30).min(3, 'Add a dinner slot') }),
  // Where riders start; powers the live delivery map.
  location: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).nullish(),
});
export const menuInput = z
  .array(z.object({ day: z.enum(DAYS), lunch: text(160).default(''), dinner: text(160).default('') }))
  .length(7)
  .refine((days) => new Set(days.map((d) => d.day)).size === 7, 'Each day must appear once');
export const planInput = z.object({
  name: text(60).min(2, 'Give the plan a name'),
  description: text(300).optional(), // optional, not default: PATCH uses .partial() and zod v4 would fill defaults in
  meals: z
    .array(z.enum(['lunch', 'dinner']))
    .min(1, 'Pick at least one meal')
    .transform((m) => ['lunch', 'dinner'].filter((x) => m.includes(x))),
  diet: z.enum(['veg', 'nonveg']),
  price: z.number().min(1, 'Price must be at least ₹1').max(50_000, 'That price looks too high'), // rupees; stored as paise
  active: z.boolean().optional(),
});
// A delivery only moves forward; missed can be set any time before it is delivered.
export const allowedFrom = {
  out_for_delivery: ['preparing'],
  delivered: ['preparing', 'out_for_delivery'],
  missed: ['preparing', 'out_for_delivery'],
};
