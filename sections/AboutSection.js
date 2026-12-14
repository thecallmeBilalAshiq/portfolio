import { Terminal, Telemetry } from '@/components/AboutConsole';
import Cat3D from '@/components/Cat3D';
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

const ROWS = [
  ['Operator', p.name],
  ['Role', p.title],
  ['Current', `${current.position} @ ${shortName(current.company)}`],
  ['Education', `${degree.degree} · ${degree.chip || shortName(degree.institutionName)} · ${degree.period.replace(' - ', '–')}`],
  ['Base', `${p.location} · 31.52°N 74.35°E`],
];

const STEPS = [
  { cmd: 'whoami', out: [`${p.name} · ${p.title} · ${p.location}`] },
  { cmd: 'cat about.txt', out: [p.bio[0]] },
  { cmd: 'cat mission.txt', out: [p.careerGoals.objective] },
  { cmd: 'git log --oneline --author=bilal | head -4', kind: 'log', out: experienceData.slice(0, 4).map((e) => `${hash(e.company + e.position)}  ${e.position} @ ${shortName(e.company)} (${e.date})`) },
  { cmd: 'ls ~/stack', out: [stack.join('   ')] },
  { cmd: './contact --secure', contact: true, out: [`✓ secure channel open · ${p.email}`] },
];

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
    <section id="about" className="section">
      <div className="container">
        <div className="section-title-container">
          <h2 className="shiny-3d-title">About Me</h2>
          <p className="section-description">The engineer behind the code, live from the console.</p>
        </div>

        <div className="about-console">
          {/* identity scan + readout */}
          <div className="idc">
            <div className="idc-top">
              <span>ID · MBA-{hash(p.name).slice(0, 4).toUpperCase()}</span>
              <span className="idc-live">Online</span>
            </div>
            <div className="idc-scan">
              <i className="idc-grid" aria-hidden="true"></i>
              <img src={p.avatarUrl} alt={p.name} />
              <i className="idc-laser" aria-hidden="true"></i>
              <span className="idc-tag is-tl" aria-hidden="true">SCAN · BIOMETRIC</span>
              <span className="idc-tag is-tr" aria-hidden="true">LHR · 31.52N</span>
              <span className="idc-verified">
                <i className="fas fa-fingerprint" aria-hidden="true"></i> Identity verified
              </span>
            </div>
            <dl className="idc-data">
              {ROWS.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
              <div>
                <dt>Status</dt>
                <dd className="idc-open">{p.statusPill}</dd>
              </div>
            </dl>
            <div className="idc-links" aria-label="Channels">
              <span>Channels</span>
              {p.socialLinks.map((l) => (
                <a key={l.name} href={l.url} aria-label={l.name} title={l.name} {...(l.url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  <i className={l.icon} aria-hidden="true"></i>
                </a>
              ))}
            </div>
          </div>

          {/* the terminal clips its contents, so the cat sits on a wrapper */}
          <div className="cat-perch">
            <Terminal steps={STEPS} />
            <Cat3D sleep fur="white" className="perch-cat3d is-sleep" />
          </div>
        </div>

        <Telemetry stats={STATS} />
      </div>
    </section>
  );
}
