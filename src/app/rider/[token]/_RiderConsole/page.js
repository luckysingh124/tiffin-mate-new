'use client';
import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, CookingPot, House, LocateFixed, LocateOff, Navigation } from 'lucide-react';
import { LiveTrackingMap } from '@/components/tracking';
import { Button } from '@/components/ui/page';
export default function RiderConsole({ token, initial }) {
  const [status, setStatus] = useState(initial.status);
  const [sharing, setSharing] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [busy, setBusy] = useState(null);
  const watch = useRef(null);
  const last = useRef(0);
  const stopSharing = () => {
    if (watch.current != null) navigator.geolocation.clearWatch(watch.current);
    watch.current = null;
    setSharing(false);
  };
  useEffect(() => stopSharing, []);
  const share = () => {
    if (!('geolocation' in navigator)) return setGpsError('This phone can’t share its location.');
    setGpsError('');
    setSharing(true);
    watch.current = navigator.geolocation.watchPosition(
      (p) => {
        // At most one fix every 4s; the map treats a fix under 60s old as live.
        if (Date.now() - last.current < 4000) return;
        last.current = Date.now();
        fetch(`/api/rider/${token}/location`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ lat: p.coords.latitude, lng: p.coords.longitude }),
        });
      },
      (e) => {
        setGpsError(
          e.code === e.PERMISSION_DENIED
            ? 'Location is blocked. Allow it for this site in your browser settings.'
            : 'Couldn’t get a GPS fix. Try again outside.',
        );
        stopSharing();
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    );
  };
  const setTo = async (next) => {
    setBusy(next);
    const res = await fetch(`/api/rider/${token}/status`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    setBusy(null);
    if (res.ok) {
      setStatus(next);
      if (next === 'delivered') stopSharing();
    }
  };
  if (status === 'delivered')
    return (
      <main className="mx-auto grid min-h-dvh max-w-md place-items-center px-4 text-center">
        <div>
          <CheckCircle2 aria-hidden="true" className="mx-auto size-14 text-go" />
          <h1 className="mt-4 text-2xl font-extrabold">Delivered. Thank you!</h1>
          <p className="mt-1 text-muted">
            {initial.studentName} has been told their {initial.meal} arrived.
          </p>
        </div>
      </main>
    );
  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 pt-4 pb-10">
      <p className="text-sm font-semibold text-brand-600 dark:text-brand-300">
        TiffinMate rider · {initial.meal === 'lunch' ? 'Lunch' : 'Dinner'} run
      </p>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight">Deliver to {initial.studentName}</h1>

      <ol className="mt-4 space-y-3 rounded-2xl border border-line bg-surface p-4">
        <li className="flex gap-3">
          <CookingPot aria-hidden="true" className="mt-0.5 size-5 text-muted" />
          <div>
            <p className="text-xs text-muted">Pick up from</p>
            <p className="font-semibold">{initial.kitchen.name}</p>
            {initial.kitchen.address && <p className="text-sm text-muted">{initial.kitchen.address}</p>}
          </div>
        </li>
        <li className="flex gap-3">
          <House aria-hidden="true" className="mt-0.5 size-5 text-go" />
          <div>
            <p className="text-xs text-muted">Drop at</p>
            <p className="font-semibold">{initial.drop.label}</p>
            <a
              className="text-sm font-medium text-go underline underline-offset-2"
              href={`https://www.google.com/maps/dir/?api=1&destination=${initial.drop.lat},${initial.drop.lng}`}
              target="_blank"
              rel="noreferrer"
            >
              Open in Maps
            </a>
          </div>
        </li>
      </ol>

      <LiveTrackingMap src={`/api/rider/${token}`} height={220} className="mt-4" />

      <div className="mt-5 space-y-3">
        <Button
          variant={sharing ? 'secondary' : 'go'}
          size="lg"
          className="h-14 w-full text-md"
          icon={sharing ? LocateOff : LocateFixed}
          onClick={sharing ? stopSharing : share}
        >
          {sharing ? 'Stop sharing location' : 'Share my location'}
        </Button>
        {sharing && (
          <p className="text-center text-sm font-medium text-go" role="status">
            Sharing live location with the student and kitchen
          </p>
        )}
        {gpsError && (
          <p className="text-center text-sm text-danger" role="alert">
            {gpsError}
          </p>
        )}
        {status !== 'out_for_delivery' && (
          <Button
            variant="primary"
            size="lg"
            className="h-14 w-full text-md"
            icon={Navigation}
            loading={busy === 'out_for_delivery'}
            onClick={() => setTo('out_for_delivery')}
          >
            Picked up / On the way
          </Button>
        )}
        <Button
          variant="go"
          size="lg"
          className="h-14 w-full text-md"
          icon={CheckCircle2}
          loading={busy === 'delivered'}
          blocked={status !== 'out_for_delivery' ? 'Pick it up first' : undefined}
          onClick={() => setTo('delivered')}
        >
          Delivered
        </Button>
      </div>
    </main>
  );
}
