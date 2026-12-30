import Reveal from './Reveal.jsx';
import { albums, albumPhotos } from '../data/albums.js';
import { useInView } from '../hooks/useInView.js';
import { asset } from '../utils.js';
import { Arrow } from './Icons.jsx';

export default function AlbumSection({ onOpenAlbum }) {
  const [ref, inView] = useInView();
  return (
    <section id="albums" className="section">
      <Reveal className="section-head">
        <h2>Albums</h2>
        <p>Chapters of the same story.</p>
      </Reveal>
      <div ref={ref} className={`albums ${inView ? 'inview' : ''}`}>
        {albums.map((a, i) => {
          const list = albumPhotos(a);
          const cover = list.find((p) => p.id === a.coverId) ?? list[0];
          if (!cover) return null;
          return (
            <Reveal key={a.id} delay={(i % 3) * 90}>
              <button type="button" className="album" onClick={() => onOpenAlbum(a.id)}>
                <span className="float" style={{ '--dur': `${8 + (i % 3)}s`, '--delay': `${-i * 1.9}s`, '--tilt': '0deg' }}>
                  <span className="album-body glass">
                    <span className="album-cover">
                      <img src={asset(cover.src)} alt="" loading="lazy" width={cover.width} height={cover.height} />
                    </span>
                    <span className="album-text">
                      <span className="album-title">{a.title}</span>
                      <span className="album-desc">{a.description}</span>
                      <span className="album-count">{list.length} photographs <Arrow size={16} /></span>
                    </span>
                  </span>
                </span>
              </button>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
