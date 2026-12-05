// Free, offline Q&A over the portfolio data (no API, no server). Every fact in data/ becomes an
// answer card; a question is matched to cards with BM25 search plus typo tolerance, and the answer
// is quoted from the data, so it can never invent anything. Edit data/*.js and the bot follows.
// Relative imports with .js so `node scripts/chatbot-check.mjs` can load this file too.
import { personalInfo } from '../data/personal.js';
import { experienceData } from '../data/experience.js';
import { educationData } from '../data/education.js';
import { projectsData, projectCategories } from '../data/projects.js';
import { skillsData, softSkills } from '../data/skills.js';
import { certificatesData } from '../data/certificates.js';
import { awardsData } from '../data/awards.js';
import { volunteerData } from '../data/volunteer.js';

const STOP = new Set(
  'a an the is are was were be been am do does did of to in on at for from by with about as and or but if then than so i me my you your he him his she her they them their we our it its this that these those what which who whom whose when where why how can could would should will shall may might must tell show give list please any some all much many more most there here have has had just also bilal bilals muhammad ashiq'.split(' ')
);
const FOLLOW_UP = new Set(['it', 'its', 'that', 'this', 'there', 'them', 'they']);

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').trim();
const stem = (w) =>
  w.length > 4 && (w.endsWith('ies') || w.endsWith('ied')) ? w.slice(0, -3) + 'y'
  : w.length > 5 && w.endsWith('ing') ? w.slice(0, -3)
  : w.length > 4 && w.endsWith('ed') ? w.slice(0, -2)
  : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1)
  : w;
const tokens = (s) => norm(s).split(' ').filter((w) => w && !STOP.has(w)).map(stem);

const list = (items) => items.map((i) => `- ${i}`).join('\n');
const links = (ls = []) => ls.map((l) => `[${l.label}](${l.url})`).join(' · ');
const first = (s) => String(s).split(/(?<=\.)\s/)[0];

