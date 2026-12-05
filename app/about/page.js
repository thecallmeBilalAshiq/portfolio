import Navbar from '@/components/Navbar';
import AboutSection from '@/sections/AboutSection';
import FooterSection from '@/sections/FooterSection';
import ScrollToTop from '@/components/ScrollToTop';
import CustomCursor from '@/components/CustomCursor';
import SectionTitle from '@/components/SectionTitle';
import { personalInfo } from '@/data/personal';

export const metadata = {
  title: 'About Me | Muhammad Bilal Ashiq',
  description: 'Detailed introduction, career objective, research journey, mission, vision, and leadership roles of Muhammad Bilal Ashiq.'
};

export default function AboutPage() {
  return (
    <main className="main-content" style={{ paddingTop: '80px' }}>
      <CustomCursor />
      <Navbar />

      <AboutSection />

      <section className="section" style={{ background: 'transparent', padding: '4rem 0' }}>
        <div className="container">
          <SectionTitle
            icon="fas fa-compass"
            subtitle="Mission & Vision"
            title="Career Purpose & Strategic Goals"
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            <div style={{ background: 'var(--card)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(139,125,255,0.16)', color: '#a5b4fc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', marginBottom: '1.25rem' }}>
                <i className="fas fa-bullseye"></i>
              </div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '0.75rem' }}>
                Career Objective
              </h3>
              <p style={{ color: 'var(--muted-foreground)', lineHeight: 1.7 }}>
                {personalInfo.careerGoals.objective}
              </p>
            </div>

            <div style={{ background: 'var(--card)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(46,230,197,0.16)', color: '#5eead4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', marginBottom: '1.25rem' }}>
                <i className="fas fa-rocket"></i>
              </div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '0.75rem' }}>
                Our Mission
              </h3>
              <p style={{ color: 'var(--muted-foreground)', lineHeight: 1.7 }}>
                {personalInfo.careerGoals.mission}
              </p>
            </div>

            <div style={{ background: 'var(--card)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(251,191,36,0.16)', color: '#fcd34d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', marginBottom: '1.25rem' }}>
                <i className="fas fa-eye"></i>
              </div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '0.75rem' }}>
                Future Vision
              </h3>
              <p style={{ color: 'var(--muted-foreground)', lineHeight: 1.7 }}>
                {personalInfo.careerGoals.vision}
              </p>
            </div>
          </div>
        </div>
      </section>

      <FooterSection />
      <ScrollToTop />
    </main>
  );
}
