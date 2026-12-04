'use client';
import { Check } from 'lucide-react';
import { toast } from 'react-toastify';
import { MAX_COMPARE, toggleCompare } from '@/store/compareSlice';
import { useAppDispatch, useAppSelector } from '@/store';
import { cx } from '@/components/ui/page';
/** White pill checkbox that adds the kitchen to the compare tray (max 3). */
export default function CompareToggle({ item, className }) {
  const items = useAppSelector((s) => s.compare.items);
  const dispatch = useAppDispatch();
  const checked = items.some((k) => k.id === item.id);
  const onChange = () => {
    if (!checked && items.length >= MAX_COMPARE) return toast.info(`You can compare up to ${MAX_COMPARE} kitchens`);
    dispatch(toggleCompare(item));
  };
  return (
    <label
      className={cx(
        'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full bg-white px-2.5 text-xs font-semibold text-zinc-900 shadow-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
        className,
      )}
    >
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" aria-label={`Compare ${item.name}`} />
      <span
        aria-hidden="true"
        className={cx('grid size-3.5 place-items-center rounded-[4px] border', checked ? 'border-go bg-go text-white' : 'border-zinc-400')}
      >
        {checked && <Check className="size-2.5" strokeWidth={3.5} />}
      </span>
      Compare
    </label>
  );
}
