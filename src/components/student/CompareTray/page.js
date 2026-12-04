'use client';
import Link from 'next/link';
import { ArrowRight, X } from 'lucide-react';
import { clearCompare, toggleCompare } from '@/store/compareSlice';
import { useAppDispatch, useAppSelector } from '@/store';
/**
 * Sticky compare bar. A single 56px row on phones ("2 selected · Clear · Compare");
 * it renders a spacer of its own height so it never covers the last cards.
 */
export default function CompareTray() {
  const items = useAppSelector((s) => s.compare.items);
  const dispatch = useAppDispatch();
  if (!items.length) return null;
  return (
    <>
      <div aria-hidden="true" className="h-20" />
      <div
        role="region"
        aria-label="Compare kitchens"
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 shadow-pop backdrop-blur"
      >
        <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-2 px-4 sm:h-16 sm:px-6">
          <p className="text-sm font-semibold sm:hidden">{items.length} selected</p>
          <ul className="hidden min-w-0 flex-1 gap-2 sm:flex">
            {items.map((k) => (
              <li key={k.id} className="flex h-8 items-center gap-1 rounded-full border border-line bg-subtle pr-1 pl-3 text-sm">
                <span className="max-w-44 truncate">{k.name}</span>
                <button
                  onClick={() => dispatch(toggleCompare(k))}
                  aria-label={`Remove ${k.name} from compare`}
                  className="grid size-6 place-items-center rounded-full text-muted hover:bg-line hover:text-ink"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
          <button
            onClick={() => dispatch(clearCompare())}
            className="ml-auto h-9 rounded-lg px-3 text-sm text-muted hover:bg-subtle hover:text-ink sm:ml-0"
          >
            Clear
          </button>
          {items.length < 2 ? (
            <span className="inline-flex h-9 items-center rounded-lg bg-subtle px-4 text-sm font-semibold text-muted">
              Pick {2 - items.length} more
            </span>
          ) : (
            <Link
              href={`/compare?ids=${items.map((k) => k.id).join(',')}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-go px-4 text-sm font-bold text-white hover:bg-go-hover"
            >
              Compare {items.length} <ArrowRight className="size-4" />
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
