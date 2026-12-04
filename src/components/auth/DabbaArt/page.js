import { useId } from 'react';
// A stacked steel tiffin carrier. The tiers drop in bottom-first, then the lid, handle and labels (motion-safe only).
// Decorative: the dishes it shows are also given as text next to it, so the SVG itself is aria-hidden.
const css = `
@media (prefers-reduced-motion: no-preference) {
  .dd-in { animation: dd-drop 700ms cubic-bezier(.2,.8,.2,1) both; animation-delay: var(--d); transform-box: fill-box; }
  .dd-fade { animation: dd-fade 400ms ease-out both; animation-delay: var(--d); }
  .dd-steam path { animation: dd-steam 2.8s ease-in-out infinite; animation-delay: var(--d); }
}
@keyframes dd-drop { from { transform: translateY(-48px); opacity: 0; } 60% { opacity: 1; } }
@keyframes dd-fade { from { opacity: 0; transform: translateX(-6px); } }
@keyframes dd-steam { 0%,100% { opacity: 0; transform: translateY(6px); } 40%,60% { opacity: .55; } 90% { transform: translateY(-10px); } }
`;
const TIER_Y = [92, 152, 212]; // top to bottom
const TIER_H = 54;
export default function DabbaArt({ dishes = [], compact = false, className }) {
  // Unique gradient ids: two copies render at once (desktop panel and mobile band).
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const steel = `url(#s${uid})`;
  const rim = `url(#r${uid})`;
  const labels = compact ? [] : dishes.slice(0, 3);
  const short = (s) => (s.length > 24 ? s.slice(0, s.lastIndexOf(' ', 23)) + '…' : s);
  return (
    <svg viewBox={compact ? '24 0 192 290' : '24 0 436 290'} className={className} aria-hidden="true" focusable="false">
      <style>{css}</style>
      <defs>
        <linearGradient id={`s${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#a8a29e" />
          <stop offset=".18" stopColor="#f5f5f4" />
          <stop offset=".42" stopColor="#d6d3d1" />
          <stop offset=".7" stopColor="#fafaf9" />
          <stop offset="1" stopColor="#8f8a86" />
        </linearGradient>
        <linearGradient id={`r${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#78716c" />
          <stop offset=".3" stopColor="#d6d3d1" />
          <stop offset=".75" stopColor="#e7e5e4" />
          <stop offset="1" stopColor="#57534e" />
        </linearGradient>
      </defs>

      {/* floor shadow */}
      <ellipse cx="120" cy="276" rx="92" ry="9" fill="#000" opacity=".18" />

      {/* tiers, bottom first */}
      {[2, 1, 0].map((t, i) => (
        <g key={t} className="dd-in" style={{ '--d': `${i * 140}ms` }}>
          <rect x="44" y={TIER_Y[t]} width="152" height={TIER_H} rx="12" fill={steel} />
          <rect x="40" y={TIER_Y[t] - 2} width="160" height="10" rx="5" fill={rim} />
          <rect x="62" y={TIER_Y[t] + 14} width="8" height={TIER_H - 22} rx="4" fill="#fff" opacity=".7" />
          <rect x="44" y={TIER_Y[t] + TIER_H - 6} width="152" height="6" rx="3" fill="#000" opacity=".08" />
        </g>
      ))}

      {/* lid */}
      <g className="dd-in" style={{ '--d': '420ms' }}>
        <path d="M48 90 C48 66, 192 66, 192 90 Z" fill={steel} />
        <rect x="40" y="86" width="160" height="9" rx="4.5" fill={rim} />
        <rect x="108" y="60" width="24" height="10" rx="5" fill={rim} />
      </g>

      {/* side clamps and carrying handle */}
      <g className="dd-in" style={{ '--d': '560ms' }}>
        <rect x="30" y="60" width="8" height="206" rx="4" fill={rim} />
        <rect x="202" y="60" width="8" height="206" rx="4" fill={rim} />
        <path d="M34 64 C34 8, 206 8, 206 64" fill="none" stroke={rim} strokeWidth="8" strokeLinecap="round" />
        <rect x="96" y="14" width="48" height="12" rx="6" fill="#1c1917" />
      </g>

      {/* steam */}
      {!compact && (
        <g className="dd-steam" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".5" style={{ '--d': '900ms' }}>
          <path d="M226 40 c-8 -8 8 -14 0 -24" />
          <path d="M242 52 c-8 -8 8 -14 0 -24" style={{ animationDelay: '1.3s' }} />
        </g>
      )}

      {/* one dish per tier, top to bottom */}
      {labels.map((d, t) => (
        <g key={t} className="dd-fade" style={{ '--d': `${800 + t * 120}ms` }}>
          <path d={`M204 ${TIER_Y[t] + TIER_H / 2} H244`} stroke="#fff" strokeWidth="1.5" strokeDasharray="3 4" opacity=".7" />
          <circle cx="248" cy={TIER_Y[t] + TIER_H / 2} r="4" fill="#f5a70a" />
          <text x="262" y={TIER_Y[t] + TIER_H / 2 + 6} fill="#fff" fontSize="17" fontWeight="700" style={{ fontFamily: 'inherit' }}>
            {short(d)}
          </text>
        </g>
      ))}
    </svg>
  );
}
