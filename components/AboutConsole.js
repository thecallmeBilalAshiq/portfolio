'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export const PROMPT = (
  <>
    bilal@lahore<b> ~ $</b>
  </>
);
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// A shell session that types itself out when scrolled into view. Every line stays in the layout
// (hidden until reached), so the panel never changes height while typing.
// children: content shown at the top of the window before the typed session (the neofetch screen)
export function Terminal({ steps, children }) {
  const ref = useRef(null);
  const total = steps.length;
  const [st, setSt] = useState({ step: total, chars: 0, lines: 0 }); // server HTML: the whole session

  useEffect(() => {
    const el = ref.current;
    if (reduced() || el.getBoundingClientRect().top < window.innerHeight * 0.6) return; // already on screen: leave it typed
    setSt({ step: 0, chars: 0, lines: 0 });
    let timer = 0;
    let cancelled = false;
    const play = () => {
      let step = 0, chars = 0, lines = 0;
      const tick = () => {
        if (cancelled) return;
        const s = steps[step];
        if (!s) return setSt({ step: total, chars: 0, lines: 0 });
        if (chars < s.cmd.length) {
          chars++;
          timer = setTimeout(tick, 30 + Math.random() * 45); // uneven, like real typing
        } else if (lines < s.out.length) {
          lines++;
          timer = setTimeout(tick, lines === 1 ? 240 : 90);
        } else {
          step++;
          chars = lines = 0;
          timer = setTimeout(tick, 420);
        }
        setSt({ step, chars, lines });
      };
      timer = setTimeout(tick, 400);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        io.disconnect();
        play();
      }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      clearTimeout(timer);
    };
  }, [steps, total]);

  const done = st.step >= total;
  return (
    <div className="term" ref={ref}>
      <div className="term-bar">
        <span className="term-dots" aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
        </span>
        <span className="term-title">bilal@lahore: ~ — zsh</span>
      </div>

      {children}

      {/* readers get the whole session at once; the animated copy is visual only */}
      <div className="sr-only">
        {steps.map((s) => (
          <p key={s.cmd}>
            {s.cmd}: {s.out.join(' ')}
          </p>
        ))}
      </div>

      <div className="term-body" aria-hidden="true">
        {steps.map((s, i) => {
          const state = i < st.step ? 'done' : i === st.step ? 'current' : 'pending';
          const typed = state === 'done' ? s.cmd.length : state === 'current' ? st.chars : 0;
          const shown = state === 'done' ? s.out.length : state === 'current' ? st.lines : 0;
          const typing = state === 'current' && shown === 0;
          return (
            <div key={s.cmd} className={`term-step ${state === 'pending' ? 'is-pending' : ''}`}>
              <p className="term-cmd">
                <span className="term-prompt">{PROMPT}</span> {s.cmd.slice(0, typed)}
                {typing && <i className="term-caret"></i>}
                <span className="term-ghost">{s.cmd.slice(typed)}</span>
              </p>
              {s.out.map((line, j) => (
                <p key={j} className={`term-out ${s.kind === 'log' ? 'is-log' : ''} ${j >= shown ? 'is-pending' : ''}`}>
                  {s.kind === 'log' ? (
                    <>
                      <span className="term-hash">{line.slice(0, 7)}</span>
                      {line.slice(7)}
                    </>
                  ) : (
                    line
                  )}
                </p>
              ))}
              {s.contact && (
                <Link href="/contact" tabIndex={shown < s.out.length ? -1 : 0} className={`term-connect ${shown < s.out.length ? 'is-pending' : ''}`}>
                  Connect <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </Link>
              )}
            </div>
          );
        })}
        <p className={`term-cmd ${done ? '' : 'is-pending'}`}>
          <span className="term-prompt">{PROMPT}</span> <i className="term-caret"></i>
        </p>
      </div>
    </div>
  );
}

// Live counts from the data, counting up once when they scroll into view.
export function Telemetry({ stats }) {
  const ref = useRef(null);
  const [k, setK] = useState(1); // server HTML: final numbers

  useEffect(() => {
    const el = ref.current;
    if (reduced() || el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
    setK(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const frame = (t) => {
        const p = Math.min(1, (t - t0) / 1400);
        setK(1 - (1 - p) ** 3);
        if (p < 1) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }, { threshold: 0.2 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <ul className="tele" ref={ref}>
      {stats.map((s, i) => (
        <li key={s.code} className="tele-item" style={{ '--c': s.color, '--i': i }}>
          <span className="tele-code">
            SYS.{s.code}
            <i className={s.icon} aria-hidden="true"></i>
          </span>
          <strong className="tele-num">{String(Math.round(s.value * k)).padStart(2, '0')}</strong>
          <span className="tele-label">{s.label}</span>
        </li>
      ))}
    </ul>
  );
}
