'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
/** Native <dialog> kept in sync with `open`. Escape and scrim close it unless `dismissible` is false. */
function useModal(open, onClose, dismissible) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const props = {
    ref,
    onClose,
    onCancel: (e) => {
      if (!dismissible) e.preventDefault();
    },
    onClick: (e) => {
      if (dismissible && e.target === e.currentTarget) onClose();
    },
  };
  return props;
}
const widths = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' };
export function Dialog({ open, onClose, title, description, children, footer, dismissible = true, size = 'md' }) {
  const modal = useModal(open, onClose, dismissible);
  return (
    <dialog
      {...modal}
      aria-label={typeof title === 'string' ? title : undefined}
      className={`ui-dialog m-auto w-[calc(100%-32px)] ${widths[size]} rounded-xl border border-line bg-surface p-0 text-ink shadow-pop`}
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          {dismissible && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mt-1 -mr-2 grid size-control-sm place-items-center rounded-md text-muted hover:bg-subtle hover:text-ink"
            >
              <X />
            </button>
          )}
        </div>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        {children && <div className="mt-4">{children}</div>}
      </div>
      {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>}
    </dialog>
  );
}
const sheetSide = {
  bottom: 'mt-auto mb-0 w-full max-w-none rounded-t-2xl max-h-[85dvh]',
  left: 'mr-auto ml-0 h-dvh max-h-none w-[min(340px,88vw)] rounded-r-2xl',
  right: 'ml-auto mr-0 h-dvh max-h-none w-[min(340px,88vw)] rounded-l-2xl',
};
/** A panel that slides in from an edge: mobile nav, "More", the area picker, filters. */
export function Sheet({ open, onClose, title, side = 'bottom', children, footer }) {
  const modal = useModal(open, onClose, true);
  return (
    <dialog
      {...modal}
      data-side={side}
      aria-label={typeof title === 'string' ? title : undefined}
      className={`ui-dialog ui-sheet ${sheetSide[side]} border-line bg-surface p-0 text-ink shadow-pop`}
    >
      {/* Links inside navigate without unmounting the sheet, so close it on any link click. */}
      <div className="flex h-full max-h-[inherit] flex-col" onClick={(e) => e.target.closest('a') && onClose()}>
        <div className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-line px-4">
          <h2 className="text-md font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-control-lg place-items-center rounded-md text-muted hover:bg-subtle hover:text-ink"
          >
            <X />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">{children}</div>
        {footer && <div className="shrink-0 border-t border-line p-4 pb-[max(16px,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </dialog>
  );
}
const ConfirmContext = createContext(async (o) => window.confirm(o.title));
/** `const confirm = useConfirm(); if (await confirm({ title: 'Cancel subscription?', danger: true })) …` */
export const useConfirm = () => useContext(ConfirmContext);
export function ConfirmProvider({ children }) {
  const [pending, setPending] = useState(null);
  const [open, setOpen] = useState(false);
  const confirm = useCallback((o) => new Promise((resolve) => (setPending({ ...o, resolve }), setOpen(true))), []);
  const settle = (ok) => {
    pending?.resolve(ok);
    setOpen(false);
  };
  const btn = 'inline-flex h-control-md items-center rounded-md px-3 text-sm font-medium';
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <ConfirmDialog pending={pending} open={open} settle={settle} btn={btn} />
    </ConfirmContext.Provider>
  );
}
function ConfirmDialog({ pending, open, settle, btn }) {
  return (
    <Dialog
      open={open}
      onClose={() => settle(false)}
      title={pending?.title ?? ''}
      description={pending?.description}
      size="sm"
      dismissible={!pending?.danger}
      footer={
        <>
          <button
            type="button"
            autoFocus
            className={`${btn} border border-line-strong bg-surface hover:bg-subtle`}
            onClick={() => settle(false)}
          >
            {pending?.cancelLabel ?? 'Cancel'}
          </button>
          <button
            type="button"
            className={`${btn} ${pending?.danger ? 'bg-[#b91c1c] text-white hover:bg-[#991b1b]' : 'bg-ink text-on-ink hover:bg-ink/88'}`}
            onClick={() => settle(true)}
          >
            {pending?.confirmLabel ?? 'Confirm'}
          </button>
        </>
      }
    />
  );
}
