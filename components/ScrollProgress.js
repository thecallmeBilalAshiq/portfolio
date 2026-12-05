'use client';

import { useEffect, useRef } from 'react';

export default function ScrollProgress() {
  const barRef = useRef(null);

  useEffect(() => {
    // scaleX on a ref: no React re-render and no layout per scroll event
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight <= 0 || !barRef.current) return;
      barRef.current.style.transform = `scaleX(${window.scrollY / totalHeight})`;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div
      ref={barRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '3.5px',
        background: 'linear-gradient(90deg, #a78bfa, #22d3ee, #60a5fa)',
        zIndex: 2000,
        boxShadow: '0 0 12px rgba(167, 139, 250, 0.8), 0 0 20px rgba(96, 165, 250, 0.6)',
        transform: 'scaleX(0)',
        transformOrigin: '0 50%',
        pointerEvents: 'none'
      }}
    />
  );
}
