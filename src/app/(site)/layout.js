import SiteHeader from '@/components/SiteHeader/page';
import SiteFooter from '@/components/SiteFooter/page';
export default function SiteLayout({ children }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
