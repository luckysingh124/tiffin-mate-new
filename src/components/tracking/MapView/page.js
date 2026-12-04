'use client';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, Polyline, TileLayer, Tooltip } from 'react-leaflet';
import { route } from '@/lib/tracking';
import { dropIcon, kitchenIcon, riderIcon, TILE_ATTRIBUTION, TILE_URL } from '../icons';
const N = 48;
const ll = (p) => [p.lat, p.lng];
/** Glides from the last position to the new one over `ms`, so the rider moves smoothly between polls. */
function useGlide(target, ms) {
  const [pos, setPos] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      from.current = target;
      setPos(target);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      const p = { lat: start.lat + (target.lat - start.lat) * k, lng: start.lng + (target.lng - start.lng) * k };
      from.current = p;
      setPos(p);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target.lat, target.lng, ms]); // eslint-disable-line react-hooks/exhaustive-deps
  return pos;
}
export default function MapView({ data, glideMs, height }) {
  const icons = useMemo(() => ({ kitchen: kitchenIcon(), drop: dropIcon(), rider: riderIcon() }), []);
  const rider = useGlide(data.position, glideMs);
  const path = useMemo(() => route(data.kitchen, data.drop, N), [data.kitchen, data.drop]);
  const cut = Math.max(1, Math.ceil(data.position.progress * N));
  const showRider = data.status === 'out_for_delivery';
  return (
    <MapContainer
      bounds={[ll(data.kitchen), ll(data.drop)]}
      boundsOptions={{ padding: [48, 48] }}
      scrollWheelZoom={false}
      style={{ height, width: '100%' }}
      className="z-0"
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
      <Polyline positions={[...path.slice(0, cut).map(ll), ll(rider)]} pathOptions={{ color: '#0b7a43', weight: 5, opacity: 0.9 }} />
      <Polyline
        positions={[ll(rider), ...path.slice(cut).map(ll)]}
        pathOptions={{ color: '#0b7a43', weight: 4, opacity: 0.6, dashArray: '2 10', lineCap: 'round' }}
      />
      <Marker position={ll(data.kitchen)} icon={icons.kitchen}>
        <Tooltip direction="top" offset={[0, -18]}>
          {data.kitchen.name}
        </Tooltip>
      </Marker>
      <Marker position={ll(data.drop)} icon={icons.drop}>
        <Tooltip direction="top" offset={[0, -18]}>
          {data.drop.label}
        </Tooltip>
      </Marker>
      {showRider && <Marker position={ll(rider)} icon={icons.rider} zIndexOffset={1000} />}
    </MapContainer>
  );
}
