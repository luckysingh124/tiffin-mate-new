'use client';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Fragment, useEffect, useMemo } from 'react';
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet';
import { TILE_ATTRIBUTION, TILE_URL, dropIcon, kitchenIcon, riderIcon } from '@/components/tracking/icons';
import { route } from '@/lib/tracking';
const N = 48;
const ll = (p) => [p.lat, p.lng];
function Fit({ points }) {
  const map = useMap();
  // Refit when riders join or leave, not on every 5-second position update.
  const n = points.length;
  useEffect(() => {
    map.fitBounds(L.latLngBounds(points), { padding: [32, 32], maxZoom: 16 });
  }, [map, n]);
  return null;
}
/** One map for the whole run: the kitchen, each rider's current position and their drop point. */
export default function LiveRunMap({ data }) {
  const k = data.kitchen;
  const icons = useMemo(() => ({ kitchen: kitchenIcon(), rider: riderIcon(), drop: dropIcon() }), []);
  const points = [[k.lat, k.lng], ...data.riders.flatMap((r) => (r.drop ? [[r.drop.lat, r.drop.lng]] : []))];
  return (
    <MapContainer center={[k.lat, k.lng]} zoom={14} scrollWheelZoom={false} className="size-full">
      <TileLayer attribution={TILE_ATTRIBUTION} url={TILE_URL} />
      <Fit points={points} />
      <Marker position={[k.lat, k.lng]} icon={icons.kitchen}>
        <Tooltip direction="top" offset={[0, -16]}>
          {k.name}
        </Tooltip>
      </Marker>
      {data.riders.map((r) => (
        <Fragment key={r.id}>
          {r.drop && (
            <Marker position={[r.drop.lat, r.drop.lng]} icon={icons.drop}>
              <Tooltip direction="top" offset={[0, -8]}>
                {r.student}
                {r.drop.label ? ` · ${r.drop.label}` : ''}
              </Tooltip>
            </Marker>
          )}
          {r.pos && r.drop && <RouteLine from={k} to={r.drop} rider={r.pos} />}
          {r.pos && (
            <Marker position={[r.pos.lat, r.pos.lng]} icon={icons.rider}>
              <Tooltip direction="top" offset={[0, -14]} permanent>
                {r.rider?.name ?? 'Rider'} · {r.pos.etaMinutes} min
              </Tooltip>
            </Marker>
          )}
        </Fragment>
      ))}
    </MapContainer>
  );
}
/** The kitchen → drop curve, solid where the rider has been and dashed for what's left (same as the student map). */
function RouteLine({ from, to, rider }) {
  const path = useMemo(() => route(from, to, N), [from.lat, from.lng, to.lat, to.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  const cut = Math.round(rider.progress * N);
  return (
    <>
      <Polyline positions={[...path.slice(0, cut + 1).map(ll), ll(rider)]} pathOptions={{ color: '#0b7a43', weight: 5, opacity: 0.9 }} />
      <Polyline
        positions={[ll(rider), ...path.slice(cut + 1).map(ll)]}
        pathOptions={{ color: '#0b7a43', weight: 4, opacity: 0.6, dashArray: '2 10', lineCap: 'round' }}
      />
    </>
  );
}
