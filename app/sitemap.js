import { personalInfo } from '@/data/personal';
import { projectsData } from '@/data/projects';

const PAGES = ['', '/about', '/experience', '/education', '/projects', '/skills', '/certificates', '/volunteer', '/gallery', '/contact'];

// Served at /sitemap.xml: every page plus one entry per project.
export default function sitemap() {
  const url = (path) => `${personalInfo.siteUrl}${path}`;
  return [
    ...PAGES.map((path) => ({ url: url(path), changeFrequency: 'monthly', priority: path ? 0.8 : 1 })),
    ...projectsData.map((p) => ({ url: url(`/projects/${p.id}`), changeFrequency: 'yearly', priority: 0.6 })),
  ];
}
