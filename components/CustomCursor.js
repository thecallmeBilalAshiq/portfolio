'use client';

import { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const followerRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const follower = followerRef.current;
    if (!cursor || !follower) return;

    // `translate` composes with the CSS `transform` (centering + click scale) and skips layout
    const pos = { x: -100, y: -100 }, lag = { x: -100, y: -100 };
    let raf = 0;
    const tick = () => {
      lag.x += (pos.x - lag.x) * 0.2;
      lag.y += (pos.y - lag.y) * 0.2;
      follower.style.translate = `${lag.x}px ${lag.y}px`;
      raf = Math.abs(pos.x - lag.x) + Math.abs(pos.y - lag.y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };

    const handleMouseMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      cursor.style.translate = `${pos.x}px ${pos.y}px`;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const handleMouseDown = () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(0.8)';
      follower.style.transform = 'translate(-50%, -50%) scale(0.8)';
    };

    const handleMouseUp = () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      follower.style.transform = 'translate(-50%, -50%) scale(1)';
    };

    document.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <>
      <div ref={cursorRef} className="cursor" style={{ left: 0, top: 0 }}></div>
      <div ref={followerRef} className="cursor-follower" style={{ left: 0, top: 0 }}></div>
    </>
  );
}
