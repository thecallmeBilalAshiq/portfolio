import { Fragment } from 'react';

// The project's real architecture ("A -> B -> C") drawn as glowing nodes on a tilted grid,
// with data packets flowing stage to stage. First matching rule picks the icon.
const ICONS = [
  [/figma|wireframe/i, 'fab fa-figma'],
  [/design system|component/i, 'fas fa-layer-group'],
  [/prototype/i, 'fas fa-hand-pointer'],
  [/woocommerce/i, 'fas fa-cart-shopping'],
  [/payment/i, 'fas fa-credit-card'],
  [/browser/i, 'fas fa-globe'],
  [/webcam|stream|capture/i, 'fas fa-video'],
  [/mediapipe|yolo|opencv/i, 'fas fa-eye'],
  [/blur|screen/i, 'fas fa-shield-halved'],
  [/postgres|database|\bdb\b/i, 'fas fa-database'],
  [/cloudinary|storage/i, 'fas fa-cloud-arrow-up'],
  [/faiss|search/i, 'fas fa-magnifying-glass'],
  [/feature vector/i, 'fas fa-vector-square'],
  [/diagnosis/i, 'fas fa-stethoscope'],
  [/resnet|encoder|lstm|decoder|transformer|gpt|llm|flan/i, 'fas fa-brain'],
  [/tokenizer|bpe/i, 'fas fa-code'],
  [/caption|output/i, 'fas fa-comment-dots'],
  [/image/i, 'fas fa-image'],
  [/class|risk|category/i, 'fas fa-tag'],
  [/url/i, 'fas fa-link'],
  [/notes|query|text/i, 'fas fa-file-lines'],
  [/supabase|api|service/i, 'fas fa-server'],
  [/next\.js|frontend|app|client/i, 'fas fa-window-maximize'],
];
const iconFor = (stage) => (ICONS.find(([re]) => re.test(stage)) || [null, 'fas fa-cube'])[1];

export default function ProjectPipeline({ architecture, large = false }) {
  const stages = architecture.split('->').map((s) => s.trim()).filter(Boolean);
  return (
    <div className={`pipe-stage ${large ? 'is-large' : ''}`} aria-label={`Architecture: ${stages.join(', then ')}`}>
      <div className="pipe">
        {stages.map((stage, i) => (
          <Fragment key={stage}>
            <div className="pipe-node" style={{ '--i': i }}>
              <span className="pipe-icon">
                <i className={iconFor(stage)} aria-hidden="true"></i>
              </span>
              <span className="pipe-label">{stage}</span>
            </div>
            {i < stages.length - 1 && (
              <span className="pipe-link" style={{ '--i': i }} aria-hidden="true">
                <i></i>
              </span>
            )}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
