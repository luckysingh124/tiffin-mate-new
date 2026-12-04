import { cx } from '@/components/ui/page';
import KitchenForm from '../_KitchenForm/page';
import { requireMyKitchen } from '../_lib';
import { VendorHero } from '../_ui/page';
export default async function KitchenProfile() {
  const { kitchen: k } = await requireMyKitchen();
  return (
    <>
      <VendorHero
        title="Kitchen profile"
        subtitle="How your kitchen appears to students."
        kitchen={k}
        actions={
          <span className="inline-flex h-8 items-center gap-2 rounded-full bg-white px-3.5 text-sm font-bold text-[#0c0a09]">
            <span
              aria-hidden="true"
              className={cx('size-2 rounded-full', k.status === 'approved' ? 'bg-go' : k.status === 'pending' ? 'bg-warning' : 'bg-danger')}
            />
            {k.status === 'pending' ? 'Under review' : k.status[0].toUpperCase() + k.status.slice(1)}
          </span>
        }
      />
      <div className="max-w-[720px]">
        {k.statusNote && (k.status === 'rejected' || k.status === 'suspended') && (
          <p className="mb-4 rounded-[24px] border border-line bg-surface px-5 py-4 text-sm">
            <span className="font-medium">Note from TiffinMate:</span> {k.statusNote}
          </p>
        )}
        <KitchenForm
          initial={{
            name: k.name,
            tagline: k.tagline ?? '',
            description: k.description ?? '',
            cuisines: k.cuisines ?? [],
            diet: k.diet,
            area: k.area,
            address: k.address ?? '',
            phone: k.phone ?? '',
            upiId: k.upiId ?? '',
            coverImage: k.coverImage ?? '',
            deliverySlots: { lunch: k.deliverySlots?.lunch ?? '', dinner: k.deliverySlots?.dinner ?? '' },
            location: k.location?.lat != null && k.location.lng != null ? { lat: k.location.lat, lng: k.location.lng } : null,
          }}
        />
      </div>
    </>
  );
}