function buildCards() {
  const cards = [];
  // title counts most, then `keys` (synonyms people type), then the answer text itself.
  // `overview` cards summarise a whole topic (all projects, all jobs...).
  const add = (topic, title, text, keys = '', overview = false) => cards.push({ id: cards.length, topic, title, text, keys, overview });
  const p = personalInfo;

  add('about', `About ${p.name}`, `**${p.name}** is an ${p.title} based in ${p.location}.\n\n${p.bio.join('\n\n')}`,
    'who introduce introduction yourself summary profile background bio himself person overview name profession occupation developer engineer good great talented strengths why hire');
  add('about', 'Location', `Bilal is based in **${p.location}**.`, 'location live lives based located city country hometown origin');
  add('about', 'Availability', `${p.statusPill}. Reach him at [${p.email}](mailto:${p.email}).`,
    'open work available availability hire hiring job opportunity looking freelance full time role recruit');
  const socials = p.socialLinks.filter((s) => !/^(mailto|tel):/.test(s.url));
  add('contact', 'Contact details',
    list([`**Email:** [${p.email}](mailto:${p.email})`, `**Phone:** [${p.phone}](tel:${p.phone.replace(/\s/g, '')})`, `**Location:** ${p.location}`,
      ...socials.map((s) => `**${s.name}:** [${s.url.replace(/^https?:\/\//, '')}](${s.url})`)]),
    'contact reach email mail phone number call whatsapp message touch hire connect social address location', true);
  for (const s of socials) add('contact', `${s.name} profile`, `Bilal's ${s.name}: [${s.url.replace(/^https?:\/\//, '')}](${s.url})`, `${s.name} link profile account channel`);
  const g = p.careerGoals;
  add('goals', 'Career objective', `**Career objective:** ${g.objective}`, 'career objective goal goals aim ambition purpose');
  add('goals', 'Mission', `**Mission:** ${g.mission}`, 'mission purpose');
  add('goals', 'Future vision', `**Future vision:** ${g.vision}`, 'vision future plan plans dream');

  const current = experienceData.find((e) => /present/i.test(e.date));
  if (current) add('experience', 'Current job', `Bilal currently works as **${current.position}** at **${current.company}** (${current.date}).\n${list(current.responsibilities)}`,
    'current job now present currently today');
  add('experience', 'Work experience', `Bilal's roles, newest first:\n${list(experienceData.map((e) => `**${e.position}**, ${e.company} (${e.date})`))}`,
    'experience experiences work worked history job jobs companies company employment career internship internships role roles position', true);
  for (const e of experienceData) {
    add('experience', `${e.position} at ${e.company}`, `**${e.position}** at **${e.company}** (${e.date})\n${list(e.responsibilities)}`,
      `experience work worked job role position ${e.date}`);
  }

  add('education', 'Education', `Bilal's education:\n${list(educationData.map((e) => `**${e.title}** (${e.degree}), ${e.institutionName}, ${e.period}`))}`,
    'education study studied degree degrees qualification qualifications academic school college university background', true);
  for (const e of educationData) {
    const name = e.title && e.title !== e.institutionName ? `${e.title} (${e.degree})` : e.degree; // some entries repeat the school as title
    add('education', `${name} at ${e.institutionName}`,
      `**${name}** at **${e.institutionName}**, ${e.period}.\n${e.summary}\n${list(e.metas.map((m) => `**${m.label}:** ${m.value}`))}`,
      `education study degree ${e.chip || ''} result grade gpa cgpa marks score university college school institute institution campus ${e.period}`);
  }

  add('projects', 'Projects', `Bilal has built ${projectsData.length} projects:\n${list(projectsData.map((x) => `**${x.title}**: ${x.subtitle}`))}`,
    'project projects built build portfolio work apps applications made developed created', true);
  for (const c of projectCategories.filter((c) => c.key !== 'all')) {
    const inCat = projectsData.filter((x) => x.categories.includes(c.key));
    add('projects', `${c.label} projects`, `**${c.label}** projects:\n${list(inCat.map((x) => `**${x.title}**: ${first(x.description)}`))}`,
      `${c.label} ${c.key === 'ai' ? 'artificial intelligence ml machine learning deep learning' : ''} project projects category`, true);
  }
  for (const x of projectsData) {
    add('projects', x.title,
      [`**${x.title}**: ${x.subtitle}`, x.description, `**Stack:** ${x.tags.join(', ')}`, `**Key features:**\n${list(x.features)}`,
        `**Architecture:** ${x.architectureDiagram}`, x.links?.length ? `**Links:** ${links(x.links)} · [Case study](/projects/${x.id})` : `[Case study](/projects/${x.id})`]
        .join('\n\n'),
      `${x.id} project built ${x.badge || ''} ${x.dateBadge || ''} ${x.categories.join(' ')} ${x.problemStatement} ${x.solution} ${x.challenges} ${x.lessonsLearned}`);
  }

  add('skills', 'Technical skills', `Bilal's technical skills:\n${list(skillsData.map((c) => `**${c.category}:** ${c.skills.map((s) => s.name).join(', ')}`))}`,
    'skill skills stack tech technologies technology tools languages frameworks expertise know proficient core', true);
  for (const c of skillsData) {
    add('skills', `${c.category} skills`, `**${c.category}:** ${c.skills.map((s) => s.name).join(', ')}`,
      `skill skills ${c.category === 'AI / ML' ? 'ai ml machine learning artificial intelligence deep learning' : ''} stack tools`);
  }
  add('skills', 'Soft skills', `Bilal's soft skills:\n${list(softSkills.map((s) => `**${s.title}:** ${s.desc}`))}`,
    'soft skill skills leadership communication teamwork management personality strengths');

  add('awards', 'Awards & honors', `Bilal's awards and honors:\n${list(awardsData.map((a) => `**${a.title}**, ${a.org}`))}`,
    'award awards honor honors achievement achievements prize won win winner competition competitions hackathon', true);
  for (const a of awardsData) add('awards', a.title, `**${a.title}** (${a.org})\n${a.description}`, `award achievement ${a.badge || ''} won`);

  add('certificates', 'Certifications', `Bilal's certifications:\n${list(certificatesData.map((c) => `**${c.title}**, ${c.issuer} (${c.date})`))}`,
    'certificate certificates certification certifications certified course courses credential credentials license', true);
  for (const c of certificatesData) {
    add('certificates', c.title, `**${c.title}**, ${c.issuer} (${c.date})\n${c.details}${c.link ? `\n[${c.linkLabel || 'View credential'}](${c.link})` : ''}`, 'certificate certification course credential');
  }

  add('volunteer', 'Volunteering', `Bilal's volunteer work:\n${list(volunteerData.map((v) => `**${v.role}**, ${v.organization} (${v.date})`))}`,
    'volunteer volunteering community social service society societies charity', true);
  for (const v of volunteerData) add('volunteer', `${v.role} at ${v.organization}`, `**${v.role}** at **${v.organization}** (${v.date})\n${v.description}`, `volunteer volunteering ${v.date}`);

  return cards;
}

