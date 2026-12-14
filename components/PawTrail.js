// Cat footsteps (the paw from the GitHub README divider). Pure markup; the walk is CSS (.paw-trail in globals.css).

// one paw print, toes up; size and colour come from CSS
export function Paw(props) {
  return (
    <svg viewBox="-11 -14 22 26" aria-hidden="true" {...props}>
      <ellipse cx="0" cy="4" rx="7" ry="6" />
      <circle cx="-7" cy="-5" r="3" />
      <circle cx="-2.5" cy="-9.5" r="3" />
      <circle cx="2.5" cy="-9.5" r="3" />
      <circle cx="7" cy="-5" r="3" />
    </svg>
  );
}

// a cat walking left to right: left and right paws stamp in one after another, glow, then fade
export default function PawTrail({ count = 6, className = '' }) {
  return (
    <span className={`paw-trail ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <Paw key={i} style={{ '--i': i }} />
      ))}
    </span>
  );
}
