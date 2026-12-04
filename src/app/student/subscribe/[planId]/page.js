import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Ban } from 'lucide-react';
import { ButtonLink, EmptyState, PageHero } from '@/components/ui/page';
import CheckoutForm from '@/components/student/CheckoutForm/page';
import { connectDB } from '@/lib/db';
import { requireRole } from '@/lib/session';
import { addDays, todayISO } from '@/lib/subscription';
import { Plan, Subscription } from '@/models';
import { kitchenWithPlans } from '@/app/(site)/kitchens/queries';
export const metadata = { title: 'Checkout' };
export default async function Page({ params }) {
  const { user } = await requireRole('student');
  const { planId } = await params;
  if (!/^[a-f\d]{24}$/i.test(planId)) notFound();
  await connectDB();
  const plan = await Plan.findById(planId).select('kitchenId').lean();
  const data = plan && (await kitchenWithPlans({ _id: String(plan.kitchenId) }));
  const p = data?.plans.find((x) => x._id === planId);
  if (!data || !p)
    return (
      <EmptyState
        icon={Ban}
        title="This plan isn’t available"
        description="The kitchen may have paused it. Pick another plan."
        action={
          <ButtonLink href="/kitchens" variant="go">
            Browse kitchens
          </ButtonLink>
        }
      />
    );
  const k = data.kitchen;
  const today = todayISO();
  // Addresses the student used before, newest first, as "Deliver here" cards.
  const saved = (await Subscription.find({ studentId: user.id }).sort({ createdAt: -1 }).select('address').limit(20).lean()).map(
    (s) => s.address,
  );
  return (
    <div className="space-y-6">
      <PageHero
        compact
        eyebrow={
          <Link href={`/kitchens/${k.slug}`} className="hover:underline">
            ← {k.name}
          </Link>
        }
        title="Almost there"
        subtitle={`${p.name} from ${k.name}. Pick an address and a start date, then pay once by UPI.`}
      />
      <CheckoutForm
        planId={p._id}
        minDate={addDays(today, 1)}
        maxDate={addDays(today, 60)}
        user={{ name: user.name, email: user.email, phone: user.phone ?? '' }}
        savedAddresses={[...new Set(saved)].slice(0, 4)}
        kitchen={{ name: k.name, area: k.area, coverImage: k.coverImage, cuisine: k.cuisines[0] }}
        plan={{ name: p.name, diet: p.diet ?? 'veg', meals: p.meals, pricePerMonth: p.pricePerMonth }}
      />
    </div>
  );
}