function edits(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

let index = null;
function getIndex() {
  if (index) return index;
  const cards = buildCards();
  const docs = cards.map((c) => {
    const tf = new Map();
    const bump = (s, w) => tokens(s).forEach((t) => tf.set(t, (tf.get(t) || 0) + w));
    bump(c.title, 3);
    bump(c.keys, 2);
    bump(c.text, 1);
    return { tf, len: [...tf.values()].reduce((a, b) => a + b, 0) };
  });
  const df = new Map();
  docs.forEach((d) => d.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));
  const avg = docs.reduce((a, d) => a + d.len, 0) / docs.length;
  // skill names as phrases ("next js", "c++", "spring boot") for yes/no "does he know X" questions
  const skills = skillsData
    .flatMap((c) => c.skills.map((s) => {
      const full = norm(s.name);
      const phrases = [...new Set([full, norm(s.name.split(/ - | \(/)[0]), full.replace(/ js$/, '')])].filter((x) => x.length > 1 && !STOP.has(x));
      return { name: s.name, category: c.category, phrases };
    }))
    .sort((a, b) => Math.max(...b.phrases.map((x) => x.length)) - Math.max(...a.phrases.map((x) => x.length)));
  index = { cards, docs, df, avg, vocab: [...df.keys()], skills };
  return index;
}

function score(idx, terms) {
  const N = idx.docs.length;
  return idx.docs.map((d, i) => {
    let s = 0;
    for (const t of terms) {
      const f = d.tf.get(t);
      if (!f) continue;
      const idf = Math.log(1 + (N - idx.df.get(t) + 0.5) / (idx.df.get(t) + 0.5));
      s += (idf * f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (d.len / idx.avg)));
    }
    return { card: idx.cards[i], s };
  }).sort((a, b) => b.s - a.s);
}

const SMALL_TALK = [
  [/^(hi|hello|hey|salam|assalam|aoa|good (morning|afternoon|evening))\b/, "Hi! 👋 Ask me anything about Bilal: his **projects**, **experience**, **skills**, **education**, **awards** or **contact details**."],
  [/^(thanks|thank you|thx|great|nice|awesome|cool)\b/, "You're welcome! Anything else you'd like to know about Bilal?"],
  [/^(bye|goodbye|see you)\b/, `Goodbye! You can always reach Bilal at [${personalInfo.email}](mailto:${personalInfo.email}).`],
  [/^(who are you|what are you|what can you do|help)\b/, "I'm Bilal's portfolio assistant. I answer from his portfolio data: projects, work experience, skills, education, awards, certificates, volunteering and contact details."],
];
const INTENTS = [
  [/\bwhere\b.*\b(from|live|lives|based|located|stay)\b|\bhometown\b/, 'Location'],
  [/\b(what is|whats) (his|your) name\b|\bwho is (he|this)\b/, `About ${personalInfo.name}`],
  [/\bwhat (does|do) he do\b/, `About ${personalInfo.name}`],
];
const SKILL_WORDS = new Set('know knows use uses used using familiar experience experienced skill skilled proficient work with worked works expert good'.split(' ').map(stem));
const SKILL_QUESTION = /\b(know|knows|use|uses|used|using|familiar|experience|experienced|skill|skilled|proficient|work with|worked with|works with|expert|can he|does he)\b/;

