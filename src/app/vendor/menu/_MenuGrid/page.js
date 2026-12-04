'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { ChevronDown, Copy } from 'lucide-react';
import { Button, Menu, MenuItem, MenuLabel, SectionCard, buttonClass, cx } from '@/components/ui/page';
import { http, errorMessage } from '@/lib/http';
// Bordered on phones; on wider screens the grid reads as a table and borders appear on hover/focus.
const cell =
  'h-control-sm w-full rounded-md border border-line bg-transparent px-2 text-base text-ink placeholder:text-faint sm:border-transparent sm:hover:border-line-strong focus:border-ink sm:focus:border-ink focus:bg-surface focus:outline-none';
/** The whole week in one 7×2 grid. "Veg / Non-veg" in a cell offers two options. */
export default function MenuGrid({ initial, today }) {
  const router = useRouter();
  const [days, setDays] = useState(initial);
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(days) !== JSON.stringify(initial);
  const filled = days.filter((d) => d.lunch.trim() || d.dinner.trim()).length;
  const edit = (i, meal, value) => setDays((ds) => ds.map((d, j) => (j === i ? { ...d, [meal]: value } : d)));
  const copyToAll = (i) => setDays((ds) => ds.map((d) => ({ ...d, lunch: ds[i].lunch, dinner: ds[i].dinner })));
  async function save() {
    setBusy(true);
    try {
      await http.put('/vendor/menu', days);
      toast.success('Menu saved');
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <SectionCard
      title="This week’s menu"
      description={`${filled}/7 days filled · Write “Rajma chawal / Chicken curry” to offer a veg and a non-veg option.`}
      action={
        <Menu
          label="Copy a day to the whole week"
          triggerClassName={buttonClass({ variant: 'secondary', size: 'sm' })}
          trigger={
            <>
              <Copy /> Copy a day to all <ChevronDown className="text-muted" />
            </>
          }
        >
          <MenuLabel>Copy this day’s menu to every day</MenuLabel>
          {days.map((d, i) => (
            <MenuItem key={d.day} onClick={() => copyToAll(i)} hint={d.lunch || d.dinner ? undefined : 'empty'}>
              {d.day}
            </MenuItem>
          ))}
        </Menu>
      }
    >
      <div className="-mx-5 -mb-5 overflow-hidden rounded-b-[24px] border-t border-line sm:-mx-6 sm:-mb-6">
        <div className="grid grid-cols-2 gap-x-2 border-b border-line px-5 text-xs text-muted sm:grid-cols-[104px_1fr_1fr] sm:px-6">
          <span className="hidden h-9 items-center sm:flex">Day</span>
          <span className="flex h-9 items-center px-2">Lunch</span>
          <span className="flex h-9 items-center px-2">Dinner</span>
        </div>
        <ul className="divide-y divide-line">
          {days.map((d, i) => (
            <li
              key={d.day}
              className={cx(
                'grid grid-cols-2 gap-x-2 gap-y-1 border-l-4 px-5 py-2.5 sm:grid-cols-[104px_1fr_1fr] sm:items-center sm:px-6 sm:py-1.5',
                d.day === today ? 'border-go bg-go-wash' : 'border-transparent',
              )}
            >
              <span className="col-span-2 flex items-center gap-2 text-base font-semibold sm:col-span-1 sm:flex-col sm:items-start sm:gap-0.5">
                {d.day}
                {d.day === today && <span className="rounded-full bg-go px-2 py-0.5 text-[11px] font-bold text-white">Today</span>}
              </span>
              <input
                aria-label={`${d.day} lunch`}
                placeholder="Lunch"
                value={d.lunch}
                onChange={(e) => edit(i, 'lunch', e.target.value)}
                maxLength={160}
                className={cell}
              />
              <input
                aria-label={`${d.day} dinner`}
                placeholder="Dinner"
                value={d.dinner}
                onChange={(e) => edit(i, 'dinner', e.target.value)}
                maxLength={160}
                className={cell}
              />
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-3 sm:px-6">
          {dirty && <span className="mr-auto text-sm text-muted">Unsaved changes</span>}
          <Button variant="quiet" size="sm" onClick={() => setDays(initial)} blocked={dirty ? undefined : 'No changes yet'}>
            Reset
          </Button>
          <Button variant="go" size="md" onClick={save} loading={busy} blocked={dirty ? undefined : 'No changes yet'}>
            Save menu
          </Button>
        </div>
      </div>
    </SectionCard>
  );
}
