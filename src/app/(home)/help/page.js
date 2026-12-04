import { Button, ButtonLink, Field, Input, Textarea } from '@/components/ui/page';
import HeroBand from '@/components/student/HeroBand/page';
import HelpSearch from '@/components/student/HelpSearch/page';
export const metadata = { title: 'Help and support' };
const faqs = [
  {
    q: 'How do I skip a day?',
    a: 'Open your subscription and tap any day from tomorrow onwards in the calendar, or use the 7-day strip on your Today page. Your plan then ends a day later, so you never lose a paid meal. Tap the day again to restore it.',
  },
  {
    q: 'Can I pause when I go home?',
    a: 'Yes. Choose “Pause deliveries” on your subscription and “Resume” when you’re back. The days you were away are added to the end of your cycle.',
  },
  {
    q: 'How does payment work?',
    a: 'You pay once for 30 delivery days, by UPI, at checkout. If you leave before paying, the payment link stays open for 24 hours under Payments. Renewal opens in the last 7 days of a cycle and continues from the day after it ends, with no gap.',
  },
  {
    q: 'Can I get a refund?',
    a: 'Cancelling stops deliveries right away. Refunds for unused days are handled by our team case by case; there is no automatic refund in this demo.',
  },
  {
    q: 'How are kitchens verified?',
    a: 'Every kitchen is reviewed by our team before it appears on TiffinMate. Ratings come only from students who subscribed and paid, and a kitchen shows “New” until it has 3 reviews.',
  },
  {
    q: 'Can I change kitchens?',
    a: 'Your plan runs for its 30 days. When it ends, renew it or subscribe to a different kitchen. There is no lock-in.',
  },
];
export default function Page() {
  return (
    <>
      <HeroBand title="Help and support" subtitle="Answers to what students ask most." className="pb-0 sm:pb-0" />
      <HelpSearch faqs={faqs} />
      <div className="mx-auto max-w-[800px] px-4 pb-12">
        <section aria-labelledby="contact-h" className="mt-12 rounded-3xl border border-line bg-surface p-5 sm:p-6">
          <h2 id="contact-h" className="text-xl font-extrabold tracking-tight">
            Write to us
          </h2>
          <p className="mt-1 rounded-lg bg-subtle px-3 py-2 text-sm text-muted">
            Email support is not set up in this demo, so this form can’t send yet.
          </p>
          <form className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Your name">
              <Input name="name" autoComplete="name" />
            </Field>
            <Field label="Email">
              <Input name="email" type="email" autoComplete="email" />
            </Field>
            <Field label="How can we help?" className="sm:col-span-2">
              <Textarea name="message" />
            </Field>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button disabled title="Email support is not set up in this demo">
                Send message
              </Button>
              <ButtonLink href="/kitchens" variant="secondary">
                Browse kitchens
              </ButtonLink>
            </div>
          </form>
        </section>
      </div>
    </>
  );
}
