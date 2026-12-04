import { Geist, Geist_Mono } from 'next/font/google';
import Providers from './_providers/page';
import './globals.css';
const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });
// The wordmark's "d" monogram on the brand green.
const favicon = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='#0B7A43'/><text x='16' y='23' text-anchor='middle' font-family='Arial,Helvetica,sans-serif' font-weight='800' font-size='20' fill='#fff'>d</text></svg>`)}`;
export const metadata = {
  title: { default: 'TiffinMate · Home-style tiffin from kitchens near you', template: '%s · TiffinMate' },
  description: 'Compare home kitchens near your college, subscribe to a monthly tiffin, and pay by UPI.',
  icons: { icon: favicon },
};
export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
