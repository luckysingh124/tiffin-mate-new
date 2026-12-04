import { headers } from 'next/headers';
import QRCode from 'qrcode';
import { Logo } from '@/components/SiteHeader/page';
/** Dark "Run a home kitchen?" band with a real QR code for the vendor sign-up page. */
export default async function VendorBand() {
  const h = await headers();
  const origin = `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host') ?? 'localhost'}`;
  const qr = await QRCode.toString(`${origin}/signup?as=vendor`, { type: 'svg', margin: 0, color: { dark: '#0c0a09', light: '#ffffff' } });
  return (
    <section className="flex flex-col items-center gap-8 overflow-hidden bg-[#1e1f24] px-6 pt-10 text-white sm:flex-row sm:justify-between sm:px-16 sm:pt-12">
      <div className="max-w-md pb-2 sm:pb-12">
        <Logo tone="light" />
        <h2 className="mt-5 text-2xl leading-tight font-extrabold tracking-tight sm:text-3xl">
          Run a home kitchen? Get students subscribing.
        </h2>
        <p className="mt-3 text-md text-white/65">
          List your plans and weekly menu. Students pay upfront for the month by UPI, and you see every delivery and payout in one place.
        </p>
      </div>
      <div className="w-56 shrink-0 rounded-t-[36px] border-[6px] border-b-0 border-[#3a3b40] bg-white px-5 pt-8 pb-6 text-center text-[#0c0a09]">
        <div className="mx-auto mb-5 h-1.5 w-14 rounded-full bg-[#e7e5e4]" />
        <div
          className="mx-auto size-36 [&>svg]:size-full"
          role="img"
          aria-label="QR code linking to the TiffinMate kitchen sign-up page"
          dangerouslySetInnerHTML={{ __html: qr }}
        />
        <p className="mt-3 text-sm font-semibold text-brand-600">Scan to list your kitchen</p>
      </div>
    </section>
  );
}
