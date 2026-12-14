'use client';

import { useEffect, useState } from 'react';
import SectionTitle from '@/components/SectionTitle';
import Cat3D from '@/components/Cat3D';
import { personalInfo as p } from '@/data/personal';

const EMAIL = p.email;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUBJECTS = ['💼 Job opportunity', '🚀 Project idea', '🤝 Collaboration', '☕ Just saying hi'];
const external = (url) => (url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

// Lahore time, filled on the client so server and browser HTML match.
function useLahoreTime() {
  const [time, setTime] = useState('--:--');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit' });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);
  return time;
}

// Contact as a comms console: a 3D stage (the comms cat on a holo pad, contact channels orbiting it) and a
// terminal-style form with a signal meter and one-tap subjects. No backend: the message is handed to the
// visitor's own email app, and the cat meows when it goes.
export default function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(0); // bumps on each send, so the log replays
  const [copied, setCopied] = useState(false);
  const time = useLahoreTime();

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const filled = [form.name.trim(), EMAIL_RE.test(form.email), form.subject.trim(), form.message.trim()].filter(Boolean).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    const body = `${form.message}\n\n— ${form.name} (${form.email})`;
    setSent((n) => n + 1);
    // let the transmission log play before the mail app takes focus
    setTimeout(() => {
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;
    }, 900);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section id="contact" className="section">
      <div className="container">
        <SectionTitle
          title="Get In Touch"
          description="Have a project proposal, engineering inquiry, or potential collaboration? My inbox is always open."
        />

        <div className="about-console comms">
          {/* stage: the comms cat on a holo pad, every channel orbiting it (hover pauses the orbit) */}
          <div className="idc stage">
            <div className="idc-top">
              <span>Comms · Uplink</span>
              <span className="idc-live">Online · {time} PKT</span>
            </div>
            <div className="stage-scene">
              <i className="stage-pad" aria-hidden="true"></i>
              <div className="stage-orbit">
                <ul className="stage-ring" aria-label="Contact channels">
                  {p.socialLinks.map((l, i) => (
                    <li key={l.name} style={{ '--i': i, '--n': p.socialLinks.length }}>
                      <a href={l.url} aria-label={l.name} title={l.name} {...external(l.url)}>
                        <i className={l.icon} aria-hidden="true"></i>
                        <span>{l.name}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <Cat3D fur="grey" look="comms" poke={sent} className="stage-cat" />
              <span className="comms-bubble" key={sent} aria-hidden="true">
                {sent ? (
                  <>
                    sent! <b>📨</b>
                  </>
                ) : (
                  <>
                    click me · say hi <b>👋</b>
                  </>
                )}
              </span>
            </div>
            <div className="comms-email">
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <button type="button" className="comms-copy" onClick={copyEmail} aria-label="Copy email address">
                <i className={`fas ${copied ? 'fa-check' : 'fa-copy'}`} aria-hidden="true"></i> {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {/* transmit: a terminal-style form */}
          <form className="term comms-term" onSubmit={handleSubmit}>
            <div className="term-bar">
              <span className="term-dots" aria-hidden="true">
                <i></i>
                <i></i>
                <i></i>
              </span>
              <span className="term-title">
                <i className="fas fa-terminal" aria-hidden="true"></i> transmit.sh
              </span>
              {/* signal meter: one bar per filled field */}
              <span className={`tx-signal ${filled === 4 ? 'is-ready' : ''}`} role="status" aria-label={`${filled} of 4 fields filled`}>
                {[0, 1, 2, 3].map((b) => (
                  <i key={b} className={b < filled ? 'on' : ''}></i>
                ))}
                <em>{filled === 4 ? 'ready' : `${filled}/4`}</em>
              </span>
            </div>
            <div className="term-body">
              <p className="term-cmd">
                <span className="term-prompt">bilal@lahore:~$</span> ./transmit --to bilal
              </p>
              <p className="term-out"># Fill in the fields. Your email app sends the message; nothing is stored here.</p>

              <div className="tx-fields">
                <label className="tx-field">
                  <span>› name</span>
                  <input name="name" value={form.name} onChange={handleChange} placeholder="John Smith" autoComplete="name" required />
                </label>
                <label className="tx-field">
                  <span>› email</span>
                  <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" autoComplete="email" required />
                </label>
                <label className="tx-field">
                  <span>› subject</span>
                  <input name="subject" value={form.subject} onChange={handleChange} placeholder="A project, a role, an idea" required />
                </label>
                <div className="tx-chips" role="group" aria-label="Quick subjects">
                  {SUBJECTS.map((sub) => (
                    <button key={sub} type="button" className={form.subject === sub ? 'on' : ''} onClick={() => setForm((f) => ({ ...f, subject: sub }))}>
                      {sub}
                    </button>
                  ))}
                </div>
                <label className="tx-field is-message">
                  <span>› message</span>
                  <textarea name="message" value={form.message} onChange={handleChange} placeholder="Tell me what you have in mind…" rows={5} required></textarea>
                </label>
              </div>

              <button type="submit" className={`tx-submit ${filled === 4 ? 'is-ready' : ''}`}>
                <i className={`fas fa-paper-plane ${sent ? 'is-flying' : ''}`} aria-hidden="true" key={sent}></i> Transmit message
              </button>

              {sent > 0 && (
                <div className="tx-log" key={sent} role="status">
                  <p>
                    <span className="term-prompt">›</span> packing message ........ <b>ok</b>
                  </p>
                  <p>
                    <span className="term-prompt">›</span> routing to {EMAIL} ... <b>ok</b>
                  </p>
                  <p className="tx-done">
                    ✓ handed to your email app. Press send there, or write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                  </p>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
