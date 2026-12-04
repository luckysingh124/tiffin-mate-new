import { redirect } from 'next/navigation';
// Plans moved into Menu & plans.
export default function Page() {
  redirect('/vendor/menu?tab=plans');
}
