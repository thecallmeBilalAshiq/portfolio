import Link from 'next/link';

// "/#section" so the links work from every page, not just the home page
const LINKS = [
  ['Home', '/#home'],
  ['About', '/#about'],
  ['Experience', '/#experience'],
  ['Projects', '/#projects'],
  ['Skills', '/#skills'],
  ['Gallery', '/gallery'],
  ['Contact', '/#contact'],
];
const SOCIAL = [
  ['GitHub', 'https://github.com/thecallmeBilalAshiq', 'fab fa-github'],
  ['LinkedIn', 'https://www.linkedin.com/in/bilal-ashiq/', 'fab fa-linkedin-in'],
  ['Medium', 'https://medium.com/@metheBilalAshiq', 'fab fa-medium-m'],
  ['YouTube', 'https://www.youtube.com/@bilalhonyaar', 'fab fa-youtube'],
];

// The footer as a planet's horizon seen from orbit.
export default function FooterSection() {
  return (
    <footer className="footer">
      <div className="footer-horizon" aria-hidden="true"></div>
      <div className="container footer-inner">
        <Link href="/" className="footer-wordmark">
          Bilal<span>Ashiq</span>
        </Link>
        <p className="footer-tag">Software, web &amp; AI, built end to end.</p>

        <nav className="footer-nav" aria-label="Footer">
          {LINKS.map(([label, href]) => (
            <Link key={label} href={href}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="footer-social">
          {SOCIAL.map(([label, href, icon]) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
              <i className={icon} aria-hidden="true"></i>
            </a>
          ))}
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Muhammad Bilal Ashiq. All rights reserved.</span>
          <a href="#" className="footer-top">
            Back to orbit <i className="fas fa-arrow-up" aria-hidden="true"></i>
          </a>
        </div>
      </div>
    </footer>
  );
}
