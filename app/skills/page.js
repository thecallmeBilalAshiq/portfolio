import Navbar from '@/components/Navbar';
import SkillsSection from '@/sections/SkillsSection';
import FooterSection from '@/sections/FooterSection';
import ScrollToTop from '@/components/ScrollToTop';
import CustomCursor from '@/components/CustomCursor';
import SectionTitle from '@/components/SectionTitle';
import { softSkills } from '@/data/skills';

export const metadata = {
  title: 'Skills & Tech Stack | Muhammad Bilal Ashiq',
  description: 'Technical skills, AI/ML tools, programming languages, databases, and software engineering proficiencies of Muhammad Bilal Ashiq.'
};

export default function SkillsPage() {
  return (
    <main className="main-content" style={{ paddingTop: '80px' }}>
      <CustomCursor />
      <Navbar />

      <SkillsSection />

      {/* Soft Skills Section */}
      <section className="section" style={{ background: 'transparent', padding: '4rem 0' }}>
        <div className="container">
          <SectionTitle
            icon="fas fa-users-cog"
            subtitle="Soft Skills"
            title="Professional Leadership & Soft Skills"
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
            {softSkills.map((skill, idx) => (
              <div
                key={idx}
                style={{
                  background: 'var(--card)',
                  padding: '1.5rem',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
                }}
              >
                <div style={{ fontSize: '1.5rem', color: '#6366f1', marginBottom: '0.75rem' }}>
                  <i className={skill.icon}></i>
                </div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '0.5rem' }}>
                  {skill.title}
                </h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--muted-foreground)', lineHeight: 1.5, margin: 0 }}>
                  {skill.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FooterSection />
      <ScrollToTop />
    </main>
  );
}
