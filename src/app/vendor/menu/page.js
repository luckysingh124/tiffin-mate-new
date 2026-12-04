import { Tabs } from '@/components/ui/page';
import { todayISO } from '@/lib/subscription';
import { DAYS, Plan, Subscription } from '@/models';
import { requireMyKitchen } from '../_lib';
import { VendorHero } from '../_ui/page';
import MenuGrid from './_MenuGrid/page';
import PlansTable from './_PlansTable/page';
export default async function MenuAndPlans({ searchParams }) {
  const { kitchen } = await requireMyKitchen();
  const tab = (await searchParams).tab === 'plans' ? 'plans' : 'menu';
  const [plans, counts] = await Promise.all([
    Plan.find({ kitchenId: kitchen._id }).sort({ active: -1, createdAt: 1 }).lean(),
    Subscription.aggregate([
      { $match: { kitchenId: kitchen._id, status: { $in: ['active', 'paused'] } } },
      { $group: { _id: '$planId', n: { $sum: 1 } } },
    ]),
  ]);
  const subs = new Map(counts.map((c) => [String(c._id), c.n]));
  const saved = kitchen.weeklyMenu ?? [];
  const todayIdx = (new Date(`${todayISO()}T00:00:00Z`).getUTCDay() + 6) % 7; // Monday-first, India time
  return (
    <>
      <VendorHero title="Menu & plans" subtitle="What you cook each day, and the monthly plans students buy." kitchen={kitchen} />
      <Tabs
        label="Menu and plans"
        value={tab}
        className="mb-6"
        items={[
          { value: 'menu', label: 'Weekly menu', href: '/vendor/menu' },
          { value: 'plans', label: 'Plans', href: '/vendor/menu?tab=plans', count: plans.length },
        ]}
      />
      {tab === 'menu' ? (
        <MenuGrid
          today={DAYS[todayIdx]}
          initial={DAYS.map((day) => {
            const d = saved.find((m) => m.day === day);
            return { day, lunch: d?.lunch ?? '', dinner: d?.dinner ?? '' };
          })}
        />
      ) : (
        <PlansTable
          kitchenDiet={kitchen.diet}
          plans={plans.map((p) => ({
            id: String(p._id),
            name: p.name,
            description: p.description ?? '',
            meals: p.meals,
            diet: p.diet,
            price: p.pricePerMonth / 100,
            active: p.active,
            subscribers: subs.get(String(p._id)) ?? 0,
          }))}
        />
      )}
    </>
  );
}
