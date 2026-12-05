import Link from 'next/link';
import Navbar from '@/components/Navbar';

export const metadata = { title: 'Page not found | Muhammad Bilal Ashiq' };

const ROUTES = [
  { href: '/', label: 'cd ~', icon: 'fas fa-house' },
  { href: '/projects', label: 'ls projects', icon: 'fas fa-folder-open' },
  { href: '/contact', label: './transmit', icon: 'fas fa-paper-plane' },
];

// 404 in the site's terminal style.
export default function NotFound() {
  return (
    <main className="main-content nf">
      <Navbar />
      <div className="container">
        <div className="term nf-term">
          <div className="term-bar">
            <span className="term-dots" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
            </span>
            <span className="term-title">
              <i className="fas fa-terminal" aria-hidden="true"></i> 404.sh
            </span>
            <span className="term-ping">● lost</span>
          </div>
          <div className="term-body">
            <p className="term-cmd">
              <span className="term-prompt">bilal@lahore:~$</span> cd ./this-page
            </p>
            <p className="term-out">bash: cd: ./this-page: No such file or directory</p>
            <h1 className="nf-code">404</h1>
            <p className="term-out"># This page doesn&apos;t exist. Pick a route:</p>
            <nav className="nf-links" aria-label="Go to">
              {ROUTES.map((r) => (
                <Link key={r.href} href={r.href} className="term-connect">
                  <i className={r.icon} aria-hidden="true"></i> {r.label}
                </Link>
              ))}
            </nav>
            <p className="term-cmd">
              <span className="term-prompt">bilal@lahore:~$</span> <i className="term-caret"></i>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
