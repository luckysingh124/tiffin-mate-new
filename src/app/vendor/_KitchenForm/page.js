'use client';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { Crosshair, ImageUp, Link2, LoaderCircle, X } from 'lucide-react';
import { Button, Field, Input, Textarea, VegMark, cx } from '@/components/ui/page';
import { http, errorMessage } from '@/lib/http';
import { FOOD_PHOTOS } from '@/lib/images';
const SUGGESTED = [
  'North Indian',
  'South Indian',
  'Home-style',
  'Punjabi',
  'Bengali',
  'Gujarati',
  'Maharashtrian',
  'Jain options',
  'High protein',
  'Biryani',
];
const DIETS = [
  { value: 'veg', label: 'Veg' },
  { value: 'nonveg', label: 'Non-veg' },
  { value: 'both', label: 'Both' },
];
const MAX_MB = 4;
const blank = {
  name: '',
  tagline: '',
  description: '',
  cuisines: [],
  diet: 'veg',
  area: '',
  address: '',
  phone: '',
  upiId: '',
  coverImage: '',
  deliverySlots: { lunch: '12:30–13:30', dinner: '19:30–20:30' },
};
function Section({ title, hint, children }) {
  return (
    <section className="space-y-4 px-5 py-6 sm:px-8 sm:py-7">
      <div>
        <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>
        {hint && <p className="text-sm text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  );
}
const pill = (on) =>
  cx(
    'flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 px-3 h-control-lg text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-ink',
    on ? 'border-go bg-go-wash text-ink' : 'border-line text-ink hover:bg-subtle',
  );
const hostOf = (url) =>
  url.startsWith('/api/vendor/upload/')
    ? 'Your upload'
    : (() => {
        try {
          return new URL(url).hostname;
        } catch {
          return url;
        }
      })();
/** Cover photo: drag-and-drop or browse to upload, stock photos as a fallback, a pasted link behind a disclosure. */
function CoverPicker({ value, onChange, error }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  async function upload(file) {
    if (!file) return;
    if (file.type && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return toast.error('Upload a JPEG, PNG or WebP photo');
    if (file.size > MAX_MB * 1024 * 1024) return toast.error(`Photo must be ${MAX_MB} MB or smaller`);
    setBusy(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const { data } = await http.post('/vendor/upload', body);
      onChange(data.url);
      toast.success('Photo uploaded');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }
  const onDrop = (e) => {
    e.preventDefault();
    setOver(false);
    upload(e.dataTransfer.files[0]);
  };
  return (
    <div className="space-y-3">
      {value ? (
        <div className="relative overflow-hidden rounded-lg border border-line bg-subtle">
          <img src={value} alt="Cover preview" className="aspect-[16/7] w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent px-3 pt-8 pb-2 text-xs text-white">
            <span className="truncate">{hostOf(value)}</span>
            <span className="flex gap-1">
              <button
                type="button"
                onClick={() => input.current?.click()}
                className="rounded-md bg-white/15 px-2 py-1 font-medium backdrop-blur hover:bg-white/25"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => onChange('')}
                className="grid size-6 place-items-center rounded-md bg-white/15 backdrop-blur hover:bg-white/25"
                aria-label="Remove photo"
              >
                <X className="size-3.5" />
              </button>
            </span>
          </div>
        </div>
      ) : (
        <label
          onDragOver={(e) => (e.preventDefault(), setOver(true))}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
          className={cx(
            'flex aspect-[16/7] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-center has-focus-visible:outline-2 has-focus-visible:outline-ink',
            over ? 'border-ink bg-subtle' : error ? 'border-danger' : 'border-line-strong hover:bg-subtle',
          )}
        >
          {busy ? <LoaderCircle className="size-5 animate-spin text-muted" /> : <ImageUp className="size-5 text-muted" />}
          <span className="text-sm font-medium">{busy ? 'Uploading…' : 'Drop a photo of your food, or browse'}</span>
          <span className="text-xs text-muted">JPEG, PNG or WebP, up to {MAX_MB} MB</span>
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => upload(e.target.files?.[0])}
            disabled={busy}
          />
        </label>
      )}
      {value && (
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => upload(e.target.files?.[0])}
        />
      )}
      {error && <p className="text-xs text-danger">{error}</p>}

      <fieldset>
        <legend className="mb-2 text-xs text-muted">No photo yet? Pick one of ours for now</legend>
        <div className="grid grid-cols-7 gap-1.5">
          {FOOD_PHOTOS.map((src, i) => (
            <label
              key={src}
              className={cx(
                'cursor-pointer overflow-hidden rounded-md outline-offset-1 has-focus-visible:outline-2 has-focus-visible:outline-ink',
                value === src ? 'outline-2 outline-ink' : 'opacity-80 hover:opacity-100',
              )}
            >
              <input
                type="radio"
                name="cover"
                checked={value === src}
                onChange={() => onChange(src)}
                className="sr-only"
                aria-label={`Stock photo ${i + 1}`}
              />
              <img src={src.replace('w=900', 'w=160')} alt="" className="aspect-square w-full object-cover" loading="lazy" />
            </label>
          ))}
        </div>
      </fieldset>

      <details className="group text-sm">
        <summary className="inline-flex cursor-pointer items-center gap-1.5 text-muted hover:text-ink">
          <Link2 className="size-3.5" /> Paste a link instead
        </summary>
        <Input
          type="url"
          value={value.startsWith('/api/vendor/upload/') ? '' : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://…"
          className="mt-2"
          aria-label="Cover photo link"
        />
      </details>
    </div>
  );
}
/** Onboarding (no initial values → POST) and profile edits (PATCH) share one form. */
export default function KitchenForm({ initial }) {
  const router = useRouter();
  const creating = !initial;
  const [v, setV] = useState(initial ?? blank);
  const [errors, setErrors] = useState({});
  const [cuisine, setCuisine] = useState('');
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const set = (k, value) => setV((s) => ({ ...s, [k]: value }));
  const err = (k) => errors[k];
  const addCuisine = (c) => {
    const t = c.trim();
    if (t && !v.cuisines.some((x) => x.toLowerCase() === t.toLowerCase()) && v.cuisines.length < 8) set('cuisines', [...v.cuisines, t]);
    setCuisine('');
  };
  const locate = () => {
    if (!navigator.geolocation) return toast.error('This browser can’t share its location');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        set('location', { lat: Math.round(coords.latitude * 1e6) / 1e6, lng: Math.round(coords.longitude * 1e6) / 1e6 });
        setLocating(false);
      },
      () => {
        toast.error('Couldn’t get your location. Allow location access and try again.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      await (creating ? http.post('/vendor/kitchen', v) : http.patch('/vendor/kitchen', v));
      toast.success(creating ? 'Kitchen sent for review' : 'Profile saved');
      router.refresh();
    } catch (error) {
      // Map zod issues onto fields so the vendor sees exactly what to fix.
      const issues = axios.isAxiosError(error) ? error.response?.data?.issues : undefined;
      if (issues) setErrors(Object.fromEntries(issues.map((i) => [i.path.join('.'), i.message])));
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} noValidate className="divide-y divide-line rounded-[32px] border border-line bg-surface shadow-sm">
      <Section title="The basics" hint="What students see first when they browse.">
        <Field label="Kitchen name" error={err('name')}>
          <Input
            value={v.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="e.g. Amma's Kitchen"
            required
            maxLength={60}
            aria-invalid={!!err('name')}
          />
        </Field>
        <Field label="Tagline" hint="One line that makes you stand out" error={err('tagline')}>
          <Input
            value={v.tagline}
            onChange={(e) => set('tagline', e.target.value)}
            placeholder="Ghee-tadka dal and soft phulkas, every day"
            maxLength={90}
          />
        </Field>
        <Field label="About your kitchen" hint="Who cooks, what's special, how you pack" error={err('description')}>
          <Textarea
            value={v.description}
            onChange={(e) => set('description', e.target.value)}
            maxLength={1000}
            required
            aria-invalid={!!err('description')}
          />
        </Field>
      </Section>

      <Section title="Cover photo" hint="A real photo of your food gets far more subscribers.">
        <CoverPicker value={v.coverImage} onChange={(url) => set('coverImage', url)} error={err('coverImage')} />
      </Section>

      <Section title="Your food">
        <fieldset>
          <legend className="text-sm font-medium">Diet</legend>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {DIETS.map((d) => (
              <label key={d.value} className={pill(v.diet === d.value)}>
                <input
                  type="radio"
                  name="diet"
                  value={d.value}
                  checked={v.diet === d.value}
                  onChange={() => set('diet', d.value)}
                  className="sr-only"
                />
                <VegMark diet={d.value} />
                <span className="truncate">{d.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="cuisine" className="text-sm font-medium">
            Cuisines
          </label>
          {v.cuisines.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1.5" aria-live="polite">
              {v.cuisines.map((c) => (
                <span
                  key={c}
                  className="inline-flex h-7 items-center gap-1 rounded-full border border-line-strong bg-subtle pr-1 pl-2.5 text-sm font-medium"
                >
                  {c}
                  <button
                    type="button"
                    onClick={() =>
                      set(
                        'cuisines',
                        v.cuisines.filter((x) => x !== c),
                      )
                    }
                    className="grid size-5 place-items-center rounded-full text-muted hover:bg-line hover:text-ink"
                    aria-label={`Remove ${c}`}
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          <Input
            id="cuisine"
            value={cuisine}
            onChange={(e) => setCuisine(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                addCuisine(cuisine);
              }
            }}
            onBlur={() => cuisine && addCuisine(cuisine)}
            placeholder="Type a cuisine and press Enter"
            aria-invalid={!!err('cuisines')}
          />
          {err('cuisines') && <p className="mt-1 text-xs text-danger">{err('cuisines')}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SUGGESTED.filter((s) => !v.cuisines.includes(s)).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addCuisine(s)}
                className="h-7 rounded-full border border-dashed border-line-strong px-2.5 text-xs text-muted hover:border-ink hover:text-ink"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Location and delivery" hint="Students filter by area. Your phone is only shared with subscribers.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Area" hint="The neighbourhood students search for" error={err('area')}>
            <Input
              value={v.area}
              onChange={(e) => set('area', e.target.value)}
              placeholder="Kamla Nagar"
              required
              aria-invalid={!!err('area')}
            />
          </Field>
          <Field label="Phone" error={err('phone')}>
            <Input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={v.phone}
              onChange={(e) => set('phone', e.target.value)}
              placeholder="98100 00000"
              required
              aria-invalid={!!err('phone')}
            />
          </Field>
        </div>
        <Field label="Kitchen address" error={err('address')}>
          <Textarea
            value={v.address}
            onChange={(e) => set('address', e.target.value)}
            className="min-h-16"
            placeholder="House no., street, landmark"
            required
            aria-invalid={!!err('address')}
          />
        </Field>
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-subtle px-4 py-3 text-sm">
          <span className="mr-auto">
            <span className="font-medium">Kitchen location</span>
            <span className="block text-muted">
              {v.location ? `Pinned at ${v.location.lat.toFixed(4)}, ${v.location.lng.toFixed(4)}` : 'Lets you see riders on a live map'}
            </span>
          </span>
          <Button variant="secondary" size="sm" icon={Crosshair} loading={locating} onClick={locate}>
            {v.location ? 'Update' : 'Use my current location'}
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Lunch slot" error={err('deliverySlots.lunch')}>
            <Input
              value={v.deliverySlots.lunch}
              onChange={(e) => set('deliverySlots', { ...v.deliverySlots, lunch: e.target.value })}
              placeholder="12:30–13:30"
            />
          </Field>
          <Field label="Dinner slot" error={err('deliverySlots.dinner')}>
            <Input
              value={v.deliverySlots.dinner}
              onChange={(e) => set('deliverySlots', { ...v.deliverySlots, dinner: e.target.value })}
              placeholder="19:30–20:30"
            />
          </Field>
        </div>
      </Section>

      <Section title="Payouts" hint="What students pay, minus TiffinMate's commission, is sent to this UPI ID.">
        <Field label="UPI ID" error={err('upiId')}>
          <Input
            value={v.upiId}
            onChange={(e) => set('upiId', e.target.value)}
            placeholder="yourname@okhdfcbank"
            autoCapitalize="none"
            spellCheck={false}
            required
            aria-invalid={!!err('upiId')}
          />
        </Field>
      </Section>

      <div className="flex items-center justify-end gap-3 px-5 py-5 sm:px-8">
        {creating && <p className="mr-auto hidden text-sm text-muted sm:block">We review every kitchen before it goes live.</p>}
        <Button type="submit" variant="go" size="lg" loading={busy} className="w-full sm:w-auto">
          {creating ? 'Send for review' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
