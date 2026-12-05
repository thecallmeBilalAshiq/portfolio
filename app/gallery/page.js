import Navbar from '@/components/Navbar';
import CustomCursor from '@/components/CustomCursor';
import PolaroidWall from '@/components/PolaroidWall';
import FooterSection from '@/sections/FooterSection';
import ScrollToTop from '@/components/ScrollToTop';
import { listGallery } from '@/utils/galleryFiles';

export const metadata = {
  title: 'Gallery | Muhammad Bilal Ashiq',
  description: 'Moments from university, internships, competitions, leadership roles and tech visits.',
};

export default function GalleryPage() {
  return (
    <main className="main-content">
      <CustomCursor />
      <Navbar />
      <PolaroidWall items={listGallery()} />
      <FooterSection />
      <ScrollToTop />
    </main>
  );
}
