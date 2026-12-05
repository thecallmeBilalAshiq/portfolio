// Same HUD card as Work Experience (one shared look), with a large outlined rank mark behind it.
const ACCENTS = ['#22d3ee', '#a78bfa', '#2dd4bf', '#60a5fa'];

export function HudLogo({ src, icon, color }) {
  return (
    <div className="experience-logo">
      {src ? <img src={src} alt="" /> : <span className="hud-logo-icon"><i className={icon} style={{ color }} aria-hidden="true"></i></span>}
    </div>
  );
}

export default function AwardCard({ award, index }) {
  return (
    <div className="experience-card hud-card" style={{ '--c': ACCENTS[index % ACCENTS.length], '--i': index }}>
      <span className="exp-scan" aria-hidden="true"></span>
      {award.mark && <span className="hud-mark" aria-hidden="true">{award.mark}</span>}
      <div className="experience-card-inner">
        <div className="exp-hud">
          <span>AWD_{String(index + 1).padStart(2, '0')}</span>
          <span className="exp-status">{award.badge}</span>
        </div>
        <div className="experience-header">
          <HudLogo src={award.logo} icon={award.logoIcon || award.icon} color={award.logoColor} />
          <h4 className="experience-company">{award.org}</h4>
        </div>
        <p className="experience-position">{award.title}</p>
        <p className="hud-text">{award.description}</p>
      </div>
    </div>
  );
}
