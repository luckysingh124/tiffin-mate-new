import { HttpError, route } from '@/lib/api';
import { toPaise } from '@/lib/money';
import { Plan, Subscription } from '@/models';
import { kitchenOf, oid, planInput } from '@/app/vendor/_lib';
// Filtering by kitchenId as well as _id means another vendor's plan id is simply not found.
async function myPlan(session, id) {
  const kitchen = await kitchenOf(session);
  const plan = await Plan.findOne({ _id: oid(id), kitchenId: kitchen._id });
  if (!plan) throw new HttpError(404, 'Plan not found');
  return { kitchen, plan };
}
// Existing subscriptions keep their own snapshot of the plan, so edits only affect new buyers.
export const PATCH = route(['vendor'], async ({ req, params, session }) => {
  const { kitchen, plan } = await myPlan(session, params.id);
  const { price, ...input } = planInput.partial().parse(await req.json());
  if (kitchen.diet === 'veg' && input.diet === 'nonveg') throw new HttpError(400, 'Your kitchen is pure veg, so plans must be veg');
  plan.set({ ...input, ...(price !== undefined && { pricePerMonth: toPaise(price) }) });
  await plan.save();
  return { ok: true };
});
// Plans that anyone ever subscribed to are kept (deactivated) for their history.
export const DELETE = route(['vendor'], async ({ params, session }) => {
  const { plan } = await myPlan(session, params.id);
  if (await Subscription.exists({ planId: plan._id })) {
    plan.active = false;
    await plan.save();
    return { deactivated: true };
  }
  await plan.deleteOne();
  return { deleted: true };
});
