import { usePlayer, usePlayerTime } from '../context/AudioContext.jsx';
import { formatTime } from '../utils.js';
import { Play, Pause, Next, Prev } from './Icons.jsx';

export function Transport({ size = 'large' }) {
  const { playing, toggle, next, prev } = usePlayer();
  const icon = size === 'large' ? 22 : 17;
  return (
    <div className={`transport ${size}`}>
      <button type="button" className="icon-btn" onClick={prev} aria-label="Previous track"><Prev size={icon} /></button>
      <button type="button" className="play-btn" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
        {playing ? <Pause size={icon} /> : <Play size={icon} />}
      </button>
      <button type="button" className="icon-btn" onClick={next} aria-label="Next track"><Next size={icon} /></button>
    </div>
  );
}

export function SeekBar({ times = true }) {
  const { seek } = usePlayer();
  const { current, duration } = usePlayerTime();
  const fill = duration ? (current / duration) * 100 : 0;
  return (
    <div className="seek">
      {times && <span>{formatTime(current)}</span>}
      <input
        type="range" className="range" min="0" max={duration || 1} step="0.1" value={Math.min(current, duration || 1)}
        style={{ '--fill': `${fill}%` }} disabled={!duration} aria-label="Seek" aria-valuetext={`${formatTime(current)} of ${formatTime(duration)}`}
        onChange={(e) => seek(Number(e.target.value))}
      />
      {times && <span>{formatTime(duration)}</span>}
    </div>
  );
}
