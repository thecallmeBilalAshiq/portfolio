import { HudLogo } from '@/components/AwardCard';

const ACCENTS = ['#22d3ee', '#a78bfa', '#2dd4bf'];

// only show "Verify" for links that point at an actual credential, not just a site's home page
const isCredential = (link) => {
  try {
    return new URL(link).pathname.length > 1;
  } catch {
    return false;
  }
};

// Same HUD card as Work Experience: issuer, title, what it covers, and a Verify link when there is one.
export default function CertificateCard({ cert, index }) {
  return (
    <li className="experience-card hud-card" style={{ '--c': ACCENTS[index % ACCENTS.length], '--i': index }}>
      <span className="exp-scan" aria-hidden="true"></span>
      <div className="experience-card-inner">
        <div className="exp-hud">
          <span>CRT_{String(index + 1).padStart(2, '0')}</span>
          <span className="exp-status">{cert.date}</span>
        </div>
        <div className="experience-header">
          <HudLogo icon={cert.icon} color={cert.iconColor} />
          <h4 className="experience-company">{cert.issuer}</h4>
        </div>
        <p className="experience-position">{cert.title}</p>
        <p className="hud-text">{cert.details}</p>
        {isCredential(cert.link) && (
          <a href={cert.link} target="_blank" rel="noopener noreferrer" className="hud-verify">
            <i className="fas fa-circle-check" aria-hidden="true"></i> Verify credential <i className="fas fa-arrow-up-right-from-square" aria-hidden="true"></i>
          </a>
        )}
      </div>
    </li>
  );
}
