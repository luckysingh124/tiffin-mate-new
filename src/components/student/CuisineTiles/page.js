import { CUISINE_TILES } from '@/lib/images';
import { CuisineTile, ScrollRow } from '@/components/ui/page';
export const tileHref = (t) => (t.diet ? `/kitchens?diet=${t.diet}` : `/kitchens?cuisine=${encodeURIComponent(t.cuisine ?? t.label)}`);
/** Circular food tiles in a snap row; `rows={2}` gives the landing page's two-row grid. */
export default function CuisineTiles({ title, rows = 1, className }) {
  return (
    <ScrollRow title={title} rows={rows} className={className} gap="gap-4 sm:gap-6">
      {CUISINE_TILES.map((t) => (
        <CuisineTile key={t.label} href={tileHref(t)} label={t.label} image={t.img} />
      ))}
    </ScrollRow>
  );
}
