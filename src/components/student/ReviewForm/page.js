'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Pencil, Star } from 'lucide-react';
import { toast } from 'react-toastify';
import { http, errorMessage } from '@/lib/http';
import { Button, Textarea, cx } from '@/components/ui/page';
const words = ['', 'Poor', 'Okay', 'Good', 'Very good', 'Loved it'];
export function Stars({ value, className }) {
  return (
    <span className={cx('inline-flex', className)} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} aria-hidden="true" className={cx('size-4', n <= value ? 'fill-accent text-accent' : 'text-line-strong')} />
      ))}
    </span>
  );
}
/** Shows the student's review as text with an Edit button; the form only appears while editing. */
export default function ReviewForm({ kitchenId, initial }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState(initial?.comment ?? '');
  const [busy, setBusy] = useState(false);
  const shown = hover || rating;
  if (!editing)
    return initial ? (
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <Stars value={initial.rating} />
          {initial.comment ? <p className="mt-1 text-md">{initial.comment}</p> : <p className="mt-1 text-sm text-muted">No comment.</p>}
        </div>
        <Button variant="quiet" size="sm" icon={Pencil} onClick={() => setEditing(true)}>
          Edit
        </Button>
      </div>
    ) : (
      <Button variant="secondary" size="sm" icon={Star} onClick={() => setEditing(true)}>
        Write a review
      </Button>
    );
  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return toast.info('Tap a star to rate');
    setBusy(true);
    try {
      await http.put('/student/reviews', { kitchenId, rating, comment });
      toast.success(initial ? 'Review updated' : 'Thanks for your review');
      setEditing(false);
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="space-y-3">
      <fieldset>
        <legend className="sr-only">Rating</legend>
        <div className="flex items-center gap-0.5" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              onMouseEnter={() => setHover(n)}
              className="cursor-pointer rounded p-0.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink"
            >
              <input
                type="radio"
                name={`rating-${kitchenId}`}
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="sr-only"
              />
              <Star
                aria-hidden="true"
                className={cx('size-7 transition-colors', n <= shown ? 'fill-accent text-accent' : 'text-line-strong')}
              />
              <span className="sr-only">
                {n} star{n > 1 && 's'}, {words[n]}
              </span>
            </label>
          ))}
          <span className="ml-2 text-sm text-muted">{words[shown]}</span>
        </div>
      </fieldset>
      <label className="block">
        <span className="sr-only">Comment</span>
        <Textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          placeholder="Taste, quantity, punctuality?"
        />
      </label>
      <div className="flex gap-2">
        <Button type="submit" loading={busy}>
          {initial ? 'Save review' : 'Post review'}
        </Button>
        <Button variant="quiet" onClick={() => setEditing(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
