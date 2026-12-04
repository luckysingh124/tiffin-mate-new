'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { http, errorMessage } from '@/lib/http';
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Date words built by hand: Node and browsers format toLocaleDateString differently, which breaks hydration. */
export function dateParts(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  const weekday = WEEKDAYS[d.getUTCDay()],
    month = MONTHS[d.getUTCMonth()],
    day = d.getUTCDate();
  return { weekday, short: weekday.slice(0, 3), month, mon: month.slice(0, 3), day, long: `${weekday}, ${day} ${month}` };
}
/** Toggle a skip on one date; `busy` is the date in flight. */
export function useSkip(id) {
  const router = useRouter();
  const [busy, setBusy] = useState(null);
  const toggle = async (date, skipped) => {
    setBusy(date);
    try {
      await http.patch(`/student/subscriptions/${id}`, { action: 'skip', date });
      toast.success(skipped ? 'Day restored, your plan ends a day earlier' : 'Day skipped, your plan ends a day later');
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    }
    setBusy(null);
  };
  return { busy, toggle };
}
