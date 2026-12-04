'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  Bike,
  Check,
  ChevronLeft,
  ChevronRight,
  Link2,
  MapPinned,
  MoreHorizontal,
  NotebookPen,
  Phone,
  Printer,
  UserRound,
  X,
} from 'lucide-react';
import {
  Avatar,
  Button,
  EmptyState,
  IconButton,
  Menu,
  MenuItem,
  MenuSeparator,
  Sheet,
  Tooltip,
  VegMark,
  buttonClass,
  cx,
} from '@/components/ui/page';
import { LiveTrackingMap } from '@/components/tracking/LiveTrackingMap/page';
import LiveRunCard from '../_LiveRunCard/page';
import RiderDialog from '../_RiderDialog/page';
import { http, errorMessage } from '@/lib/http';
import { addDays } from '@/lib/subscription';
const MEALS = [
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
];
// Landing-style rounded pills: outline = next step, solid = finish, done/missed = read-only state.
const pill = (kind) =>
  cx(
    'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-bold whitespace-nowrap disabled:opacity-50',
    kind === 'outline' && 'border-2 border-go text-go hover:bg-go-wash',
    kind === 'solid' && 'bg-go text-white hover:bg-go-hover',
    kind === 'done' && 'bg-go-wash text-go',
    kind === 'missed' && 'bg-danger/10 text-danger',
  );
