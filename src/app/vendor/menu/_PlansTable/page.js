'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { Eye, EyeOff, MoreHorizontal, Pencil, Plus, ReceiptText, Trash2 } from 'lucide-react';
import {
  Button,
  Dialog,
  EmptyState,
  FeatureCard,
  Field,
  Input,
  Menu,
  MenuItem,
  MenuSeparator,
  Tabs,
  Textarea,
  VegMark,
  buttonClass,
  cx,
  useConfirm,
} from '@/components/ui/page';
import { http, errorMessage } from '@/lib/http';
import { rupees, toPaise } from '@/lib/money';
const blank = { name: '', description: '', meals: ['lunch'], diet: 'veg', price: 0, active: true };
const mealsLabel = (m) => (m.length === 2 ? 'Lunch + dinner' : m[0] === 'lunch' ? 'Lunch' : 'Dinner');
function PlanDialog({ plan, open, onClose, kitchenDiet }) {
  const router = useRouter();
  const [d, setD] = useState(plan ?? blank);
  const [busy, setBusy] = useState(false);
  const vegOnly = kitchenDiet === 'veg';
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await (plan ? http.patch(`/vendor/plans/${plan.id}`, d) : http.post('/vendor/plans', d));
      toast.success(plan ? 'Plan saved' : 'Plan added');
      onClose();
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  const formId = plan ? `plan-${plan.id}` : 'plan-new';
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={plan ? 'Edit plan' : 'New plan'}
      description={
        plan
          ? 'Changes apply to new subscriptions. Current subscribers keep what they paid for.'
          : '30 days of delivery. Skipped days extend the month.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="go" form={formId} loading={busy}>
            {plan ? 'Save plan' : 'Add plan'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="space-y-4">
        <Field label="Name">
          <Input
            value={d.name}
            onChange={(e) => setD({ ...d, name: e.target.value })}
            placeholder="Lunch + dinner"
            required
            maxLength={60}
            autoFocus
          />
        </Field>
        <div className="flex flex-wrap gap-x-6 gap-y-4">
          <div className="text-sm font-medium">
            Meals
            <div className="mt-1.5">
              <Tabs
                variant="segmented"
                label="Meals"
                value={d.meals.join('+')}
                onChange={(v) => setD({ ...d, meals: v.split('+') })}
                items={[
                  { value: 'lunch', label: 'Lunch' },
                  { value: 'dinner', label: 'Dinner' },
                  { value: 'lunch+dinner', label: 'Both' },
                ]}
              />
            </div>
          </div>
          <div className="text-sm font-medium">
            Diet
            <div className="mt-1.5">
              {vegOnly ? (
                <p className="flex h-[30px] items-center gap-1.5 font-normal text-muted">
                  <VegMark diet="veg" /> Veg (your kitchen is pure veg)
                </p>
              ) : (
                <Tabs
                  variant="segmented"
                  label="Diet"
                  value={d.diet}
                  onChange={(v) => setD({ ...d, diet: v })}
                  items={[
                    { value: 'veg', label: 'Veg' },
                    { value: 'nonveg', label: 'Non-veg' },
                  ]}
                />
              )}
            </div>
          </div>
        </div>
        <Field
          label="Price per month (₹)"
          hint={
            d.price > 0
              ? `About ${rupees(Math.round(toPaise(d.price) / 30 / d.meals.length / 100) * 100)} a meal`
              : 'For 30 days of delivery'
          }
        >
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            step="1"
            value={d.price || ''}
            onChange={(e) => setD({ ...d, price: Number(e.target.value) })}
            placeholder="3599"
            required
            className="num"
          />
        </Field>
        <Field label="What’s in a box" hint="Optional">
          <Textarea
            value={d.description}
            onChange={(e) => setD({ ...d, description: e.target.value })}
            className="min-h-16"
            maxLength={300}
            placeholder="4 rotis, dal, sabzi, rice and salad"
          />
        </Field>
      </form>
    </Dialog>
  );
}
export default function PlansTable({ plans, kitchenDiet }) {
  const router = useRouter();
  const confirm = useConfirm();
  // A fresh key per open resets the dialog's form to the plan's current values.
  const [editing, setEditing] = useState(null);
  const openNew = () => setEditing({ key: Date.now() });
  async function run(fn) {
    try {
      await fn();
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }
  const toggle = (p) =>
    run(async () => {
      await http.patch(`/vendor/plans/${p.id}`, { active: !p.active });
      toast.success(p.active ? `${p.name} is hidden from students` : `${p.name} is visible to students`);
    });
  const remove = async (p) => {
    const keep = p.subscribers > 0;
    const ok = await confirm({
      title: keep ? `Hide ${p.name}?` : `Delete ${p.name}?`,
      description: keep
        ? `${p.subscribers} student${p.subscribers === 1 ? ' is' : 's are'} on this plan, so it can’t be deleted. It will be hidden from new students; current subscribers aren’t affected.`
        : 'This can’t be undone.',
      confirmLabel: keep ? 'Hide plan' : 'Delete plan',
      danger: true,
    });
    if (!ok) return;
    run(async () => {
      const { data } = await http.delete(`/vendor/plans/${p.id}`);
      toast.success(data.deactivated ? 'Plan hidden' : 'Plan deleted');
    });
  };
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">Prices are per month. Hidden plans stay with their current subscribers.</p>
        <Button variant="go" icon={Plus} onClick={openNew}>
          New plan
        </Button>
      </div>

      {plans.length === 0 ? (
        <div className="rounded-[32px] border border-line bg-surface">
          <EmptyState
            icon={ReceiptText}
            title="No plans yet"
            description="Most kitchens start with a lunch plan and a lunch + dinner plan."
            action={
              <Button variant="go" icon={Plus} onClick={openNew}>
                Create your first plan
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {plans.map((p) => (
              <li key={p.id} className={cx('relative', !p.active && 'opacity-70')}>
                <FeatureCard
                  title={<span className="block pr-10">{p.name}</span>}
                  subtitle={
                    <span className="inline-flex items-center gap-1.5">
                      <VegMark diet={p.diet} /> {mealsLabel(p.meals)}
                    </span>
                  }
                  badge={p.active ? undefined : 'Hidden'}
                  className="shadow-sm"
                >
                  {p.description && <p className="line-clamp-2 text-base text-muted">{p.description}</p>}
                  <p className="mt-4 mb-6">
                    <span className="num inline-flex items-baseline gap-1 rounded-full bg-go px-4 py-1.5 text-lg font-extrabold text-white">
                      {rupees(toPaise(p.price))}
                      <span className="text-sm font-semibold text-white/80">/month</span>
                    </span>
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
                    <span className="num text-sm text-muted">
                      {p.subscribers} subscriber{p.subscribers === 1 ? '' : 's'}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={p.active}
                      aria-label={`${p.name} visible to students`}
                      onClick={() => toggle(p)}
                      className="inline-flex items-center gap-2 text-sm font-semibold"
                    >
                      {p.active ? 'Visible' : 'Hidden'}
                      <span className={cx('relative h-6 w-11 rounded-full transition-colors', p.active ? 'bg-go' : 'bg-line-strong')}>
                        <span
                          className={cx(
                            'absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform',
                            p.active && 'translate-x-5',
                          )}
                        />
                      </span>
                    </button>
                  </div>
                </FeatureCard>
                <span className="absolute top-5 right-5">
                  <RowMenu
                    p={p}
                    onEdit={() => setEditing({ plan: p, key: Date.now() })}
                    onToggle={() => toggle(p)}
                    onRemove={() => remove(p)}
                  />
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {editing && <PlanDialog key={editing.key} plan={editing.plan} open onClose={() => setEditing(null)} kitchenDiet={kitchenDiet} />}
    </div>
  );
}
function RowMenu({ p, onEdit, onToggle, onRemove }) {
  return (
    <Menu
      label={`Actions for ${p.name}`}
      trigger={<MoreHorizontal />}
      triggerClassName={buttonClass({ variant: 'quiet', size: 'sm' }, 'px-0 size-control-sm text-muted')}
    >
      <MenuItem icon={Pencil} onClick={onEdit}>
        Edit
      </MenuItem>
      <MenuItem icon={p.active ? EyeOff : Eye} onClick={onToggle}>
        {p.active ? 'Hide from students' : 'Show to students'}
      </MenuItem>
      <MenuSeparator />
      <MenuItem icon={Trash2} danger onClick={onRemove}>
        {p.subscribers ? 'Hide (has subscribers)…' : 'Delete…'}
      </MenuItem>
    </Menu>
  );
}
