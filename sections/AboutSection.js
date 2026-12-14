import { Terminal, Telemetry, PROMPT } from '@/components/AboutConsole';
import Cat3D from '@/components/Cat3D';
import PawTrail from '@/components/PawTrail';
import { personalInfo as p } from '@/data/personal';
import { experienceData } from '@/data/experience';
import { educationData } from '@/data/education';
import { projectsData } from '@/data/projects';
import { skillsData } from '@/data/skills';
import { awardsData } from '@/data/awards';
import { certificatesData } from '@/data/certificates';
import { volunteerData } from '@/data/volunteer';

// Everything below is read from data/*.js, so the console stays true as the data changes.
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(16).padStart(7, '0').slice(-7);
const shortName = (company) => company.split(/ - |, | \(/)[0].trim();

const current = experienceData.find((e) => /present/i.test(e.date)) || experienceData[0];
const degree = educationData[0];
const stack = [...new Set(skillsData.slice(0, 6).flatMap((c) => c.skills.slice(0, 2).map((s) => s.name)))].map((s) => s.toLowerCase().replace(/\s+/g, '-'));

const host = shortName(current.company);
const skill = (category) => skillsData.find((c) => c.category === category)?.skills[0]?.name;
const short = (title) => title.replace(/Round II Qualifier - ICPC \d+/, 'ICPC R2').replace(/ Position - /, ' ').replace(/Competition/, 'Comp').replace(/ - /, ' ');
const dean = awardsData.find((a) => /dean/i.test(a.badge));

// neofetch readout (the README's ~/whoami card)
const NEO = [
  ['OS', p.location],
  ['Host', `${current.position} @ ${host}`],
  ['Kernel', `${degree.degree} · ${degree.chip || shortName(degree.institutionName)} '${degree.period.slice(-2)}`],
  ['Shell', 'AI · ML · RAG · Computer Vision · LLMs'],
  ['Packages', ['Languages', 'AI / ML', 'Frontend', 'Backend', 'DevOps & CI/CD'].map(skill).filter(Boolean).join(' · ')],
  ['Awards', awardsData.filter((a) => /^(1st|2nd|3rd|round)/i.test(a.title)).map((a) => short(a.title)).join(' · ')],
  ['Honors', [dean && "Dean's List", p.gpa].filter(Boolean).join(' · ')],
];

// one short line under the neofetch screen: the first sentence of the bio
const STEPS = [{ cmd: 'cat about.txt', out: [p.bio[0].split('. ')[0] + '.'] }];

const STATS = [
  { code: 'PRJ', icon: 'fas fa-rocket', value: projectsData.length, label: 'Projects shipped', color: '#22d3ee' },
  { code: 'EXP', icon: 'fas fa-briefcase', value: experienceData.length, label: 'Roles & internships', color: '#a78bfa' },
  { code: 'AWD', icon: 'fas fa-trophy', value: awardsData.length, label: 'Awards & honors', color: '#2dd4bf' },
  { code: 'CRT', icon: 'fas fa-certificate', value: certificatesData.length, label: 'Certifications', color: '#60a5fa' },
  { code: 'TEC', icon: 'fas fa-microchip', value: skillsData.reduce((n, c) => n + c.skills.length, 0), label: 'Technologies', color: '#22d3ee' },
  { code: 'VOL', icon: 'fas fa-hand-holding-heart', value: volunteerData.length, label: 'Volunteer roles', color: '#a78bfa' },
];

export default function AboutSection() {
  return (
    <section id="about" className="section whoami">
      <div className="container">
        <header className="whoami-head">
          <Cat3D sleep fur="white" className="whoami-cat" />
          <h2 className="whoami-title">
            <span className="sr-only">About me</span>
            <span aria-hidden="true">
              <b>~/</b>
              <em>whoami</em>
            </span>
          </h2>
          <PawTrail count={3} className="whoami-paws" />
          <p className="whoami-sub">// a little about me</p>
        </header>

        <Terminal steps={STEPS}>
          <div className="neo">
            <p className="term-cmd">
              <span className="term-prompt">{PROMPT}</span> neofetch
            </p>
            <div className="neo-grid">
              {/* me, with the cat keeping me company */}
              <div className="neo-logo">
                <img className="neo-photo" src={p.avatarUrl} alt={p.name} />
                <Cat3D fur="orange" look="hacker" className="neo-cat" />
              </div>
              <div className="neo-info">
                <p className="neo-user">
                  bilal<i>@</i>Software Engineer
                </p>
                <p className="neo-rule" aria-hidden="true">
                  {'-'.repeat(24)}
                </p>
                <dl className="neo-rows">
                  {NEO.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}:</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                  <div>
                    <dt>Status:</dt>
                    <dd className="neo-status">{p.statusPill}</dd>
                  </div>
                  <div>
                    <dt>Links:</dt>
                    <dd className="neo-links">
                      {p.socialLinks.map((l) => (
                        <a key={l.name} href={l.url} aria-label={l.name} title={l.name} {...(l.url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                          <i className={l.icon} aria-hidden="true"></i>
                        </a>
                      ))}
                    </dd>
                  </div>
                </dl>
                <PawTrail count={8} className="neo-paws" />
              </div>
            </div>
          </div>
        </Terminal>

        <PawTrail count={14} className="whoami-trail" />

        <Telemetry stats={STATS} />
      </div>
    </section>
  );
}
