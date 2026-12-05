'use client';

import { useEffect, useRef, useState } from 'react';
import { skillsData } from '@/data/skills';

const skills = skillsData.flatMap((c, cat) => c.skills.map((s) => ({ ...s, cat })));
const CYCLE_MS = 3200;

// Skill tags on a fibonacci sphere. Picking a category (or the auto-tour) turns the globe until that
// category faces the viewer and lights its tags. Each frame writes translate3d; the browser's own
// 3D perspective handles depth. Drag to spin.
export default function SkillsGlobe() {
  const ref = useRef(null);
  const activeRef = useRef(0);
  const userAt = useRef(-Infinity); // last interaction; the tour waits 8s after one
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);

  const pick = (i) => {
    userAt.current = performance.now();
    setAuto(false);
    setActive(i);
  };

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const tags = [...box.querySelectorAll('.globe-tag')];
    const n = tags.length;
    const pts = tags.map((_, i) => {
      const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), phi = i * 2.399963;
      return [Math.cos(phi) * r, y, Math.sin(phi) * r];
    });
    const v = { x: 0, y: 0.002 };
    let raf = 0, visible = false, drag = null;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // rotate every point by `ang` around the unit axis (kx, ky, kz)  (Rodrigues)
    const turn = (kx, ky, kz, ang) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      for (const p of pts) {
        const [x, y, z] = p, d = (kx * x + ky * y + kz * z) * (1 - c);
        p[0] = x * c + (ky * z - kz * y) * s + kx * d;
        p[1] = y * c + (kz * x - kx * z) * s + ky * d;
        p[2] = z * c + (kx * y - ky * x) * s + kz * d;
      }
    };
    // ease the active category's centre toward the viewer
    const face = (rate) => {
      let cx = 0, cy = 0, cz = 0;
      skills.forEach((s, i) => {
        if (s.cat === activeRef.current) { cx += pts[i][0]; cy += pts[i][1]; cz += pts[i][2]; }
      });
      const len = Math.hypot(cx, cy, cz);
      if (!len) return;
      const ax = cy / len, ay = -cx / len, sn = Math.hypot(ax, ay);   // axis = centre x (0,0,1)
      if (sn < 1e-4) return;
      turn(ax / sn, ay / sn, 0, Math.atan2(sn, cz / len) * rate);
    };
    const render = () => {
      const R = box.clientWidth * (box.clientWidth < 500 ? 0.32 : 0.38);
      tags.forEach((el, i) => {
        const [x, y, z] = pts[i];
        const on = skills[i].cat === activeRef.current;
        el.style.transform = `translate3d(${(x * R).toFixed(1)}px, ${(y * R).toFixed(1)}px, ${(z * R).toFixed(1)}px) scale(${on ? 1.12 : 0.92})`;
        el.style.opacity = ((0.25 + (z + 1) * 0.375) * (on ? 1 : 0.35)).toFixed(2);
      });
    };
    const loop = () => {
      if (!drag) {
        v.x *= 0.94;
        v.y += (0.002 - v.y) * 0.04;
        face(0.05);
      }
      turn(1, 0, 0, v.x);
      turn(0, 1, 0, v.y);
      render();
      raf = visible ? requestAnimationFrame(loop) : 0;
    };

    face(1);
    render();
    if (still) {
      // reduced motion: jump straight to the picked category, no spinning
      const id = setInterval(() => { face(1); render(); }, 250);
      return () => clearInterval(id);
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(box);

    // auto-tour through the categories while visible; resumes 8s after the visitor last picked one
    const tour = setInterval(() => {
      if (!visible) return;
      if (performance.now() - userAt.current < 8000) return;
      setAuto(true);
      setActive((a) => (a + 1) % skillsData.length);
    }, CYCLE_MS);

    const down = (e) => {
      drag = { x: e.clientX, y: e.clientY };
      userAt.current = performance.now();
      box.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (!drag) return;
      v.y = (e.clientX - drag.x) * 0.006;
      v.x = -(e.clientY - drag.y) * 0.006;
      drag = { x: e.clientX, y: e.clientY };
      userAt.current = performance.now();
    };
    const up = () => { drag = null; };
    box.addEventListener('pointerdown', down);
    box.addEventListener('pointermove', move);
    box.addEventListener('pointerup', up);
    box.addEventListener('pointercancel', up);

    return () => {
      io.disconnect();
      clearInterval(tour);
      cancelAnimationFrame(raf);
      box.removeEventListener('pointerdown', down);
      box.removeEventListener('pointermove', move);
      box.removeEventListener('pointerup', up);
      box.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
    <div className="skills-orbit">
      <div className="skill-cats" role="tablist" aria-label="Skill categories">
        {skillsData.map((c, i) => (
          <button
            key={c.category}
            type="button"
            role="tab"
            aria-selected={active === i}
            className={`skill-cat ${active === i ? 'on' : ''} ${active === i && auto ? 'auto' : ''}`}
            onClick={() => pick(i)}
            onMouseEnter={() => pick(i)}
            onFocus={() => pick(i)}
          >
            <span className={`skill-cat-icon ${c.accentClass}`}>
              <i className={c.icon}></i>
            </span>
            <span className="skill-cat-name">{c.category}</span>
            <span className="skill-cat-count">{c.skills.length}</span>
          </button>
        ))}
      </div>

      <div className="skills-globe" ref={ref} aria-label={`${skillsData[active].category} skills`}>
        <div className="globe-core" aria-hidden="true">
          <i></i>
          <i></i>
        </div>
        {skills.map((s) => (
          <span className={`globe-tag ${s.cat === active ? 'on' : ''}`} key={s.name} style={{ '--c': s.color }}>
            <i className={s.icon} aria-hidden="true"></i>
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}
