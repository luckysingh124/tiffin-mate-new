import { HttpError, route } from '@/lib/api';
import { Kitchen } from '@/models';
import { kitchenInput, kitchenOf, slugify } from '@/app/vendor/_lib';
// Onboarding: one kitchen per vendor, starts pending until an admin approves it.
export const POST = route(['vendor'], async ({ req, session }) => {
  const input = kitchenInput.parse(await req.json());
  if (await Kitchen.exists({ vendorId: session.user.id })) throw new HttpError(409, 'You already have a kitchen');
  const base = slugify(input.name);
  for (let n = 1; n < 50; n++) {
    try {
      const kitchen = await Kitchen.create({
        ...input,
        vendorId: session.user.id,
        slug: n === 1 ? base : `${base}-${n}`,
        status: 'pending',
      });
      return { id: String(kitchen._id), slug: kitchen.slug };
    } catch (err) {
      // The unique slug index is the source of truth, so two vendors racing for one name both end up with a slug.
      if (err.code !== 11000) throw err;
    }
  }
  throw new HttpError(409, 'Pick a more distinctive kitchen name');
});
// Profile edits keep the slug stable so shared links don't break.
export const PATCH = route(['vendor'], async ({ req, session }) => {
  const kitchen = await kitchenOf(session);
  kitchen.set(kitchenInput.parse(await req.json()));
  await kitchen.save();
  return { ok: true };
});
