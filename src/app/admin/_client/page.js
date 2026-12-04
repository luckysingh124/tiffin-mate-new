'use client';
import Form from 'next/form';
import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
import { toast } from 'react-toastify';
import { Ban, Check, CircleSlash, Copy, Eye, EyeOff, Info, MoreHorizontal, RotateCcw, Search, ShieldCheck, Undo2, X } from 'lucide-react';
import { Button, Dialog, Field, Menu, MenuItem, MenuSeparator, Select, Textarea, buttonClass, cx, useConfirm } from '@/components/ui/page';
import { errorMessage, http } from '@/lib/http';
// Icons are named, not passed as components: these props come from Server Components and functions can't cross that boundary.
const ICONS = {
  approve: Check,
  reject: X,
  suspend: CircleSlash,
  reinstate: RotateCcw,
  ban: Ban,
  unban: ShieldCheck,
  refund: Undo2,
  cancel: X,
  hide: EyeOff,
  unhide: Eye,
};
/** Runs an action through one confirm pattern: useConfirm for yes/no, the same dialog with a note field when a reason is needed. */
function useAdminAction() {
  const router = useRouter();
  const confirm = useConfirm();
  const [noteFor, setNoteFor] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  // Unique per instance: every row renders its own dialog, and `form=` resolves the first matching id in the document.
  const formId = useId();
  const post = async (a, withNote) => {
    setBusy(true);
    try {
      await http.post(a.url, { ...a.body, ...(withNote !== undefined && { note: withNote }) });
      toast.success(a.done);
      setNoteFor(null);
      setNote('');
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const run = async (a) => {
    if (a.confirm?.note) return setNoteFor(a);
    if (
      a.confirm &&
      !(await confirm({
        title: a.confirm.title,
        description: a.confirm.description,
        confirmLabel: a.confirm.confirmLabel ?? a.label,
        danger: a.danger,
      }))
    )
      return;
    post(a);
  };
  const c = noteFor?.confirm;
  const dialog = (
    <Dialog
      open={!!noteFor}
      onClose={() => !busy && setNoteFor(null)}
      title={c?.title ?? ''}
      description={c?.description}
      size="sm"
      dismissible={!noteFor?.danger}
      footer={
        <>
          <Button variant="secondary" onClick={() => setNoteFor(null)} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form={formId} variant={noteFor?.danger ? 'danger' : 'primary'} loading={busy}>
            {c?.confirmLabel ?? noteFor?.label}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={(e) => {
          e.preventDefault();
          if (noteFor) post(noteFor, note.trim());
        }}
      >
        <Field label={c?.note?.label ?? 'Note'} hint={c?.note?.hint}>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} required minLength={3} maxLength={500} autoFocus />
        </Field>
      </form>
    </Dialog>
  );
  return { run, busy, dialog };
}
/** The ⋯ menu at the end of a row. `details` adds a "Details" item that opens a read-only dialog with Copy buttons. */
export function RowActions({ label, actions, details }) {
  const { run, dialog } = useAdminAction();
  const [showDetails, setShowDetails] = useState(false);
  if (!actions.length && !details) return null;
  const safe = actions.filter((a) => !a.danger);
  const risky = actions.filter((a) => a.danger);
  // The wrapper resets text-align: a <dialog> in the top layer still inherits it from the (right-aligned) table cell.
  return (
    <div className="flex justify-end text-left">
      <Menu
        label={`Actions for ${label}`}
        trigger={<MoreHorizontal />}
        triggerClassName={cx(buttonClass({ variant: 'quiet', size: 'sm' }), 'size-control-sm px-0 text-muted hover:text-ink')}
      >
        {details && (
          <MenuItem icon={Info} onClick={() => setShowDetails(true)}>
            Details
          </MenuItem>
        )}
        {safe.map((a) => (
          <MenuItem key={a.label} icon={ICONS[a.icon]} onClick={() => run(a)}>
            {a.label}
          </MenuItem>
        ))}
        {risky.length > 0 && (details || safe.length > 0) && <MenuSeparator />}
        {risky.map((a) => (
          <MenuItem key={a.label} icon={ICONS[a.icon]} danger onClick={() => run(a)}>
            {a.label}…
          </MenuItem>
        ))}
      </Menu>
      {dialog}
      {details && (
        <Dialog open={showDetails} onClose={() => setShowDetails(false)} title={details.title} size="md">
          <dl className="divide-y divide-line text-sm">
            {details.rows.map((r) => (
              <div key={r.label} className="grid grid-cols-[8.5rem_1fr_auto] items-center gap-2 py-2">
                <dt className="text-muted">{r.label}</dt>
                <dd className={cx('min-w-0 break-all', r.mono && 'font-mono text-xs')}>{r.value || '—'}</dd>
                <dd>{r.mono && r.value && <CopyButton value={r.value} label={r.label} />}</dd>
              </div>
            ))}
          </dl>
        </Dialog>
      )}
    </div>
  );
}
function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={`Copy ${label}`}
      className={cx(buttonClass({ variant: 'quiet', size: 'sm' }), 'size-control-sm px-0 text-muted hover:text-ink')}
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <Check /> : <Copy />}
    </button>
  );
}
/** Buttons for the green hero band on a detail page; same confirm flow as the row menu. The first is white, the rest secondary. */
export function ActionButtons({ actions }) {
  const { run, busy, dialog } = useAdminAction();
  return (
    <>
      {actions.map((a, i) => (
        <Button
          key={a.label}
          icon={ICONS[a.icon]}
          variant={i === 0 && !a.danger ? 'light' : 'secondary'}
          disabled={busy}
          onClick={() => run(a)}
        >
          {a.label}
        </Button>
      ))}
      {dialog}
    </>
  );
}
/** GET search form; selects apply on change, the text box on Enter. `keep` carries other params (like the active tab). */
export function FilterBar({ action, q, placeholder, keep = {}, selects = [], className }) {
  return (
    <Form action={action} role="search" className={cx('flex flex-wrap items-center gap-2', className)}>
      {Object.entries(keep).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
      <label className="relative min-w-0 flex-1 basis-56">
        <span className="sr-only">Search</span>
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted" />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={placeholder}
          className="h-control-md w-full rounded-lg border border-line-strong bg-surface pr-3 pl-8 text-sm text-ink placeholder:text-faint hover:border-faint focus:border-ink focus:outline-none"
        />
      </label>
      {selects.map((s) => (
        <label key={s.name} className="shrink-0">
          <span className="sr-only">{s.label}</span>
          <Select name={s.name} defaultValue={s.value} onChange={(e) => e.currentTarget.form?.requestSubmit()} className="mt-0 text-sm">
            {s.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </label>
      ))}
    </Form>
  );
}
