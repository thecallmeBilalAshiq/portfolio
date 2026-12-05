import Astronaut from '@/components/Astronaut';

// Astronauts and a satellite drifting through the background, behind all content.
// Pure CSS transform animations: they run on the compositor and cost nothing on the main thread.
export default function SpaceCrew() {
  return (
    <div className="space-crew" aria-hidden="true">
      <div className="crew crew-1">
        <Astronaut />
      </div>
      <div className="crew crew-2">
        <Astronaut />
      </div>
      <div className="crew crew-3">
        <svg className="satellite" viewBox="0 0 200 90">
          <rect x="4" y="30" width="62" height="30" rx="3" fill="#1d3a7a" stroke="#60a5fa" strokeOpacity="0.6" />
          <path d="M20 30v30M35 30v30M50 30v30M4 45h62" stroke="#60a5fa" strokeOpacity="0.45" />
          <rect x="134" y="30" width="62" height="30" rx="3" fill="#1d3a7a" stroke="#60a5fa" strokeOpacity="0.6" />
          <path d="M150 30v30M165 30v30M180 30v30M134 45h62" stroke="#60a5fa" strokeOpacity="0.45" />
          <path d="M66 45h14M120 45h14" stroke="#94a3b8" strokeWidth="3" />
          <rect x="80" y="26" width="40" height="38" rx="8" fill="#d6dde8" />
          <rect x="80" y="26" width="40" height="38" rx="8" fill="none" stroke="#0b1224" strokeOpacity="0.3" />
          <path d="M100 26 L100 14" stroke="#94a3b8" strokeWidth="2.5" />
          <path d="M88 14 Q100 2 112 14 Z" fill="#cbd5e1" />
          <circle className="astro-light" cx="100" cy="45" r="4" fill="#22d3ee" />
        </svg>
      </div>
    </div>
  );
}
