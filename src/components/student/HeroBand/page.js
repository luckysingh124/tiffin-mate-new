import SiteHeader from '@/components/SiteHeader/page';
import { cx } from '@/components/ui/page';
/**
 * The full-bleed green band every public page opens with (the landing's look).
 * `header` puts the white hero header inside it; dashboard pages (checkout) pass false.
 */
export default function HeroBand({ title, subtitle, eyebrow, header = true, children, className, inner }) {
  return (
    <section className={cx('bg-brand-600 pb-10 text-white sm:pb-14 dark:bg-[#06301c]', className)}>
      {header && <SiteHeader variant="hero" />}
      <div className={cx('mx-auto max-w-[1200px] px-4 sm:px-6', header ? 'pt-6 sm:pt-10' : 'pt-8', inner)}>
        {eyebrow && <div className="mb-3 text-sm text-white/80">{eyebrow}</div>}
        <h1 className="text-[32px] leading-[1.15] font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-md text-white/80">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
