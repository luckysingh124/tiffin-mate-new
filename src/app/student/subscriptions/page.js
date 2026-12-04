import { Plus, UtensilsCrossed } from 'lucide-react';
import { ButtonLink, EmptyState, PageHero } from '@/components/ui/page';
import SubCard from '@/components/student/SubCard/page';
import { requireRole } from '@/lib/session';
import { todayISO } from '@/lib/subscription';
import { mySubscriptions } from '../data';
export const metadata = { title: 'My subscriptions' };
export default async function Page() {
  const { user } = await requireRole('student');
  const subs = await mySubscriptions(user.id);
  const today = todayISO();
  const current = subs.filter((s) => ['active', 'paused', 'pending_payment'].includes(s.status));
  const past = subs.filter((s) => !current.includes(s));
  const grid = (items) => (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((s) => (
        <SubCard key={s.id} sub={s} today={today} />
      ))}
    </div>
  );
  return (
    <>
      <PageHero
        compact
        className="mb-8"
        title="Your subscriptions"
        subtitle="Skip days, pause when you go home, renew in the last week. Every skipped day extends your month."
        actions={
          <ButtonLink href="/kitchens" variant="light" icon={Plus}>
            New tiffin
          </ButtonLink>
        }
      />
      {subs.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No subscriptions yet"
          description="Find a kitchen near your college and subscribe for a month."
          action={
            <ButtonLink href="/kitchens" variant="go">
              Explore kitchens
            </ButtonLink>
          }
        />
      ) : (
        <div className="space-y-10">
          <section aria-labelledby="cur-h">
            <h2 id="cur-h" className="mb-4 text-xl font-extrabold tracking-tight">
              Current
            </h2>
            {current.length ? grid(current) : <p className="text-md text-muted">Nothing running right now.</p>}
          </section>
          {past.length > 0 && (
            <section aria-labelledby="past-h">
              <h2 id="past-h" className="mb-4 text-xl font-extrabold tracking-tight">
                Past
              </h2>
              {grid(past)}
            </section>
          )}
        </div>
      )}
    </>
  );
}
