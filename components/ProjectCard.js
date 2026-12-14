'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { skillsData } from '@/data/skills';
import Cat3D from '@/components/Cat3D';

// stack logos: the Skills section's own icons first, then fitting icons for model/concept names
const SKILLS = skillsData.flatMap((c) => c.skills);
const FALLBACK = [
  [/typescript/i, 'fas fa-code', '#3178c6'],
  [/cloudinary/i, 'fas fa-cloud', '#5b8def'],
  [/woocommerce/i, 'fas fa-cart-shopping', '#b07aa8'],
  [/commerce/i, 'fas fa-store', '#22d3ee'],
  [/mern/i, 'fab fa-node-js', '#339933'],
  [/python/i, 'fab fa-python', '#3776ab'],
  [/resnet|lstm|attention|transformer|flan|gpt/i, 'fas fa-brain', '#a78bfa'],
  [/nlp/i, 'fas fa-language', '#60a5fa'],
  [/url/i, 'fas fa-link', '#34d399'],
  [/ui\/ux|design/i, 'fas fa-pen-ruler', '#f472b6'],
  [/prototyp/i, 'fas fa-hand-pointer', '#22d3ee'],
];
const chipIcon = (tag) => {
  const s = SKILLS.find((k) => k.name === tag || k.name.startsWith(`${tag} `));
  if (s) return { icon: s.icon, color: s.color };
  const f = FALLBACK.find(([re]) => re.test(tag));
  return f ? { icon: f[1], color: f[2] } : null;
};

const EASE = [0.16, 1, 0.3, 1];
const pad = (n) => String(n).padStart(2, '0');

// One card of the project deck. Cards stick near the top and pile up as you scroll:
// each one shrinks and dims while the next slides over it, and its picture settles into the frame.
export default function ProjectCard({ project, index, total, progress }) {
  const slot = useRef(null);
  const [name] = project.title.split(/\s[-–]\s/);
  const tags = (project.tags || []).filter((t) => !/^freelance/i.test(t)).slice(0, 5);
  const links = project.links || [];
  const live = links.some((l) => /live/i.test(l.label));
  const site = links.find((l) => /live|prototype/i.test(l.label));
  const host = site ? new URL(site.url).hostname.replace(/^www\./, '') : '';
  const details = `/projects/${project.id}`;

  const start = index / total;
  const scale = useTransform(progress, [start, 1], [1, 1 - (total - 1 - index) * 0.03]);
  // the last card has nothing stacking over it, so it never dims
  const shade = useTransform(progress, [start, start + 1.5 / total], [0, index === total - 1 ? 0 : 0.45]);
  const { scrollYProgress: arrive } = useScroll({ target: slot, offset: ['start end', 'start start'] });
  // settle before the card sticks (it stops ~100-230px below the top, so progress never reaches 1)
  const zoom = useTransform(arrive, [0, 0.7], [1.22, 1]);

  const rise = (delay) => ({
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.4 },
    transition: { duration: 0.7, delay, ease: EASE },
  });

  return (
    <div className="deck-slot" ref={slot} style={{ '--i': index }}>
      <motion.article className="deck-card" style={{ scale, '--accent': project.accent || '#38bdf8' }}>
        <motion.span className="deck-shade" style={{ opacity: shade }} aria-hidden="true" />

        <div className="deck-text">
          <span className="deck-mark" aria-hidden="true">
            &lt;/&gt;
          </span>
          <motion.div className="deck-top" {...rise(0)}>
            <span className="deck-num">{pad(index + 1)}</span>
            <span className="deck-total">/ {pad(total)}</span>
            <span className="deck-badge">
              {project.badge}
              {live && <em className="deck-live">Live</em>}
            </span>
          </motion.div>

          {/* glossy icon tile + name + one-line pitch (the GitHub README project card) */}
          <div className="deck-head">
            <motion.span className="deck-tile" aria-hidden="true" {...rise(0.02)}>
              <i className={project.icon}></i>
            </motion.span>
            <div className="deck-head-text">
              {/* the heading watches the viewport; its clipped line slides up (a clipped child can never "be in view") */}
              <motion.h3 className="deck-title" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.5 }}>
                <motion.span
                  variants={{ hidden: { y: '110%' }, show: { y: 0 } }}
                  transition={{ duration: 0.9, delay: 0.05, ease: EASE }}
                >
                  <Link href={details}>{name}</Link>
                </motion.span>
              </motion.h3>
              {project.subtitle && (
                <motion.p className="deck-sub" {...rise(0.08)}>
                  {project.subtitle}
                </motion.p>
              )}
            </div>
          </div>

          <motion.p className="deck-desc" {...rise(0.12)}>{project.description}</motion.p>

          <motion.ul className="deck-stack" {...rise(0.2)}>
            {tags.map((t) => {
              const ic = chipIcon(t);
              return (
                <li key={t}>
                  {ic && <i className={ic.icon} style={{ color: ic.color }} aria-hidden="true"></i>}
                  {t}
                </li>
              );
            })}
          </motion.ul>

          <motion.div className="deck-actions" {...rise(0.28)}>
            {links.map((l) => (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`deck-btn ${/live|demo|prototype/i.test(l.label) ? 'is-primary' : ''}`}
              >
                <i className={l.icon} aria-hidden="true"></i> {l.label}
              </a>
            ))}
            <Link href={details} className="deck-more">
              Case study <span aria-hidden="true"><i className="fas fa-arrow-right"></i></span>
            </Link>
          </motion.div>
        </div>

        <Link href={details} className="deck-visual" aria-label={`${name}: open case study`}>
          {project.browserFrame && (
            <span className="deck-bar" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
              <em>{host}</em>
            </span>
          )}
          <span className="deck-img">
            <motion.img src={project.image} alt={`${name} preview`} loading="lazy" style={{ scale: zoom }} />
          </span>
          <span className="deck-cta" aria-hidden="true">
            <i className="fas fa-arrow-up-right-from-square"></i>
          </span>
        </Link>
      </motion.article>
      {/* one coder cat keeps watch over the deck */}
      {index === 0 && <Cat3D fur="orange" look="hacker" className="deck-cat3d" />}
    </div>
  );
}
