import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PayButton from '@/components/PayButton/page';
import { Status } from '@/components/ui/page';
import { rupees } from '@/lib/money';
import { daysLeft } from '@/lib/subscription';
import { fmtDate } from '@/app/student/data';
import { Cover } from '../Cover/page';
import { Pill } from '../Band/page';
import SubAction from '../SubAction/page';
/** A subscription as a landing-style rounded-32 card: cover photo, kitchen, plan, days left and its next action. */
export default function SubCard({ sub, today }) {
  const k = sub.kitchen;
  const href = `/student/subscriptions/${sub.id}`;
  const price = rupees(sub.plan?.pricePerMonth ?? 0);
  const live = sub.status === 'active' || sub.status === 'paused';
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[32px] border border-line bg-surface">
      <div className="relative aspect-[16/9] bg-subtle">
        <Cover
          src={k?.coverImage}
          name={k?.name ?? 'Kitchen'}
          sizes="(min-width:1024px) 360px, 100vw"
          className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-[1.03]"
        />
        <span className="absolute top-4 left-4 rounded-full bg-surface/95 px-2.5 py-1 text-ink">
          <Status status={sub.status} label={sub.status === 'pending_payment' ? 'Awaiting payment' : undefined} />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg leading-tight font-extrabold tracking-tight">
          {/* The whole card is the link; the action buttons sit above it. */}
          <Link href={href} className="after:absolute after:inset-0 hover:underline">
            {k?.name ?? 'Kitchen'}
          </Link>
        </h3>
        <p className="mt-0.5 text-md font-semibold text-muted">
          {sub.plan?.name} · <span className="num">{price}</span>/month
        </p>
        <div className="mt-3">
          {sub.status === 'pending_payment' ? (
            <Pill soft>Starts {fmtDate(sub.startDate)} once paid</Pill>
          ) : live ? (
            <Pill className="num">
              {daysLeft(sub, today)} days left · ends {fmtDate(sub.endDate)}
            </Pill>
          ) : (
            <Pill soft className="num">
              {fmtDate(sub.startDate)} – {fmtDate(sub.endDate)}
            </Pill>
          )}
        </div>
        <div className="relative z-10 mt-5 flex flex-wrap items-center gap-2 pt-1">
          {sub.status === 'pending_payment' && <PayButton subscriptionId={sub.id} purpose="new" label={`Pay ${price}`} />}
          {sub.status === 'paused' && (
            <SubAction id={sub.id} body={{ action: 'resume' }} variant="go" label="Resume deliveries" done="Deliveries are back on" />
          )}
          <span className="ml-auto grid size-9 place-items-center rounded-full bg-brand-600 text-white" aria-hidden="true">
            <ArrowRight className="size-5" strokeWidth={2.25} />
          </span>
        </div>
      </div>
    </article>
  );
}
