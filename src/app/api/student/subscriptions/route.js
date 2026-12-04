import { z } from 'zod';
import { HttpError, route } from '@/lib/api';
import { addDays, cycleEnd, todayISO } from '@/lib/subscription';
import { Kitchen, Plan, Subscription } from '@/models';
const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
const body = z.object({
  planId: objectId,
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a start date'),
  address: z.string().trim().min(5, 'Enter your full delivery address').max(300),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number'),
  notes: z.string().trim().max(500).optional(),
});
export const GET = route(['student'], async ({ session }) => ({
  subscriptions: await Subscription.find({ studentId: session.user.id }).sort({ createdAt: -1 }).lean(),
}));
/** Creates a pending_payment subscription; PayButton then takes the student to the gateway. */
export const POST = route(['student'], async ({ req, session }) => {
  const input = body.parse(await req.json());
  const today = todayISO();
  if (input.startDate <= today) throw new HttpError(400, 'Start date must be tomorrow or later');
  if (input.startDate > addDays(today, 60)) throw new HttpError(400, 'Start date must be within the next 60 days');
  const plan = await Plan.findById(input.planId).lean();
  if (!plan || !plan.active) throw new HttpError(400, 'This plan is no longer available');
  const kitchen = await Kitchen.findOne({ _id: plan.kitchenId, status: 'approved' }).select('_id').lean();
  if (!kitchen) throw new HttpError(400, 'This kitchen is not taking subscriptions right now');
  const running = await Subscription.exists({
    studentId: session.user.id,
    kitchenId: plan.kitchenId,
    status: { $in: ['active', 'paused'] },
    endDate: { $gte: input.startDate },
  });
  if (running)
    throw new HttpError(409, 'You already have a running subscription with this kitchen. Renew it from My subscriptions instead.');
  const sub = await Subscription.create({
    studentId: session.user.id,
    kitchenId: plan.kitchenId,
    planId: plan._id,
    plan: { name: plan.name, meals: plan.meals, diet: plan.diet, pricePerMonth: plan.pricePerMonth },
    status: 'pending_payment',
    startDate: input.startDate,
    endDate: cycleEnd(input.startDate),
    skips: [],
    address: input.address,
    phone: input.phone,
    notes: input.notes || undefined,
  });
  return { id: String(sub._id) };
});
