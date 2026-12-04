import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db';
import { activeByToken, trackPayload } from '@/app/api/track/payload';
import RiderConsole from './_RiderConsole/page';
export const metadata = { title: 'Rider', robots: { index: false, follow: false } };
// Public: the token in the URL is the auth. Expired or finished deliveries are a plain 404.
export default async function RiderPage({ params }) {
  const { token } = await params;
  await connectDB();
  const d = await activeByToken(token).catch(() => null);
  if (!d) notFound();
  const { vendorId, ...data } = await trackPayload(d);
  void vendorId;
  return <RiderConsole token={token} initial={data} />;
}
