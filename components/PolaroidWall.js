'use client';

import { useEffect, useRef, useState } from 'react';

const LABELS = { competitions: 'Competitions', internships: 'Internships', university: 'University', professional: 'Professional', leadership: 'Leadership', memories: 'Memories' };
const BULB_COLORS = ['#fbbf24', '#f472b6', '#67e8f9', '#a78bfa'];
const SAG = 54; // how far each string droops at its middle, px
const pegY = (x) => 14 + SAG * (1 - (2 * x - 1) ** 2); // the string's curve: same parabola the SVG path draws

function usePerRow() {
  const [n, setN] = useState(5);
  useEffect(() => {
    const pick = () => setN(innerWidth < 560 ? 2 : innerWidth < 860 ? 3 : innerWidth < 1200 ? 4 : 5);
    pick();
    addEventListener('resize', pick);
    return () => removeEventListener('resize', pick);
  }, []);
  return n;
}

// Polaroids clipped to strings of fairy lights, swaying gently. Filters re-hang them; a click opens the photo.
export default function PolaroidWall({ items }) {
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null); // index into `list`
  const perRow = usePerRow();

  const cats = Object.keys(LABELS).filter((k) => items.some((it) => it.category === k));
  const list = filter === 'all' ? items : items.filter((it) => it.category === filter);
  const rows = [];
  for (let i = 0; i < list.length; i += perRow) rows.push(list.slice(i, i + perRow));

  return (
    <section className="pw">
      <header className="pw-head">
        <p className="pw-kicker">Gallery · {items.length} moments</p>
        <h1 className="pw-title">
          Moments <span>&amp; memories</span>
        </h1>
        <p className="pw-sub">University milestones, hackathon wins, internships and the people along the way. Tap any photo to open it.</p>
        <div className="pw-filters" aria-label="Filter photos">
          {['all', ...cats].map((k) => (
            <button key={k} type="button" className={`pw-chip ${filter === k ? 'is-on' : ''}`} aria-pressed={filter === k} onClick={() => setFilter(k)}>
              {k === 'all' ? 'All' : LABELS[k]}
              <em>{k === 'all' ? items.length : items.filter((it) => it.category === k).length}</em>
            </button>
          ))}
        </div>
      </header>

      {/* keyed so changing the filter (or row size) hangs the photos again with the drop-in animation */}
      <div className="pw-lines" key={`${filter}-${perRow}`}>
        {rows.map((row, r) => {
          const k = row.length;
          const bulbs = Array.from({ length: 3 * k - 1 }, (_, j) => (j + 1) / (3 * k));
          return (
            <div className="pw-line" key={r} style={{ '--k': k }}>
              <svg className="pw-string" viewBox="0 0 1000 140" preserveAspectRatio="none" aria-hidden="true">
                <path d={`M0 14 Q500 ${14 + 2 * SAG} 1000 14`} />
              </svg>
              {bulbs.map((x, j) => (
                <i
                  key={j}
                  className="pw-bulb"
                  aria-hidden="true"
                  style={{ '--x': `${x * 100}%`, '--y': `${pegY(x)}px`, '--c': BULB_COLORS[(j + r) % 4], '--t': `${2.2 + ((j * 7 + r) % 5) * 0.45}s`, '--d': `${-((j * 3 + r * 5) % 7) * 0.4}s` }}
                ></i>
              ))}
              {row.map((it, i) => {
                const n = r * perRow + i; // position in the filtered list
                const x = (i + 0.5) / k;
                return (
                  <div key={it.id} className="pw-cell" style={{ '--y': `${pegY(x)}px`, '--n': n }}>
                    <button
                      type="button"
                      className="polaroid"
                      onClick={() => setOpen(n)}
                      aria-label={`Open photo: ${it.title}`}
                      style={{ '--r': `${((n * 37) % 7) - 3}deg`, '--sway': `${3.2 + (n % 4) * 0.6}s`, '--d': `${-(n % 5) * 0.7}s` }}
                    >
                      <span className="polaroid-peg" aria-hidden="true"></span>
                      <span className="polaroid-photo">
                        {it.video ? <video src={it.src} poster={it.poster} muted playsInline preload={it.poster ? 'none' : 'metadata'}></video> : <img src={it.src} alt="" loading="lazy" />}
                        {it.video && <i className="fas fa-play polaroid-play" aria-hidden="true"></i>}
                      </span>
                      <span className="polaroid-caption">{it.title}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {open !== null && list[open] && (
        <Lightbox
          item={list[open]}
          pos={open}
          total={list.length}
          onClose={() => setOpen(null)}
          onStep={(d) => setOpen((i) => (i + d + list.length) % list.length)}
        />
      )}
    </section>
  );
}

function Lightbox({ item, pos, total, onClose, onStep }) {
  const closeRef = useRef(null);
  const handlers = useRef(null);
  handlers.current = { onClose, onStep }; // latest callbacks, so the effect below runs once per opening
  useEffect(() => {
    const opener = document.activeElement;
    const key = (e) => {
      if (e.key === 'Escape') handlers.current.onClose();
      if (e.key === 'ArrowLeft') handlers.current.onStep(-1);
      if (e.key === 'ArrowRight') handlers.current.onStep(1);
    };
    addEventListener('keydown', key);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      removeEventListener('keydown', key);
      document.body.style.overflow = overflow;
      opener?.focus?.(); // back to the polaroid that opened it
    };
  }, []);

  return (
    <div className="pw-lb" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <figure className="pw-lb-card" key={item.id} onClick={(e) => e.stopPropagation()}>
        {item.video ? <video src={item.full} controls autoPlay playsInline></video> : <img src={item.full} alt={item.title} />}
        <figcaption>
          {item.title}
          <small>
            {pos + 1} / {total}
          </small>
        </figcaption>
      </figure>
      <button ref={closeRef} type="button" className="pw-lb-close" onClick={onClose} aria-label="Close">
        <i className="fas fa-xmark" aria-hidden="true"></i>
      </button>
      <button type="button" className="pw-lb-nav is-prev" onClick={(e) => { e.stopPropagation(); onStep(-1); }} aria-label="Previous photo">
        <i className="fas fa-chevron-left" aria-hidden="true"></i>
      </button>
      <button type="button" className="pw-lb-nav is-next" onClick={(e) => { e.stopPropagation(); onStep(1); }} aria-label="Next photo">
        <i className="fas fa-chevron-right" aria-hidden="true"></i>
      </button>
    </div>
  );
}
