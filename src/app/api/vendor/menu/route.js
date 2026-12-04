import { route } from '@/lib/api';
import { DAYS } from '@/models';
import { kitchenOf, menuInput } from '@/app/vendor/_lib';
export const PUT = route(['vendor'], async ({ req, session }) => {
  const days = menuInput.parse(await req.json());
  const kitchen = await kitchenOf(session);
  kitchen.set(
    'weeklyMenu',
    DAYS.map((day) => days.find((d) => d.day === day)),
  );
  await kitchen.save();
  return { ok: true };
});
