import { SearchX } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader/page';
import SiteFooter from '@/components/SiteFooter/page';
import { ButtonLink } from '@/components/ui/page';
import { getSession, HOME, roleOf } from '@/lib/session';
// Renders outside the route layouts, so it brings the public header and footer itself.
export default async function NotFound() {
  const session = await getSession();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-subtle text-muted">
          <SearchX aria-hidden="true" className="size-6" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-[-0.02em]">This page is off the menu</h1>
        <p className="mt-2 text-md text-muted">The link may be old, or the page has moved.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <ButtonLink href="/kitchens" variant="go" size="lg">
            Browse kitchens
          </ButtonLink>
          {session && (
            <ButtonLink href={HOME[roleOf(session.user)]} variant="secondary" size="lg">
              Go to dashboard
            </ButtonLink>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
