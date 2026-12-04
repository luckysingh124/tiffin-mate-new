'use client';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { Accordion } from '@/components/ui/page';
/** White search box in the green band, filtering the FAQ list below it. */
export default function HelpSearch({ faqs }) {
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const shown = faqs.filter((f) => !needle || `${f.q} ${f.a}`.toLowerCase().includes(needle));
  return (
    <>
      <div className="bg-brand-600 px-4 pb-10 sm:pb-14 dark:bg-[#06301c]">
        <label className="mx-auto flex h-14 max-w-[780px] items-center gap-3 rounded-2xl bg-white px-4 text-[#0c0a09] shadow-sm focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white">
          <Search aria-hidden="true" className="size-5 shrink-0 text-brand-600" />
          <span className="sr-only">Search help</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="search"
            placeholder="Search: skip, pause, refund, payment…"
            className="h-full min-w-0 flex-1 bg-transparent text-md placeholder:text-[#78716c] focus:outline-none"
          />
        </label>
      </div>
      <div className="mx-auto -mt-6 max-w-[800px] px-4">
        <div className="rounded-3xl border border-line bg-surface px-5 shadow-sm">
          {shown.map((f, i) => (
            <Accordion key={`${f.q}${needle}`} title={f.q} defaultOpen={!!needle || i === 0} className="last:border-b-0">
              <p className="text-md text-muted">{f.a}</p>
            </Accordion>
          ))}
          {!shown.length && <p className="py-6 text-md text-muted">Nothing matches “{q}”. Try another word, or write to us below.</p>}
        </div>
      </div>
    </>
  );
}
