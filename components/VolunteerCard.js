import { HudLogo } from '@/components/AwardCard';

const ACCENTS = ['#2dd4bf', '#60a5fa', '#a78bfa'];

// Same HUD card as Work Experience, with a large outlined mark for the role.
export default function VolunteerCard({ item, index }) {
  return (
    <div className="experience-card hud-card" style={{ '--c': ACCENTS[index % ACCENTS.length], '--i': index }}>
      <span className="exp-scan" aria-hidden="true"></span>
      {item.mark && <span className="hud-mark" aria-hidden="true">{item.mark}</span>}
      <div className="experience-card-inner">
        <div className="exp-hud">
          <span>VOL_{String(index + 1).padStart(2, '0')}</span>
          <span className="exp-status">{item.date}</span>
        </div>
        <div className="experience-header">
          <HudLogo src={item.logo} icon={item.icon} />
          <h3 className="experience-company">{item.organization}</h3>
        </div>
        <p className="experience-position">{item.role}</p>
        <p className="hud-text">{item.description}</p>
      </div>
    </div>
  );
}