const open = (r) => r.status === 'preparing' || r.status === 'out_for_delivery';
export default function TodayRun(p) {
  const router = useRouter();
  const [busy, setBusy] = useState(null);
  const [assigning, setAssigning] = useState(null);
  const [tracking, setTracking] = useState(null);
  const [live, setLive] = useState(null);
  const anyOut = p.rows.some((r) => r.status === 'out_for_delivery');
  // While boxes are on the road, refresh rider positions and ETAs every 5 seconds.
  useEffect(() => {
    if (!anyOut) return setLive(null);
    let stop = false;
    const load = () =>
      http
        .get('/vendor/deliveries/live', { params: { date: p.date } })
        .then((r) => !stop && setLive(r.data))
        .catch(() => {});
    load();
    const t = setInterval(load, 5000);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, [anyOut, p.date]);
  const etaOf = (id) => live?.riders.find((r) => r.id === id)?.pos?.etaMinutes;
  const copyLink = async (r) => {
    if (!r.trackToken) return;
    await navigator.clipboard.writeText(`${window.location.origin}/rider/${r.trackToken}`);
    toast.success(`Rider link for ${r.name} copied. Send it to ${r.rider?.name ?? 'the rider'} on WhatsApp.`);
  };
  async function call(key, fn) {
    setBusy(key);
    try {
      await fn();
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }
  const generate = () =>
    call('generate', async () => {
      const { data } = await http.post('/vendor/deliveries', { date: p.date });
      toast.success(data.created ? `Added ${data.created} meal${data.created === 1 ? '' : 's'} to the run` : 'The run is up to date');
    });
  const setStatus = (key, ids, status) => call(key, () => http.patch('/vendor/deliveries', { ids, status }));
  const go = (date) => router.push(date === p.today ? '/vendor' : `/vendor?date=${date}`, { scroll: false });
  const delivered = p.rows.filter((r) => r.status === 'delivered').length;
  const missingFromRun = p.canGenerate && p.expected > p.rows.length;
  const title = p.date === p.today ? 'Today’s run' : p.date === addDays(p.today, 1) ? 'Tomorrow’s run' : `Run for ${p.dateLabel}`;
  return (
    <section className="mt-8" aria-labelledby="run-title">
      <div className="no-print sticky top-0 z-10 -mx-4 mb-3 flex flex-wrap items-center gap-2 border-b border-line bg-bg/90 px-4 py-2.5 backdrop-blur sm:mx-0 sm:px-0">
        <div className="mr-auto min-w-0">
          <h2 id="run-title" className="text-xl font-extrabold tracking-tight">
            {title}
          </h2>
          <p className="num text-xs text-muted">{p.rows.length ? `${delivered} of ${p.rows.length} delivered` : p.dateLabel}</p>
        </div>
        <div className="flex items-center">
          <IconButton icon={ChevronLeft} label="Previous day" size="sm" onClick={() => go(addDays(p.date, -1))} />
          <label className="sr-only" htmlFor="run-date">
            Run date
          </label>
          <input
            id="run-date"
            type="date"
            value={p.date}
            onChange={(e) => e.target.value && go(e.target.value)}
            className="h-control-sm w-[8.5rem] rounded-md border border-line-strong bg-surface px-2 text-sm"
          />
          <IconButton icon={ChevronRight} label="Next day" size="sm" onClick={() => go(addDays(p.date, 1))} />
        </div>
        {p.rows.length > 0 && (
          <IconButton icon={Printer} label="Print packing list" size="sm" variant="secondary" onClick={() => window.print()} />
        )}
      </div>

      {missingFromRun && p.rows.length > 0 && (
        <div className="no-print mb-3 flex flex-wrap items-center gap-3 rounded-[24px] border border-line bg-surface px-5 py-3 text-sm">
          <span className="mr-auto">{p.expected - p.rows.length} more meals are due (new or resumed subscriptions).</span>
          <Button size="sm" variant="secondary" loading={busy === 'generate'} onClick={generate}>
            Add to run
          </Button>
        </div>
      )}

      {anyOut && <LiveRunCard data={live} />}

      {p.rows.length === 0 ? (
        <div className="rounded-[24px] border border-line bg-surface">
          <EmptyState
            icon={Bike}
            title={p.expected ? `${p.expected} meal${p.expected === 1 ? '' : 's'} due` : 'Nothing to deliver'}
            description={
              p.expected
                ? p.canGenerate
                  ? 'Start the run to get a packing list and tick off each delivery.'
                  : 'You can start runs for today and the next 7 days.'
                : 'No active subscriber gets food on this day.'
            }
            action={
              p.canGenerate && p.expected > 0 ? (
                <Button variant="go" size="lg" loading={busy === 'generate'} onClick={generate}>
                  {p.date === p.today ? 'Start today’s run' : 'Start run'}
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="no-print space-y-6">
          {MEALS.map(({ key, label }) => {
            const rows = p.rows.filter((r) => r.meal === key);
            if (!rows.length) return null;
            const preparing = rows.filter((r) => r.status === 'preparing').map((r) => r.id);
            const pending = rows.filter(open).map((r) => r.id);
            const done = rows.filter((r) => r.status === 'delivered').length;
            return (
              <div key={key} className="overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
                <div className="flex flex-wrap items-center gap-2 px-5 pt-5 pb-3">
                  <div className="mr-auto min-w-0">
                    <p className="text-lg font-bold">
                      {label} <span className="num text-base font-medium text-muted">· {p.slots[key]}</span>
                    </p>
                    <p className="truncate text-sm text-muted">{p.menu[key] || 'No menu set for this day'}</p>
                  </div>
                  <span className="num rounded-full bg-go-wash px-3 py-1 text-sm font-bold text-go">
                    {done}/{rows.length} delivered
                  </span>
                </div>
                {pending.length > 0 && (
                  <div className="flex flex-wrap gap-2 px-5 pb-4">
                    {preparing.length > 0 && (
                      <button
                        type="button"
                        disabled={!!busy}
                        onClick={() => setStatus(`out-${key}`, preparing, 'out_for_delivery')}
                        className={pill('outline')}
                      >
                        <Bike className="size-4" /> All out for delivery ({preparing.length})
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!!busy}
                      onClick={() => setStatus(`all-${key}`, pending, 'delivered')}
                      className={pill('solid')}
                    >
                      <Check className="size-4" strokeWidth={2.5} /> All delivered ({pending.length})
                    </button>
                  </div>
                )}
                <ul className="divide-y divide-line border-t border-line">
                  {rows.map((r) => (
                    <li key={r.id} className={cx('flex min-h-[72px] items-center gap-3 px-5 py-3', r.status === 'missed' && 'opacity-60')}>
                      <span className="relative shrink-0">
                        <Avatar
                          name={r.name}
                          size="lg"
                          className={cx(
                            'size-11 border-0 text-sm',
                            r.status === 'delivered'
                              ? 'bg-go text-white'
                              : 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200',
                          )}
                        />
                        <VegMark diet={r.diet} className="absolute -right-1 -bottom-1 rounded-[3px] bg-surface" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 text-md font-semibold">
                          <span className="truncate">{r.name}</span>
                          {r.notes && (
                            <Tooltip content={r.notes}>
                              <span tabIndex={0} className="shrink-0 text-warning" aria-label={`Note: ${r.notes}`}>
                                <NotebookPen className="size-4" />
                              </span>
                            </Tooltip>
                          )}
                        </p>
                        <p className="truncate text-sm text-muted">
                          {r.address}
                          <span className="hidden sm:inline"> · {r.plan}</span>
                        </p>
                        {(r.rider || r.status === 'out_for_delivery') && (
                          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                            {r.status === 'out_for_delivery' && (
                              <span className="num rounded-full bg-go-wash px-2 py-0.5 font-bold text-go">
                                On the way{etaOf(r.id) !== undefined && ` · ETA ${etaOf(r.id)} min`}
                              </span>
                            )}
                            {r.rider && (
                              <span className="inline-flex items-center gap-1 text-muted">
                                <Bike className="size-3.5" /> {r.rider.name}
                              </span>
                            )}
                          </p>
                        )}
                      </div>
                      {r.status === 'preparing' && (
                        <button
                          type="button"
                          disabled={!!busy}
                          onClick={() => setStatus(r.id, [r.id], 'out_for_delivery')}
                          className={pill('outline')}
                          aria-label={`${r.name}: out for delivery`}
                        >
                          <Bike className="size-4" /> <span className="hidden min-[420px]:inline">Out for delivery</span>
                        </button>
                      )}
                      {r.status === 'out_for_delivery' && (
                        <button
                          type="button"
                          disabled={!!busy}
                          onClick={() => setStatus(r.id, [r.id], 'delivered')}
                          className={pill('solid')}
                          aria-label={`${r.name}: delivered`}
                        >
                          <Check className="size-4" strokeWidth={2.5} /> <span className="hidden min-[420px]:inline">Delivered</span>
                        </button>
                      )}
                      {r.status === 'delivered' && (
                        <span className={pill('done')}>
                          <Check className="size-4" strokeWidth={2.5} /> Delivered
                        </span>
                      )}
                      {r.status === 'missed' && (
                        <span className={pill('missed')}>
                          <X className="size-4" /> Missed
                        </span>
                      )}
                      <Menu
                        label={`More for ${r.name}`}
                        trigger={<MoreHorizontal />}
                        triggerClassName={buttonClass({ variant: 'quiet', size: 'md' }, 'size-control-md rounded-full px-0 text-muted')}
                      >
                        <MenuItem icon={UserRound} onClick={() => setAssigning(r)} blocked={open(r) ? undefined : 'Already finished'}>
                          {r.rider ? 'Change rider' : 'Assign rider'}
                        </MenuItem>
                        <MenuItem icon={Link2} onClick={() => copyLink(r)} blocked={r.trackToken ? undefined : 'Assign a rider first'}>
                          Copy rider link
                        </MenuItem>
                        <MenuItem
                          icon={MapPinned}
                          onClick={() => setTracking(r)}
                          blocked={r.status === 'out_for_delivery' ? undefined : 'Only while out for delivery'}
                        >
                          Track
                        </MenuItem>
                        {open(r) && (
                          <>
                            <MenuSeparator />
                            <MenuItem icon={X} danger onClick={() => setStatus(r.id, [r.id], 'missed')}>
                              Mark missed
                            </MenuItem>
                          </>
                        )}
                      </Menu>
                      {r.phone ? (
                        <IconButton icon={Phone} label={`Call ${r.name}`} size="md" href={`tel:${r.phone}`} className="rounded-full" />
                      ) : (
                        <span className="size-control-md shrink-0" />
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {assigning && (
        <RiderDialog
          key={assigning.id}
          open
          onClose={() => setAssigning(null)}
          onSaved={() => router.refresh()}
          ids={[assigning.id]}
          others={p.rows.filter((r) => r.meal === assigning.meal && r.id !== assigning.id && !r.rider && open(r)).map((r) => r.id)}
          student={assigning.name}
          current={assigning.rider}
          recent={p.recentRiders}
        />
      )}
      <Sheet open={!!tracking} onClose={() => setTracking(null)} title={tracking ? `${tracking.name}’s box` : 'Track'} side="right">
        {tracking && <LiveTrackingMap deliveryId={tracking.id} />}
      </Sheet>

      {/* Print-only packing list: the rule below hides everything else, including the dashboard chrome. */}
      <style>{`@media print { body * { visibility: hidden; } #packing-list, #packing-list * { visibility: visible; } #packing-list { position: absolute; inset: 0; } }`}</style>
      <div id="packing-list" className="hidden text-black print:block">
        <h1 className="text-xl font-bold">{p.kitchenName} · Packing list</h1>
        <p className="mb-4 text-sm">{p.dateLabel}</p>
        {MEALS.map(({ key, label }) => {
          const rows = p.rows.filter((r) => r.meal === key && r.status !== 'missed');
          if (!rows.length) return null;
          const veg = rows.filter((r) => r.diet !== 'nonveg').length;
          return (
            <div key={key} className="mb-6 break-inside-avoid">
              <h2 className="text-lg font-bold">
                {label}: {rows.length} boxes ({veg} veg, {rows.length - veg} non-veg)
              </h2>
              {p.menu[key] && <p className="text-sm">Menu: {p.menu[key]}</p>}
              <table className="mt-2 w-full border-collapse text-sm">
                <thead>
                  <tr>
                    {['✓', 'Name', 'Diet', 'Address', 'Notes'].map((h) => (
                      <th key={h} className="border border-black px-2 py-1 text-left">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="w-8 border border-black px-2 py-1">☐</td>
                      <td className="border border-black px-2 py-1">
                        {r.name}
                        <br />
                        {r.phone}
                      </td>
                      <td className="border border-black px-2 py-1">{r.diet === 'nonveg' ? 'Non-veg' : 'Veg'}</td>
                      <td className="border border-black px-2 py-1">{r.address}</td>
                      <td className="border border-black px-2 py-1">{r.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    </section>
  );
}
