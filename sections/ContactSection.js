'use client';

import { useEffect, useState } from 'react';
import SectionTitle from '@/components/SectionTitle';
import Cat3D from '@/components/Cat3D';
import { personalInfo as p } from '@/data/personal';

const EMAIL = p.email;
const social = (name) => p.socialLinks.find((l) => l.name === name)?.url;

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

// Contact as a comms console in the site's HUD style: an uplink panel (radar + channels) and a
// terminal-style form. No backend: the message is handed to the visitor's own email app.
export default function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(0); // bumps on each send, so the log replays
  const [copied, setCopied] = useState(false);
  const time = useLahoreTime();

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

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

  const linkedin = social('LinkedIn');
  const github = social('GitHub');

  return (
    <section id="contact" className="section">
      <div className="container">
        <SectionTitle
          title="Get In Touch"
          description="Have a project proposal, engineering inquiry, or potential collaboration? My inbox is always open."
        />

        <div className="about-console comms">
          {/* uplink: radar over Lahore + every channel */}
          <div className="idc">
            <div className="idc-top">
              <span>Comms · Uplink</span>
              <span className="idc-live">Online</span>
            </div>
            <div className="idc-scan">
              <i className="idc-grid" aria-hidden="true"></i>
              <div className="radar" aria-hidden="true">
                <i className="radar-sweep"></i>
                <span className="radar-blip">
                  <em>LHR</em>
                </span>
              </div>
              <span className="idc-tag is-tl" aria-hidden="true">UPLINK · ACTIVE</span>
              <span className="idc-tag is-tr" aria-hidden="true">31.52N 74.35E</span>
              <span className="idc-verified">
                <i className="fas fa-satellite-dish" aria-hidden="true"></i> Channel open
              </span>
            </div>
            <dl className="idc-data">
              <div>
                <dt>Email</dt>
                <dd className="comms-email">
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                  <button type="button" className="comms-copy" onClick={copyEmail} aria-label="Copy email address">
                    <i className={`fas ${copied ? 'fa-check' : 'fa-copy'}`} aria-hidden="true"></i> {copied ? 'Copied' : 'Copy'}
                  </button>
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${p.phone.replace(/\s/g, '')}`}>{p.phone}</a>
                </dd>
              </div>
              {linkedin && (
                <div>
                  <dt>LinkedIn</dt>
                  <dd>
                    <a href={linkedin} target="_blank" rel="noopener noreferrer">{linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a>
                  </dd>
                </div>
              )}
              {github && (
                <div>
                  <dt>GitHub</dt>
                  <dd>
                    <a href={github} target="_blank" rel="noopener noreferrer">{github.replace(/^https?:\/\//, '')}</a>
                  </dd>
                </div>
              )}
              <div>
                <dt>Local time</dt>
                <dd>{time} PKT · Lahore</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd className="idc-open">{p.statusPill}</dd>
              </div>
            </dl>
          </div>

          <div className="cat-perch">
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
                <span className="term-ping">● ready</span>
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
                  <label className="tx-field is-message">
                    <span>› message</span>
                    <textarea name="message" value={form.message} onChange={handleChange} placeholder="Tell me what you have in mind…" rows={5} required></textarea>
                  </label>
                </div>

                <button type="submit" className="tx-submit">
                  <i className="fas fa-paper-plane" aria-hidden="true"></i> Transmit message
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
            {/* comms officer: headset on, waving hello */}
            <Cat3D fur="grey" look="comms" className="perch-cat3d comms-cat" />
            <span className="comms-bubble" aria-hidden="true">
              say hi <b>👋</b>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
