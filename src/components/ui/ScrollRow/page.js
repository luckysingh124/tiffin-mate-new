'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
/**
 * A titled horizontal snap scroller with 34px round prev/next buttons, disabled at the ends.
 * Give each child `shrink-0 snap-start` and a width (e.g. `w-[273px]`).
 * rows={2} lays children out column-first in two rows (the circular cuisine grid).
 */
export function ScrollRow({ title, action, rows = 1, children, gap = 'gap-6', className = '' }) {
  const ref = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => {
    const el = ref.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
  };
  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const go = (dir) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  const arrow =
    'grid size-[34px] place-items-center rounded-full bg-subtle text-ink hover:bg-line disabled:pointer-events-none disabled:opacity-40';
  return (
    <section className={className}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
        <div className="flex shrink-0 items-center gap-2">
          {action}
          <button type="button" aria-label="Scroll back" className={arrow} disabled={edge.start} onClick={() => go(-1)}>
            <ArrowLeft />
          </button>
          <button type="button" aria-label="Scroll forward" className={arrow} disabled={edge.end} onClick={() => go(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div
        ref={ref}
        onScroll={update}
        className={`scrollbar-none -mx-1 snap-x snap-mandatory overflow-x-auto px-1 pb-2 ${rows === 2 ? 'grid auto-cols-max grid-flow-col grid-rows-2' : 'flex'} ${gap}`}
      >
        {children}
      </div>
    </section>
  );
}
