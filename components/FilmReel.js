import Link from 'next/link';

// Two 35mm film strips crossing at an angle, rolling in opposite directions. Sprocket holes move with
// the film and every frame carries its edge print. Hover stops the reel; the whole reel opens /gallery.
export default function FilmReel({ photos }) {
  const strips = [photos.filter((_, i) => i % 2 === 0), photos.filter((_, i) => i % 2 === 1)];
  return (
    <Link href="/gallery" className="reel" aria-label={`Open the gallery: ${photos.length} photos`}>
      {strips.map((strip, s) => (
        <div key={s} className={`film ${s ? 'is-b' : ''}`} aria-hidden="true">
          <div className="film-track">
            {/* the set three times (covers 4K-wide screens); rolling by exactly one set loops seamlessly */}
            {[...strip, ...strip, ...strip].map((p, i) => (
              <span className="film-frame" key={i}>
                <span className="film-code">
                  ▸ {String((i % strip.length) + 1).padStart(2, '0')}
                  {s ? 'B' : 'A'}&nbsp;&nbsp;PORTRA 400
                </span>
                <span className="film-pic">
                  <img src={p.src} alt="" loading="lazy" />
                  {p.video && <i className="fas fa-play film-play"></i>}
                </span>
              </span>
            ))}
          </div>
        </div>
      ))}
    </Link>
  );
}
