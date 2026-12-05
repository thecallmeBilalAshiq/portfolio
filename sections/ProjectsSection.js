'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { MotionConfig, useScroll } from 'framer-motion';
import SectionTitle from '@/components/SectionTitle';
import ProjectCard from '@/components/ProjectCard';
import { projectsData, projectCategories } from '@/data/projects';

// `limit` (home page): show the first few projects and link to the full, filterable list.
export default function ProjectsSection({ limit }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const deck = useRef(null);
  // 0 when the deck reaches the top of the screen, 1 when its last card has stacked
  const { scrollYProgress } = useScroll({ target: deck, offset: ['start start', 'end end'] });

  const filteredProjects = limit
    ? projectsData.slice(0, limit)
    : activeCategory === 'all'
      ? projectsData
      : projectsData.filter((p) => p.categories.includes(activeCategory));

  return (
    <section id="projects" className="projects-section">
      <div className="container">
        <SectionTitle
          icon="fas fa-folder-open"
          subtitle="04. My Work"
          title="Featured Projects"
        />

        {!limit && (
          <div className="project-filters">
            {projectCategories.map((cat) => (
              <button
                key={cat.key}
                className={`filter-btn ${activeCategory === cat.key ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.key)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        <MotionConfig reducedMotion="user">
          <div className="deck" ref={deck}>
            {filteredProjects.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={i}
                total={filteredProjects.length}
                progress={scrollYProgress}
              />
            ))}
          </div>
        </MotionConfig>

        {limit && (
          <div className="moments-cta">
            <Link href="/projects" className="btn btn-primary">
              <i className="fas fa-layer-group" aria-hidden="true"></i> See all {projectsData.length} projects <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
