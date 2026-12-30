import { useEffect, useState } from 'react';
import { Transport, SeekBar } from './PlayerControls.jsx';
import { Expand } from './Icons.jsx';
import { usePlayer } from '../context/AudioContext.jsx';
import { asset, scrollToId } from '../utils.js';

export default function MiniPlayer() {
  const { track, playing, error } = usePlayer();
  const [onMusic, setOnMusic] = useState(false);
  const [atTop, setAtTop] = useState(true);

  // Don't cover the hero photographs until someone scrolls or starts the music.
  useEffect(() => {
    const check = () => setAtTop(window.scrollY < 200);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);

  // Step aside while the full player is on screen.
  useEffect(() => {
    const el = document.getElementById('music');
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnMusic(e.isIntersecting), { rootMargin: '-25% 0px -25% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!track) return null;
  const hidden = onMusic || (atTop && !playing);
  return (
    <aside className={`mini glass ${hidden ? 'away' : ''}`} aria-label="Mini music player" inert={hidden}>
      <img className={playing ? 'spin' : ''} src={asset(track.cover)} alt="" width="46" height="46" />
      <div className="mini-text">
        <span>{track.title}</span>
        <small>{error ? "Can't play this track" : track.artist}</small>
      </div>
      <Transport size="small" />
      <button type="button" className="icon-btn" onClick={() => scrollToId('music')} aria-label="Expand player"><Expand size={16} /></button>
      <SeekBar times={false} />
    </aside>
  );
}
