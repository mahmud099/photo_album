import Reveal from './Reveal.jsx';
import { site } from '../data/site.js';
import { scrollToId } from '../utils.js';

export default function Footer() {
  return (
    <footer className="footer">
      <Reveal as="p" className="closing">{site.closing}</Reveal>
      <div className="footer-line">
        <span>{site.name}</span>
        <span>{site.tagline}</span>
        <button type="button" className="link-btn" onClick={() => scrollToId('home')}>Back to top</button>
      </div>
      <div className="footer-credit">
  <span>DESIGNED & DEVELOPED BY</span>
  <h3>Mahmudur Rahman</h3>
  <p>© 2026 · All Rights Reserved</p>
</div>
    </footer>
  );
}
