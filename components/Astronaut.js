'use client';

import { useId } from 'react';

// Hand-drawn vector astronaut. Gradient ids are made unique per instance so several can share a page.
export default function Astronaut({ className = '', style }) {
  const id = useId().replace(/:/g, '');
  const u = (n) => `url(#${id}${n})`;
  const line = { stroke: '#0b1224', strokeOpacity: 0.28, strokeWidth: 2 };

  return (
    <svg className={`astronaut ${className}`} style={style} viewBox="0 0 220 260" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}helmet`} cx="36%" cy="28%" r="78%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#e2e8f0" />
          <stop offset="1" stopColor="#8fa0b8" />
        </radialGradient>
        <linearGradient id={`${id}suit`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#e3e9f2" />
          <stop offset="1" stopColor="#9fb0c6" />
        </linearGradient>
        <linearGradient id={`${id}visor`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2b4fbf" />
          <stop offset="0.5" stopColor="#0a1030" />
          <stop offset="1" stopColor="#0e7490" />
        </linearGradient>
        <linearGradient id={`${id}pack`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#cfd8e6" />
          <stop offset="1" stopColor="#5f6f88" />
        </linearGradient>
      </defs>

      {/* antenna (behind helmet) */}
      <line x1="140" y1="34" x2="152" y2="10" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
      <circle className="astro-light" cx="153" cy="9" r="5" fill="#22d3ee" />

      {/* backpack */}
      <rect x="60" y="96" width="100" height="106" rx="20" fill={u('pack')} {...line} />

      {/* legs + boots */}
      <path d="M88 190 C86 210 82 226 84 238 L108 238 L106 196 Z" fill={u('suit')} {...line} />
      <path d="M132 190 C134 210 138 226 136 238 L112 238 L114 196 Z" fill={u('suit')} {...line} />
      <rect x="80" y="230" width="30" height="17" rx="8" fill="#7d8ba3" {...line} />
      <rect x="110" y="230" width="30" height="17" rx="8" fill="#7d8ba3" {...line} />

      {/* arms (drawn before the torso so the shoulders tuck in) */}
      <g className="astro-wave">
        <path d="M82 126 C64 118 52 104 47 86" fill="none" stroke="#0b1224" strokeOpacity="0.28" strokeWidth="24" strokeLinecap="round" />
        <path d="M82 126 C64 118 52 104 47 86" fill="none" stroke={u('suit')} strokeWidth="20" strokeLinecap="round" />
        <circle cx="45" cy="80" r="12" fill="#cbd5e1" {...line} />
      </g>
      <path d="M140 128 C158 138 168 152 171 170" fill="none" stroke="#0b1224" strokeOpacity="0.28" strokeWidth="24" strokeLinecap="round" />
      <path d="M140 128 C158 138 168 152 171 170" fill="none" stroke={u('suit')} strokeWidth="20" strokeLinecap="round" />
      <circle cx="172" cy="175" r="12" fill="#cbd5e1" {...line} />

      {/* torso, belt, chest panel */}
      <rect x="72" y="110" width="76" height="92" rx="30" fill={u('suit')} {...line} />
      <rect x="74" y="178" width="72" height="9" rx="4.5" fill="#c3cddb" />
      <rect x="92" y="133" width="36" height="27" rx="6" fill="#16213b" />
      <circle className="astro-light" cx="101" cy="142" r="3.6" fill="#22d3ee" />
      <circle cx="111" cy="142" r="3.6" fill="#a78bfa" />
      <circle cx="120" cy="142" r="3.6" fill="#60a5fa" />
      <rect x="97" y="150" width="26" height="4" rx="2" fill="#334155" />
      <rect className="astro-bar" x="97" y="150" width="14" height="4" rx="2" fill="#22d3ee" />

      {/* helmet */}
      <rect x="47" y="60" width="13" height="30" rx="6.5" fill="#c3cddb" {...line} />
      <rect x="160" y="60" width="13" height="30" rx="6.5" fill="#c3cddb" {...line} />
      <circle cx="110" cy="76" r="56" fill={u('helmet')} {...line} />
      <rect x="70" y="49" width="80" height="60" rx="28" fill={u('visor')} stroke="#cbd5e1" strokeWidth="3" />
      <path d="M82 70 Q90 57 107 55" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="5" strokeLinecap="round" />
      <circle cx="136" cy="94" r="3" fill="#fff" fillOpacity="0.5" />
      <circle cx="122" cy="68" r="1.4" fill="#a5f3fc" />
      <circle cx="131" cy="79" r="1.1" fill="#c4b5fd" />
      <circle cx="97" cy="93" r="1.2" fill="#a5f3fc" />
    </svg>
  );
}
