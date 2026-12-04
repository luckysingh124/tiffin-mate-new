import { redirect } from 'next/navigation';
// The run now lives on Today; keep old links (and ?date=) working.
export default async function Page({ searchParams }) {
  const { date } = await searchParams;
  redirect(date ? `/vendor?date=${encodeURIComponent(date)}` : '/vendor');
}
