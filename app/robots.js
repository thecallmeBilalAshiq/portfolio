import { personalInfo } from '@/data/personal';

// Served at /robots.txt.
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${personalInfo.siteUrl}/sitemap.xml`,
  };
}
