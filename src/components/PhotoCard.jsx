import { memo } from 'react';
import { useInView } from '../hooks/useInView.js';
import { asset, formatDate } from '../utils.js';
import { Eye } from './Icons.jsx';

/*
  Three layers, so the motions never fight:
    .card   entrance and stacking order
    .float  the drifting loop (paused on hover, so it holds its exact position)
    .frame  the hover scale
*/
function PhotoCard({ photo, order, onOpen, onEnter, onLeave }) {
  const [ref, inView] = useInView({ margin: '60px' });
  const [revealRef, seen] = useInView({ once: true, margin: '0px 0px -5% 0px' });
  const n = photo.id;
  return (
    <div
      ref={ref}
      className={`card-cell ${inView ? 'inview' : ''}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onEnter(e.currentTarget)}
      onPointerLeave={onLeave}
      onFocus={(e) => e.target.matches(':focus-visible') && onEnter(e.currentTarget)}
      onBlur={onLeave}
    >
      <div ref={revealRef} className={`card-reveal ${seen ? 'seen' : ''}`} style={{ transitionDelay: `${(order % 4) * 70}ms` }}>
        <button type="button" className="card" onClick={() => { onLeave(); onOpen(order); }} aria-label={`View ${photo.title}`}>
          <span
            className="float space"
            style={{
              '--dur': `${8 + ((n * 7) % 11) * 0.6}s`,
              '--delay': `${-((n * 13) % 23) * 0.7}s`,
              '--tilt': `${(n % 2 ? 1 : -1) * (0.5 + (n % 4) * 0.18)}deg`,
              '--lift': `${8 + ((n * 5) % 6)}px`,
              '--sway': `${(n % 3 ? 1 : -1) * (3 + (n % 4))}px`,
            }}
          >
            <span className="frame">
              <img src={asset(photo.src)} alt={photo.title} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
              <span className="overlay">
                <span className="overlay-eye"><Eye size={18} /></span>
                <span className="overlay-title">{photo.title}</span>
                <span className="overlay-meta">{photo.category}{photo.date && ` · ${formatDate(photo.date)}`}</span>
              </span>
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}

export default memo(PhotoCard);
