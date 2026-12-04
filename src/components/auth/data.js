import 'server-only';
import { connectDB } from '@/lib/db';
import { todayISO } from '@/lib/subscription';
import { DAYS, Kitchen, Subscription } from '@/models';
// "Rajma chawal / Chicken curry, rice" -> ["Rajma chawal", "Chicken curry", "rice"]
const split = (s) =>
  (s ?? '')
    .split(/[,/]/)
    .map((d) => d.trim())
    .filter(Boolean);
/** Real numbers and today's real dishes for the login/signup art panel. Rotates per request. */
export async function getAuthArt() {
  try {
    await connectDB();
    const day = DAYS[(new Date(`${todayISO()}T00:00:00Z`).getUTCDay() + 6) % 7];
    const [picked] = await Kitchen.aggregate([
      {
        $match: {
          status: 'approved',
          weeklyMenu: { $elemMatch: { day, $or: [{ lunch: { $nin: [null, ''] } }, { dinner: { $nin: [null, ''] } }] } },
        },
      },
      { $sample: { size: 1 } },
      { $project: { name: 1, weeklyMenu: 1 } },
    ]);
    const [kitchens, students] = await Promise.all([
      Kitchen.countDocuments({ status: 'approved' }),
      Subscription.distinct('studentId', { status: { $in: ['active', 'paused'] } }).then((ids) => ids.length),
    ]);
    const menu = picked?.weeklyMenu.find((m) => m.day === day);
    return {
      kitchen: picked?.name ?? null,
      lunch: menu?.lunch || null,
      dinner: menu?.dinner || null,
      dishes: [...split(menu?.lunch), ...split(menu?.dinner)].slice(0, 3),
      kitchens,
      students,
    };
  } catch {
    // The art is decoration; never block sign-in on it.
    return { kitchen: null, lunch: null, dinner: null, dishes: [], kitchens: 0, students: 0 };
  }
}
