import Navbar from '@/components/Navbar';
import FooterSection from '@/sections/FooterSection';
import ScrollToTop from '@/components/ScrollToTop';
import CustomCursor from '@/components/CustomCursor';
import Link from 'next/link';
import { projectsData } from '@/data/projects';
import ProjectPipeline from '@/components/ProjectPipeline';
import { notFound } from 'next/navigation';

export async function generateStaticParams() {
  return projectsData.map((project) => ({
    id: project.id
  }));
}

export default function ProjectDetailPage({ params }) {
  const project = projectsData.find((p) => p.id === params.id);

  if (!project) {
    notFound();
  }

  return (
    <main className="main-content" style={{ minHeight: '100vh', background: 'transparent' }}>
      <CustomCursor />
      <Navbar />

      <div style={{ paddingTop: '100px', paddingBottom: '4rem' }}>
        <div className="container">
          <Link
            href="/projects"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#6366f1',
              fontWeight: 600,
              marginBottom: '2rem',
              textDecoration: 'none'
            }}
          >
            <i className="fas fa-arrow-left"></i> Back to All Projects
          </Link>

          {/* Hero Banner Card */}
          <div
            style={{
              background: 'var(--card)',
              borderRadius: '24px',
              border: '1px solid var(--border)',
              overflow: 'hidden',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05)',
              marginBottom: '3rem'
            }}
          >
            {/* the real product first: visitors judge a project by what it looks like */}
            <div className="project-shot">
              <img src={project.image} alt={`${project.title} screenshot`} />
            </div>

            <div style={{ padding: '2.5rem' }}>
              <span
                style={{
                  background: 'rgba(139,125,255,0.16)',
                  color: '#a5b4fc',
                  padding: '0.35rem 1rem',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  display: 'inline-block',
                  marginBottom: '1rem'
                }}
              >
                {project.badge || 'Project Showcase'}
              </span>
              <h1 style={{ fontSize: 'clamp(1.6rem, 4.5vw, 2.5rem)', lineHeight: 1.2, fontWeight: 800, color: 'var(--foreground)', marginBottom: '0.75rem' }}>
                {project.title}
              </h1>
              <p style={{ fontSize: '1.2rem', color: 'var(--muted-foreground)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                {project.subtitle}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
                {project.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    style={{
                      background: 'var(--surface-2)',
                      color: 'var(--muted-foreground)',
                      padding: '0.4rem 0.85rem',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: 500
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                {(project.links || []).map((l, i) => (
                  <a
                    key={l.url}
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`btn ${i === 0 ? 'btn-primary' : 'btn-outline'}`}
                  >
                    <i className={l.icon} style={{ marginRight: '0.5rem' }}></i> {l.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Details Content Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
            {/* Problem & Solution Card */}
            <div
              style={{
                background: 'var(--card)',
                padding: '2rem',
                borderRadius: '16px',
                border: '1px solid var(--border)'
              }}
            >
              <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '1rem' }}>
                <i className="fas fa-exclamation-triangle" style={{ color: '#ef4444', marginRight: '0.5rem' }}></i>
                Problem Statement
              </h3>
              <p style={{ color: 'var(--muted-foreground)', lineHeight: 1.7, marginBottom: '2rem' }}>
                {project.problemStatement}
              </p>

              <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '1rem' }}>
                <i className="fas fa-lightbulb" style={{ color: '#10b981', marginRight: '0.5rem' }}></i>
                Proposed Solution
              </h3>
              <p style={{ color: 'var(--muted-foreground)', lineHeight: 1.7 }}>
                {project.solution}
              </p>
            </div>

            {/* Key Features Card */}
            <div
              style={{
                background: 'var(--card)',
                padding: '2rem',
                borderRadius: '16px',
                border: '1px solid var(--border)'
              }}
            >
              <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '1.5rem' }}>
                <i className="fas fa-star" style={{ color: '#f59e0b', marginRight: '0.5rem' }}></i>
                Key Features
              </h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {project.features.map((feat, idx) => (
                  <li
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.75rem',
                      marginBottom: '1rem',
                      color: 'var(--muted-foreground)',
                      lineHeight: 1.6
                    }}
                  >
                    <i className="fas fa-check-circle" style={{ color: '#6366f1', marginTop: '0.25rem' }}></i>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Architecture & Challenges */}
          <div
            style={{
              background: 'var(--card)',
              padding: '2rem',
              borderRadius: '16px',
              border: '1px solid var(--border)',
              marginTop: '2rem'
            }}
          >
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '1rem' }}>
              <i className="fas fa-sitemap" style={{ color: '#6366f1', marginRight: '0.5rem' }}></i>
              System Architecture Flow
            </h3>
            <div className="project-cover project-hero-cover" style={{ '--pc': '#22d3ee', borderRadius: '12px', marginBottom: '2rem' }}>
              <ProjectPipeline architecture={project.architectureDiagram} large />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '0.5rem' }}>
                  Engineering Challenges
                </h4>
                <p style={{ color: 'var(--muted-foreground)', lineHeight: 1.6 }}>{project.challenges}</p>
              </div>
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '0.5rem' }}>
                  Lessons Learned
                </h4>
                <p style={{ color: 'var(--muted-foreground)', lineHeight: 1.6 }}>{project.lessonsLearned}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <FooterSection />
      <ScrollToTop />
    </main>
  );
}
