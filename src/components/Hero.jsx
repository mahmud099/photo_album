import HeroStream from './HeroStream.jsx';
import { site } from '../data/site.js';
import { usePlayer } from '../context/AudioContext.jsx';
import { useInView } from '../hooks/useInView.js';
import { scrollToId } from '../utils.js';
import { Arrow, Play, Pause } from './Icons.jsx';

export default function Hero({ onOpen, allPhotos }) {
  const { playing, toggle } = usePlayer();
  const [ref, inView] = useInView();
  return (
    <section id="home" ref={ref} className={`hero ${inView ? 'inview' : ''}`}>
      <p className="hero-tag glass rise" style={{ '--n': 0 }}>{site.tagline}</p>
      <h1 className="rise" style={{ '--n': 1 }}>
        {site.heading[0]} <em>{site.heading[1]}</em>
      </h1>
      <p className="hero-intro rise" style={{ '--n': 2 }}>{site.intro}</p>
      <div className="hero-ctas rise" style={{ '--n': 3 }}>
        <button type="button" className="btn btn-primary" onClick={() => scrollToId('gallery')}>
          Explore Gallery <Arrow size={18} />
        </button>
        <button type="button" className="btn glass" onClick={toggle} aria-pressed={playing}>
          {playing ? <Pause size={16} /> : <Play size={16} />} {playing ? 'Pause Music' : 'Play Music'}
        </button>
      </div>

      <HeroStream photos={allPhotos} onOpen={onOpen} active={inView} />
    </section>
  );
}
