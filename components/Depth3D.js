'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Foreground depth: 3D scroll reveals (desktop) or scroll-scrubbed 3D swings (touch), pointer tilt
// with glare on cards, and hero layer parallax. Uses the individual `rotate`/`translate` properties
// so existing hover `transform`s on cards keep working.

const CARDS = '.experience-card, .edu-card';
const REVEAL = `[data-aos], .section-title-container, .skills-orbit, .edu-path, ${CARDS}`;
const TILT = `${CARDS}, .hero-image-wrapper`;

export default function Depth3D() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('fx3d');
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    // touch: let the compositor scrub card swings with the scroll position where supported
    const swing = !fine && CSS.supports('animation-timeline: view()');

    // --- 3D scroll reveal ---
    const io = new IntersectionObserver((entries) => {
      let i = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target;
        io.unobserve(el);
        const delay = Number(el.dataset.aosDelay || 0) + i++ * 70;
        el.style.setProperty('--d', `${delay}ms`);
        el.classList.add('in-view');
        // hand transform back to the element's own CSS (hover lifts etc.) once the 1s reveal ends
        setTimeout(() => el.classList.remove('reveal-3d', 'in-view'), delay + 1100);
      }
      // starts just before an element enters the view, so content is never late
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });

    for (const el of document.querySelectorAll(REVEAL)) {
      // skip nested targets (parent already animates) and anything on screen at load (no flash)
      if (el.parentElement?.closest('.reveal-3d, .swing3d')) continue;
      if (el.getBoundingClientRect().top < window.innerHeight * 0.85) continue;
      if (swing && el.matches(CARDS)) {
        el.classList.add('swing3d');
      } else {
        el.classList.add('reveal-3d');
        io.observe(el);
      }
    }

    // --- pointer tilt + glare + hero parallax (fine pointers only) ---
    if (!fine) return () => io.disconnect();
    const live = new Map(); // el -> { x, y, tx, ty }
    let hovered = null, raf = 0, px = 0, py = 0;
    const heroLayers = [...document.querySelectorAll('.hero-content, .hero-image-container')];
    const hero = { x: 0, y: 0, tx: 0, ty: 0 };

    const tick = () => {
      raf = 0;
      let busy = false;
      for (const [el, s] of live) {
        if (el === hovered) {
          const r = el.getBoundingClientRect();
          s.tx = (px - r.left) / r.width - 0.5;
          s.ty = (py - r.top) / r.height - 0.5;
        } else {
          s.tx = s.ty = 0;
        }
        s.x += (s.tx - s.x) * 0.14;
        s.y += (s.ty - s.y) * 0.14;
        const ang = Math.hypot(s.x, s.y) * 8;
        if (ang < 0.05 && el !== hovered) {
          el.style.rotate = el.style.willChange = '';
          live.delete(el);
          continue;
        }
        el.style.rotate = `${-s.y} ${s.x} 0 ${ang}deg`;
        el.style.setProperty('--gx', `${(s.x + 0.5) * 100}%`);
        el.style.setProperty('--gy', `${(s.y + 0.5) * 100}%`);
        busy = true;
      }
      hero.x += (hero.tx - hero.x) * 0.08;
      hero.y += (hero.ty - hero.y) * 0.08;
      heroLayers.forEach((el, i) => {
        const k = i === 0 ? -8 : 14;
        el.style.translate = `${hero.x * k}px ${hero.y * k}px`;
      });
      if (Math.abs(hero.tx - hero.x) + Math.abs(hero.ty - hero.y) > 0.001) busy = true;
      if (busy) raf = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      px = e.clientX;
      py = e.clientY;
      const el = e.target.closest?.(TILT) || null;
      if (el !== hovered) {
        hovered?.classList.remove('tilting');
        el?.classList.add('tilting');
      }
      if (el && !live.has(el)) {
        const parent = el.parentElement;
        if (parent && getComputedStyle(parent).perspective === 'none') parent.style.perspective = '1100px';
        if (!el.querySelector(':scope > .glare3d') && !el.matches('.hero-image-wrapper')) {
          if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
          el.insertAdjacentHTML('beforeend', '<span class="glare3d" aria-hidden="true"></span>');
        }
        el.style.willChange = 'rotate';
        live.set(el, { x: 0, y: 0, tx: 0, ty: 0 });
      }
      hovered = el;
      if (heroLayers.length && window.scrollY < window.innerHeight) {
        hero.tx = px / window.innerWidth - 0.5;
        hero.ty = py / window.innerHeight - 0.5;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    document.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      io.disconnect();
      document.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return null;
}
