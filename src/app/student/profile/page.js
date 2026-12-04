import { Avatar, PageHero, SectionCard } from '@/components/ui/page';
import ProfileForm from '@/components/student/ProfileForm/page';
import { requireRole } from '@/lib/session';
export const metadata = { title: 'Profile' };
export default async function Page() {
  const { user } = await requireRole('student');
  return (
    <>
      <PageHero
        compact
        className="mb-8"
        image={<Avatar name={user.name} size="lg" className="size-full rounded-none bg-surface text-xl text-ink" />}
        title={user.name}
        subtitle={
          <>
            {[user.email, user.college].filter(Boolean).join(' · ')}
            <br />
            Kitchens see your name and phone on their delivery list.
          </>
        }
      />
      <SectionCard className="max-w-2xl">
        <ProfileForm user={{ name: user.name, email: user.email, phone: user.phone ?? '', college: user.college ?? '' }} />
      </SectionCard>
    </>
  );
}
