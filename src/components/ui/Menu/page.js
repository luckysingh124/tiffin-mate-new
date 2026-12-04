'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { place } from '../Tooltip/page';
/**
 * Popover menu. Items are <MenuItem>/<MenuSeparator>/<MenuLabel> from '@/components/ui/page'.
 * `trigger` is either content for a button the menu renders (works from Server Components),
 * or a render-prop that spreads the props onto your own <button> (client only).
 */
export function Menu({ trigger, label, align = 'end', triggerClassName, className, children }) {
  const id = useId();
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const items = () => [...(ref.current?.querySelectorAll('[role^=menuitem]:not([aria-disabled=true])') ?? [])];
  const onToggle = (e) => {
    const isOpen = e.newState === 'open';
    setOpen(isOpen);
    if (!isOpen || !ref.current) return;
    const anchor = document.querySelector(`[popovertarget="${id}"]`);
    if (anchor) place(ref.current, anchor.getBoundingClientRect(), 'bottom', align, 4);
    items()[0]?.focus({ preventScroll: true });
  };
  // Close on outside scroll or resize instead of drifting away from the trigger.
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.target instanceof Node && ref.current?.contains(e.target)) return;
      ref.current?.hidePopover();
    };
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);
  const onKeyDown = (e) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
    if (next === undefined || !list.length) return;
    e.preventDefault();
    list[(next + list.length) % list.length].focus();
  };
  const props = { popoverTarget: id, 'aria-haspopup': 'menu', 'aria-expanded': open };
  return (
    <>
      {typeof trigger === 'function' ? (
        trigger(props)
      ) : (
        <button type="button" aria-label={label} className={triggerClassName} {...props}>
          {trigger}
        </button>
      )}
      <div
        ref={ref}
        id={id}
        popover="auto"
        role="menu"
        aria-label={label}
        onToggle={(e) => onToggle(e.nativeEvent)}
        onKeyDown={onKeyDown}
        // Any activated item closes the menu (links included, which don't unmount it on navigation).
        onClick={(e) => {
          const item = e.target.closest('[role^=menuitem]');
          if (item?.getAttribute('aria-disabled') === 'true') e.preventDefault();
          else if (item) ref.current?.hidePopover();
        }}
        className={`ui-pop min-w-48 rounded-lg border border-line bg-surface p-1 text-ink shadow-pop ${className ?? ''}`}
      >
        {children}
      </div>
    </>
  );
}
