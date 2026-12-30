import Reveal from './Reveal.jsx';
import { site } from '../data/site.js';
import { photos } from '../data/photos.js';
import { useInView } from '../hooks/useInView.js';
import { asset } from '../utils.js';

export default function About() {
  const photo = photos.find((p) => p.id === site.about.photoId) ?? photos[0];
  const [ref, inView] = useInView();
  return (
    <section id="about" className="section about">
      <div ref={ref} className={`about-photo ${inView ? 'inview' : ''}`}>
        <span className="float" style={{ '--dur': '9s', '--delay': '0s', '--tilt': '0.6deg' }}>
          <img src={asset(photo.src)} alt={photo.title} width={photo.width} height={photo.height} loading="lazy" />
        </span>
        <span className="hero-drop d1" aria-hidden="true" />
      </div>
      <Reveal className="about-text">
        <h2>{site.about.title}</h2>
        {site.about.paragraphs.map((t) => <p key={t}>{t}</p>)}
      </Reveal>
    </section>
  );
}
