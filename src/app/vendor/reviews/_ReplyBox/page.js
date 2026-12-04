'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { CornerDownRight } from 'lucide-react';
import { Button, Textarea } from '@/components/ui/page';
import { http, errorMessage } from '@/lib/http';
export default function ReplyBox({ id, reply }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(reply);
  const [busy, setBusy] = useState(false);
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await http.patch(`/vendor/reviews/${id}`, { reply: text });
      toast.success(text.trim() ? 'Reply posted' : 'Reply removed');
      setEditing(false);
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  if (!editing) {
    return reply ? (
      <div className="mt-4 flex gap-2 rounded-2xl bg-go-wash px-4 py-3 text-sm">
        <div className="min-w-0">
          <p className="text-xs font-bold text-go">Your reply</p>
          <p className="mt-0.5">{reply}</p>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="mt-1 text-xs text-muted underline underline-offset-4 hover:text-ink"
          >
            Edit
          </button>
        </div>
      </div>
    ) : (
      <Button variant="secondary" size="sm" icon={CornerDownRight} onClick={() => setEditing(true)} className="mt-3">
        Reply
      </Button>
    );
  }
  return (
    <form onSubmit={save} className="mt-4">
      <label htmlFor={`reply-${id}`} className="sr-only">
        Reply to this review
      </label>
      <Textarea
        id={`reply-${id}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={600}
        placeholder="Thank them, or say what you’ll change…"
        className="mt-0 min-h-20"
        autoFocus
      />
      <div className="mt-2 flex justify-end gap-2">
        <Button
          size="sm"
          variant="quiet"
          onClick={() => {
            setText(reply);
            setEditing(false);
          }}
        >
          Cancel
        </Button>
        <Button type="submit" variant="go" size="sm" loading={busy} blocked={!text.trim() && !reply ? 'Write a reply first' : undefined}>
          {reply ? 'Save reply' : 'Post reply'}
        </Button>
      </div>
    </form>
  );
}
