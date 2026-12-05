'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Astronaut from '@/components/Astronaut';

const ROLES = ["Hello! I'm Muhammad Bilal Ashiq", 'AI & Machine Learning Engineer', 'Software Developer', 'Tech Innovator & Educator', 'Building Intelligent Systems'];

// Real text typed in place: crisp at any resolution, no third-party image, readers get every role at once.
function Typewriter() {
  const [text, setText] = useState('');
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setText(ROLES[1]);
      return;
    }
    let role = 0, len = 0, deleting = false, id = 0;
    const step = () => {
      const full = ROLES[role];
      len += deleting ? -1 : 1;
      setText(full.slice(0, len));
      let wait = deleting ? 26 : 55;
      if (!deleting && len === full.length) { deleting = true; wait = 1700; }
      else if (deleting && len === 0) { deleting = false; role = (role + 1) % ROLES.length; wait = 380; }
      id = setTimeout(step, wait);
    };
    id = setTimeout(step, 500);
    return () => clearTimeout(id);
  }, []);
  return (
    <p className="hero-typed" aria-label={ROLES.join(', ')}>
      <span className="hero-typed-prompt" aria-hidden="true">&gt;</span>
      <span aria-hidden="true">{text}</span>
      <i className="hero-typed-caret" aria-hidden="true"></i>
    </p>
  );
}

export default function HeroSection() {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef(null);

  const toggleVideo = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  return (
    <section id="home" className="hero hero-animated-bg">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-content" data-aos="fade-up" data-aos-duration="1000">
            <div className="status-pill animated-status-pill">
              <span className="status-dot"></span>
              <span>Open to Work: AI / ML Engineer & Software Developer</span>
            </div>

            <p className="hero-greeting">Hi, my name is</p>

            <h1 className="hero-title">
              Muhammad <span className="text-gradient animated-gradient-text">Bilal Ashiq</span>
            </h1>

            <h2 className="hero-subtitle">AI, ML & Software Engineer</h2>

            <div className="hero-description">
              <Typewriter />
            </div>

            <div className="hero-buttons">
              <Link href="/contact" className="btn btn-primary btn-pulse-glow">
                Get In Touch
              </Link>
              <Link href="/projects" className="btn btn-outline btn-glass-hover">
                View Projects
              </Link>
            </div>

            <div className="social-links">
              <a
                href="https://github.com/thecallmeBilalAshiq"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label="GitHub"
              >
                <i className="fab fa-github"></i>
              </a>
              <a
                href="https://www.linkedin.com/in/bilal-ashiq/"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label="LinkedIn"
              >
                <i className="fab fa-linkedin-in"></i>
              </a>
              <a href="mailto:methebilalashiq@gmail.com" className="social-link" aria-label="Email">
                <i className="fas fa-envelope"></i>
              </a>
              <a href="tel:+923088660209" className="social-link" aria-label="Phone">
                <i className="fas fa-phone"></i>
              </a>
            </div>
          </div>

          <div className="hero-image-container" data-aos="zoom-in" data-aos-duration="1000">
            <Astronaut className="hero-astronaut" />
            <div className="hero-image-wrapper hero-video-glow-frame">
              <div className="hud" aria-hidden="true">
                <span className="hud-label hud-tl">CAM-01 · LIVE</span>
                <span className="hud-label hud-br">31.52°N · 74.35°E</span>
                <i className="hud-scan"></i>
              </div>
              <div className="hero-image-bg"></div>
              <video
                ref={videoRef}
                id="heroVideo"
                src="/Avator_video.mp4"
                className="hero-image"
                poster="/photos/hero-poster.jpg"
                preload="none"
                playsInline
              ></video>
            </div>

            <button
              id="introVideoBtn"
              className="intro-video-btn"
              type="button"
              aria-label="Play Introduction Video"
              onClick={toggleVideo}
            >
              <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'}`}></i>
              <span>{isPlaying ? 'Pause intro' : 'Watch my intro'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
