// one accent per grid column, so both rows of the 4-up grid line up in colour too
const ACCENTS = ['#22d3ee', '#a78bfa', '#2dd4bf', '#60a5fa'];

export default function ExperienceCard({ item, index }) {
  const live = /present/i.test(item.date);
  return (
    <div className="experience-card" style={{ '--c': ACCENTS[index % ACCENTS.length], '--i': index }}>
      <span className="exp-scan" aria-hidden="true"></span>
      <div className="experience-card-inner">
        <div className="exp-hud">
          <span>EXP_{String(index + 1).padStart(2, '0')}</span>
          <span className={`exp-status ${live ? 'is-live' : ''}`}>{live ? 'Active' : 'Complete'}</span>
        </div>
        <div className="experience-header">
          <div className="experience-logo">
            <img src={item.logo} alt={`${item.company} Logo`} />
          </div>
          <h3 className="experience-company" title={item.company}>{item.company}</h3>
        </div>
        <p className="experience-position">{item.position}</p>
        <span className="experience-date">
          <i className="fas fa-calendar-alt" aria-hidden="true"></i> {item.date}
        </span>
        <ul className="experience-responsibilities">
          {item.responsibilities.map((resp) => (
            <li key={resp} className="experience-responsibility">{resp}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
