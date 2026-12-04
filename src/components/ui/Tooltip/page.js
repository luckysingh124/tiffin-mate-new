'use client';
import { useEffect, useId, useRef } from 'react';
/** Places a fixed-position popover next to an anchor rect, flipping to the other side when it doesn't fit. */
export function place(pop, anchor, side, align = 'center', gap = 6) {
  const { offsetWidth: w, offsetHeight: h } = pop;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const fitsBelow = anchor.bottom + gap + h <= vh - 8;
  const fitsAbove = anchor.top - gap - h >= 8;
  const below = side === 'bottom' ? fitsBelow || !fitsAbove : !fitsAbove && fitsBelow;
  const top = below ? anchor.bottom + gap : anchor.top - gap - h;
  const x = align === 'start' ? anchor.left : align === 'end' ? anchor.right - w : anchor.left + anchor.width / 2 - w / 2;
  pop.style.top = `${Math.max(8, top)}px`;
  pop.style.left = `${Math.min(Math.max(8, x), vw - w - 8)}px`;
}
/** Replaces native title=. 400ms in, instant out; shown on hover and keyboard focus. The label is also announced. */
export function Tooltip({ content, side = 'top', children }) {
  const id = useId();
  const wrap = useRef(null);
  const pop = useRef(null);
  const timer = useRef(undefined);
  const show = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const anchor = wrap.current?.firstElementChild;
      const el = pop.current;
      if (!anchor || !el || !content) return;
      el.showPopover();
      place(el, anchor.getBoundingClientRect(), side);
    }, 400);
  };
  const hide = () => {
    clearTimeout(timer.current);
    if (pop.current?.matches(':popover-open')) pop.current.hidePopover();
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <span ref={wrap} className="contents" onPointerEnter={show} onPointerLeave={hide} onFocus={show} onBlur={hide} onPointerDown={hide}>
      {children}
      <span
        ref={pop}
        id={id}
        popover="manual"
        role="tooltip"
        className="ui-pop pointer-events-none max-w-64 rounded-md bg-ink px-2 py-1 text-xs font-medium text-on-ink shadow-pop"
      >
        {content}
      </span>
    </span>
  );
}