// Returns { text, cardId }. Pass the previous cardId so "what stack does it use?" refers back to it.
export function askPortfolio(question, lastCardId = null) {
  const q = norm(question);
  if (!q) return { text: 'Ask me anything about Bilal.', cardId: lastCardId };
  for (const [re, text] of SMALL_TALK) if (re.test(q) && q.split(' ').length <= 4) return { text, cardId: lastCardId };

  const idx = getIndex();
  for (const [re, title] of INTENTS) {
    const card = re.test(q) && idx.cards.find((c) => c.title === title);
    if (card) return { text: card.text, cardId: card.id };
  }
  let terms = tokens(question).map((t) => {
    if (idx.df.has(t) || t.length < 4) return t;
    const max = t.length >= 7 ? 2 : 1; // typo tolerance: "nuerohire", "experiance"
    let best = t, bestD = max + 1;
    for (const v of idx.vocab) {
      const d = edits(t, v, max);
      if (d < bestD) { best = v; bestD = d; }
    }
    return best;
  });
  const last = lastCardId != null ? idx.cards[lastCardId] : null;
  if (last && q.split(' ').some((w) => FOLLOW_UP.has(w))) terms = [...terms, ...tokens(last.title)];

  // "does he know Docker?" -> a direct yes, with where he used it
  const has = (text, phrase) => ` ${text} `.includes(` ${phrase} `) || (phrase.length > 3 && text.replace(/ /g, '').includes(phrase.replace(/ /g, '')));
  const skill = SKILL_QUESTION.test(q) && idx.skills.find((s) => s.phrases.some((ph) => has(q, ph)));
  if (skill) {
    const used = projectsData.filter((x) => x.tags.some((t) => skill.phrases.some((ph) => ` ${norm(t)} `.includes(` ${ph} `))));
    const text = `Yes, **${skill.name}** is one of Bilal's ${skill.category} skills.${used.length ? `\nProjects using it:\n${list(used.map((x) => `**${x.title}**`))}` : ''}`;
    return { text, cardId: used.length === 1 ? idx.cards.find((c) => c.title === used[0].title)?.id ?? lastCardId : lastCardId };
  }

  // "does he know Kubernetes?" with a tool that appears nowhere in the data: say so instead of guessing
  if (SKILL_QUESTION.test(q)) {
    const unknown = norm(question).split(' ').find((w) => w.length > 2 && !STOP.has(w) && !SKILL_WORDS.has(stem(w)) && !idx.df.has(stem(w)));
    const specific = terms.some((t) => !SKILL_WORDS.has(t) && t !== stem(unknown || '') && idx.df.get(t) < 4);
    if (unknown && !specific) {
      return { text: `I don't see **${unknown}** anywhere in Bilal's portfolio. ${idx.cards.find((c) => c.title === 'Technical skills').text}`, cardId: lastCardId };
    }
  }

  const ranked = score(idx, terms);
  // a general question ("what are his skills?") should get the topic summary, not one item from it
  let top = ranked[0];
  const summary = top && !top.card.overview && ranked.find((r) => r.card.overview && r.card.topic === top.card.topic);
  if (summary && summary.s >= top.s * 0.75) top = summary;
  if (!terms.length || !top || top.s < 2.2) {
    return {
      text: `I couldn't find that in Bilal's portfolio. Try asking about his **projects**, **work experience**, **skills**, **education**, **awards** or **contact details**, or email him at [${personalInfo.email}](mailto:${personalInfo.email}).`,
      cardId: lastCardId,
    };
  }
  // a second card only when it is nearly as relevant ("NeuroHire and NeuroSecure", "email and phone")
  const second = ranked.find((r) => r !== top);
  const both = second && second.s >= top.s * 0.85 && !(top.card.overview && second.card.topic === top.card.topic) && !second.card.overview;
  return { text: both ? `${top.card.text}\n\n${second.card.text}` : top.card.text, cardId: top.card.id };
}
