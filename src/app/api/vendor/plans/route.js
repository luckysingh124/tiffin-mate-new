import { HttpError, route } from '@/lib/api';
import { toPaise } from '@/lib/money';
import { Plan } from '@/models';
import { kitchenOf, planInput } from '@/app/vendor/_lib';
export const POST = route(['vendor'], async ({ req, session }) => {
  const kitchen = await kitchenOf(session);
  const { price, ...input } = planInput.parse(await req.json());
  if (kitchen.diet === 'veg' && input.diet === 'nonveg') throw new HttpError(400, 'Your kitchen is pure veg, so plans must be veg');
  const plan = await Plan.create({ ...input, pricePerMonth: toPaise(price), kitchenId: kitchen._id });
  return { id: String(plan._id) };
});
