import Link from 'next/link';
import SectionTitle from '@/components/SectionTitle';
import FilmReel from '@/components/FilmReel';
import { listGallery } from '@/utils/galleryFiles';

// Every photo in public/gallery (read at build time) on two rolling 35mm film strips; videos join via their poster frame.
// Add photos by dropping them into public/gallery, then `npm run gallery:thumbs`.
export default function GalleryMarqueeSection() {
  const photos = listGallery()
    .filter((p) => !p.video || p.poster)
    .map((p) => (p.video ? { ...p, src: p.poster } : p));

  return (
    <section id="gallery-marquee-section" className="gallery-marquee-section section">
      <div className="container">
        <SectionTitle
          title="Moments & Gallery Highlights"
          description="University milestones, hackathon wins, leadership events and tech visits."
        />
      </div>

      <FilmReel photos={photos} />

      <div className="moments-cta">
        <Link href="/gallery" className="btn btn-primary">
          <i className="fas fa-images" aria-hidden="true"></i> Explore the full gallery <i className="fas fa-arrow-right" aria-hidden="true"></i>
        </Link>
      </div>
    </section>
  );
}
