import SiteFooter from '@/components/SiteFooter/page';
// The landing page draws its own header inside the green hero band, so this group has only the footer.
export default function HomeLayout({ children }) {
  return (
    <>
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
