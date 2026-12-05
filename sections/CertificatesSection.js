import AwardCard from '@/components/AwardCard';
import CertificateCard from '@/components/CertificateCard';
import { awardsData } from '@/data/awards';
import { certificatesData } from '@/data/certificates';

export default function CertificatesSection() {
  return (
    <section id="certificates" className="section">
      <div className="container">
        <div className="section-title-container">
          <h2 className="section-title shiny-3d-title">Certifications &amp; Awards</h2>
          <p className="section-description">
            Professional credentials, honors, and competitive achievements demonstrating specialized skills.
          </p>
        </div>

        <h3 className="honors-heading">
          <i className="fas fa-trophy" aria-hidden="true"></i> Awards &amp; Honors
        </h3>
        <div className="hud-grid" style={{ '--n': awardsData.length }}>
          {awardsData.map((a, i) => (
            <AwardCard key={a.title} award={a} index={i} />
          ))}
        </div>

        <h3 className="honors-heading">
          <i className="fas fa-certificate" aria-hidden="true"></i> Certifications
        </h3>
        <ul className="hud-grid" style={{ '--n': 3 }}>
          {certificatesData.map((c, i) => (
            <CertificateCard key={c.title} cert={c} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
