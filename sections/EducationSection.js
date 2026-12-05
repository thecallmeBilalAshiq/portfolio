import SectionTitle from '@/components/SectionTitle';
import { educationData } from '@/data/education';

// oldest -> latest, so the trajectory climbs; each stage gets its own colour, planet size and lift
const STAGES = [
  { c1: '#2dd4bf', c2: '#38bdf8', planet: 18, lift: 150 },
  { c1: '#38bdf8', c2: '#6366f1', planet: 22, lift: 108 },
  { c1: '#818cf8', c2: '#c084fc', planet: 26, lift: 60 },
  { c1: '#22d3ee', c2: '#e879f9', planet: 34, lift: 12 },
];
const ICONS = { result: 'fas fa-trophy', 'key result': 'fas fa-star', focus: 'fas fa-bolt' };
// the one fact worth showing per stop: a result if there is one, else the first fact
const keyFact = (edu) => edu.metas.find((m) => /result/i.test(m.label)) || edu.metas[0];
// a score as a 0..100 bar: "96.6% marks" -> 96.6, "GPA: 3.91" -> 3.91 of 4; null when there is no number
const score = (fact) => {
  const pct = fact.value.match(/([\d.]+)\s*%/);
  if (pct) return Number(pct[1]);
  const gpa = fact.value.match(/GPA:?\s*([\d.]+)/i);
  return gpa ? (Number(gpa[1]) / 4) * 100 : null;
};
// flight path through the planet centres (x in % of the width, y in px)
const PATH = 'M0 168 C6 162 9 152 12.5 150 S30 112 37.5 108 S55 66 62.5 60 S80 16 87.5 12 S97 3 100 0';

export default function EducationSection() {
  const journey = [...educationData].reverse();
  return (
    <section id="education" className="section">
      <div className="container">
        <SectionTitle title="Education" description="The launch sequence: from science fundamentals to computer science." />

        <div className="edu-journey">
          <div className="edu-path" aria-hidden="true">
            <svg className="edu-path-base" viewBox="0 0 100 170" preserveAspectRatio="none">
              <defs>
                <linearGradient id="eduPathGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#2dd4bf" stopOpacity="0.25" />
                  <stop offset="0.5" stopColor="#6366f1" />
                  <stop offset="1" stopColor="#e879f9" />
                </linearGradient>
              </defs>
              <path className="edu-path-glow" d={PATH} />
              <path className="edu-path-line" d={PATH} />
            </svg>
            {/* a short window of bright line slides along the curve: a comet on the flight path */}
            <svg className="edu-path-comet" viewBox="0 0 100 170" preserveAspectRatio="none">
              <path className="edu-comet-glow" d={PATH} />
              <path className="edu-comet-core" d={PATH} />
            </svg>
          </div>

          <ol className="edu-steps">
            {journey.map((edu, i) => {
              const s = STAGES[i];
              const fact = keyFact(edu);
              const latest = i === journey.length - 1;
              const pct = score(fact);
              return (
                <li
                  key={edu.degree}
                  className={`edu-step ${latest ? 'is-latest' : ''}`}
                  style={{ '--c1': s.c1, '--c2': s.c2, '--planet': `${s.planet}px`, '--lift': `${s.lift}px` }}
                >
                  <span className="edu-planet" aria-hidden="true"></span>
                  <article className="edu-card">
                    <div className="edu-top">
                      <img src={edu.institutionLogo} alt="" className="edu-logo" loading="lazy" />
                      {latest && <span className="edu-badge">Latest</span>}
                    </div>
                    <p className="edu-years">{edu.period.replace(' - ', ' — ')}</p>
                    <h3 className="edu-degree">{edu.degree}</h3>
                    <p className="edu-school">
                      <i className="fas fa-building-columns" aria-hidden="true"></i>
                      {edu.institutionName}
                    </p>
                    {pct !== null && (
                      <>
                        <p className="edu-fact">
                          <i className={ICONS[fact.label.toLowerCase()] || 'fas fa-star'} aria-hidden="true"></i>
                          {fact.label}: {fact.value}
                        </p>
                        <div className="edu-bar" style={{ '--v': pct / 100 }} aria-hidden="true">
                          <i></i>
                        </div>
                      </>
                    )}
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
