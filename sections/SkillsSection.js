import SectionTitle from '@/components/SectionTitle';
import SkillsGlobe from '@/components/SkillsGlobe';

export default function SkillsSection() {
  return (
    <section id="skills" className="skills-section">
      <div className="container">
        <SectionTitle
          icon="fas fa-layer-group"
          subtitle="05. Tech Stack"
          title="Technical Skills & Proficiencies"
        />

        <SkillsGlobe />
      </div>
    </section>
  );
}
