import { useCallback, useMemo, useRef } from 'react';
import PhotoCard from './PhotoCard.jsx';
import Reveal from './Reveal.jsx';
import { useMakeRoom } from '../hooks/useMakeRoom.js';
import { Close } from './Icons.jsx';
import { photos } from '../data/photos.js';
import { albums, albumPhotos } from '../data/albums.js';

export default function Gallery({ filter, setFilter, onOpen }) {
  const categories = useMemo(() => ['All', ...new Set(photos.map((p) => p.category))], []);
  const album = filter.type === 'album' ? albums.find((a) => a.id === filter.value) : null;
  const shown = useMemo(() => {
    if (album) return albumPhotos(album);
    return filter.value === 'All' ? photos : photos.filter((p) => p.category === filter.value);
  }, [album, filter.value]);

  const { gridRef, makeRoom, settle } = useMakeRoom();
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const open = useCallback((i) => onOpen(shownRef.current, i), [onOpen]);

  return (
    <section id="gallery" className="section">
      <Reveal className="section-head">
        <h2>The Gallery</h2>
        <p>{album ? album.description : 'Every frame, drifting where you left it. Choose one to look closer.'}</p>
      </Reveal>

      <div className="filters" role="group" aria-label="Filter photographs">
        {album && (
          <button type="button" className="chip on" onClick={() => setFilter({ type: 'category', value: 'All' })} aria-label={`Close album ${album.title}`}>
            {album.title} <Close size={14} />
          </button>
        )}
        {categories.map((c) => {
          const on = !album && filter.value === c;
          return (
            <button key={c} type="button" className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => setFilter({ type: 'category', value: c })}>
              {c}
            </button>
          );
        })}
      </div>
      <p className="count" aria-live="polite">{shown.length} photograph{shown.length === 1 ? '' : 's'}</p>

      {shown.length ? (
        <div className="masonry" ref={gridRef} key={`${filter.type}-${filter.value}`}>
          {shown.map((p, i) => <PhotoCard key={p.id} photo={p} order={i} onOpen={open} onEnter={makeRoom} onLeave={settle} />)}
        </div>
      ) : (
        <p className="count">Nothing here yet. Add photographs to this category in photos.js.</p>
      )}
    </section>
  );
}
