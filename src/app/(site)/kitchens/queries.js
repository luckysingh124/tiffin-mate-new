import 'server-only';
import { connectDB } from '@/lib/db';
import { plain } from '@/lib/api';
import { toPaise } from '@/lib/money';
import { DAYS, Kitchen, Plan } from '@/models';
/** Under this many reviews a kitchen shows "New" instead of a rating. */
export const MIN_REVIEWS = 3;
// Whole rupees per delivered meal (a 30-day plan of 1 or 2 meals a day), in paise.
const perMealPaise = (p) => Math.round(p.pricePerMonth / (30 * p.meals.length) / 100) * 100;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const one = (v) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
/** Reads browse filters out of a page's searchParams, ignoring anything malformed. */
export function parseFilters(sp) {
  return {
    q: one(sp.q),
    area: one(sp.area),
    cuisine: one(sp.cuisine),
    diet: one(sp.diet),
    meals: one(sp.meals),
    minPrice: one(sp.minPrice),
    maxPrice: one(sp.maxPrice),
    minRating: one(sp.minRating),
    sort: one(sp.sort),
  };
}
/** Approved kitchens matching the filters, each with its cheapest matching active plan. */
export async function browseKitchens(f = {}, limit) {
  await connectDB();
  const query = { status: 'approved' };
  if (f.q) {
    const re = new RegExp(escapeRegex(f.q), 'i');
    query.$or = [{ name: re }, { area: re }, { cuisines: re }, { tagline: re }];
  }
  if (f.area) query.area = f.area;
  // A cuisine tile matches the kitchen's cuisines or any dish on its weekly menu ("Biryani", "Paratha").
  if (f.cuisine) {
    const re = new RegExp(escapeRegex(f.cuisine), 'i');
    query.$and = [{ $or: [{ cuisines: re }, { 'weeklyMenu.lunch': re }, { 'weeklyMenu.dinner': re }] }];
  }
  if (f.diet === 'veg') query.diet = 'veg';
  if (f.diet === 'nonveg') query.diet = { $in: ['nonveg', 'both'] };
  const minRating = Number(f.minRating);
  if (minRating > 0) query.ratingAvg = { $gte: minRating };
  const kitchens = await Kitchen.find(query).select('-weeklyMenu -upiId -phone -address -vendorId').lean();
  const plans = await Plan.find({ kitchenId: { $in: kitchens.map((k) => k._id) }, active: true }).lean();
  const maxPrice = Number(f.maxPrice) > 0 ? toPaise(Number(f.maxPrice)) : Infinity;
  const minPrice = Number(f.minPrice) > 0 ? toPaise(Number(f.minPrice)) : 0;
  const planOk = (p) =>
    p.pricePerMonth <= maxPrice &&
    p.pricePerMonth >= minPrice &&
    // "Lunch only" means a plan that is just lunch; "both" a plan with both meals.
    (f.meals === 'both'
      ? p.meals.length === 2
      : f.meals === 'lunch' || f.meals === 'dinner'
        ? p.meals.length === 1 && p.meals[0] === f.meals
        : true) &&
    (f.diet === 'veg' ? p.diet === 'veg' : f.diet === 'nonveg' ? p.diet === 'nonveg' : true);
  const filtering = maxPrice !== Infinity || minPrice > 0 || !!f.meals || !!f.diet;
  // ponytail: plan filters run in memory; move to a $lookup aggregation if listings reach the thousands.
  let rows = kitchens.flatMap((k) => {
    const own = plans.filter((p) => String(p.kitchenId) === String(k._id));
    const matching = own.filter(planOk);
    if (filtering && !matching.length) return [];
    const shown = matching.length ? matching : own;
    const prices = shown.map((p) => p.pricePerMonth);
    return [
      plain({
        ...k,
        _id: String(k._id),
        fromPrice: prices.length ? Math.min(...prices) : null,
        perMeal: shown.length ? Math.min(...shown.map((p) => perMealPaise(p))) : null,
        meals: [...new Set(own.flatMap((p) => p.meals))],
        isNew: k.ratingCount < MIN_REVIEWS,
      }),
    ];
  });
  // Relevance: rating shrunk toward 4.0 by 3 virtual reviews, so one 5-star review doesn't top the list.
  const score = (k) => (k.ratingAvg * k.ratingCount + 4 * MIN_REVIEWS) / (k.ratingCount + MIN_REVIEWS);
  if (f.sort === 'price') rows.sort((a, b) => (a.fromPrice ?? Infinity) - (b.fromPrice ?? Infinity));
  else if (f.sort === 'newest') rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  else if (f.sort === 'rating')
    rows.sort((a, b) => Number(a.isNew) - Number(b.isNew) || b.ratingAvg - a.ratingAvg || b.ratingCount - a.ratingCount);
  else rows.sort((a, b) => score(b) - score(a));
  if (limit) rows = rows.slice(0, limit);
  return rows;
}
/** Areas with at least one approved kitchen, busiest first. */
export async function popularAreas() {
  await connectDB();
  const rows = await Kitchen.aggregate([
    { $match: { status: 'approved' } },
    { $group: { _id: '$area', n: { $sum: 1 } } },
    { $sort: { n: -1, _id: 1 } },
  ]);
  return rows.map((r) => ({ area: r._id, count: r.n }));
}
/** Public kitchen + its active plans, cheapest first. Only approved kitchens. */
export async function kitchenWithPlans(filter) {
  await connectDB();
  const kitchen = await Kitchen.findOne({ ...filter, status: 'approved' })
    .select('-upiId -vendorId')
    .lean();
  if (!kitchen) return null;
  const plans = await Plan.find({ kitchenId: kitchen._id, active: true }).sort({ pricePerMonth: 1 }).lean();
  return { kitchen: plain(kitchen), plans: plain(plans) };
}
/** 'YYYY-MM-DD' → 'Monday'…'Sunday', the keys of weeklyMenu. */
export const weekdayOf = (iso) => DAYS[(new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7];
export { mealsLabel } from '@/components/student/Cover/page';
/** Cheapest price per meal across all live plans, for the "from ₹63 a meal" hero card. */
export async function cheapestPerMeal() {
  await connectDB();
  const live = await Kitchen.find({ status: 'approved' }).distinct('_id');
  const plans = await Plan.find({ kitchenId: { $in: live }, active: true })
    .select('pricePerMonth meals')
    .lean();
  return plans.length ? Math.min(...plans.map((p) => perMealPaise(p))) : null;
}
