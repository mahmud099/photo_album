import Reveal from './Reveal.jsx';
import { Transport, SeekBar } from './PlayerControls.jsx';
import { Shuffle, Repeat, Volume, Play, Pause } from './Icons.jsx';
import { usePlayer } from '../context/AudioContext.jsx';
import { useInView } from '../hooks/useInView.js';
import { asset } from '../utils.js';

export default function MusicPlayer() {
  const { tracks, index, track, playing, volume, shuffle, repeat, error, select, setVolume, toggleShuffle, cycleRepeat } = usePlayer();
  const [ref, inView] = useInView();
  if (!track) return null;
  const repeatLabel = { off: 'Repeat is off', all: 'Repeating all', one: 'Repeating this track' }[repeat];

  return (
    <section id="music" className="section">
      <Reveal className="section-head">
        <h2>The Soundtrack</h2>
        <p>Press play and keep looking. The music stays with you.</p>
      </Reveal>

      <div ref={ref} className={`player ${playing && inView ? 'playing' : ''}`}>
        <Reveal className="now glass">
          <div className="art">
            <img key={track.cover} src={asset(track.cover)} alt="" width="500" height="500" loading="lazy" />
          </div>
          <p className="now-label">{playing ? 'Now playing' : 'Ready to play'}</p>
          <h3>{track.title}</h3>
          <p className="artist">{track.artist}</p>
          <div className="viz" aria-hidden="true">
            {Array.from({ length: 28 }, (_, i) => (
              <span key={i} style={{ animationDelay: `${-((i * 7) % 11) * 0.13}s`, animationDuration: `${0.8 + ((i * 5) % 7) * 0.11}s` }} />
            ))}
          </div>
          <SeekBar />
          <div className="controls">
            <button type="button" className={`icon-btn toggle ${shuffle ? 'on' : ''}`} onClick={toggleShuffle} aria-pressed={shuffle} aria-label="Shuffle">
              <Shuffle size={18} />
            </button>
            <Transport />
            <button type="button" className={`icon-btn toggle ${repeat !== 'off' ? 'on' : ''}`} onClick={cycleRepeat} aria-label={repeatLabel} title={repeatLabel}>
              <Repeat size={18} />
              {repeat === 'one' && <b>1</b>}
            </button>
          </div>
          <label className="volume">
            <Volume size={18} />
            <input type="range" className="range" min="0" max="1" step="0.01" value={volume} style={{ '--fill': `${volume * 100}%` }} onChange={(e) => setVolume(Number(e.target.value))} aria-label="Volume" />
          </label>
          {error && <p className="audio-error" role="alert">{error}</p>}
        </Reveal>

        <Reveal className="queue glass" delay={120}>
          <h3>Playlist</h3>
          <ol>
            {tracks.map((t, i) => (
              <li key={t.id}>
                <button type="button" className={`track ${i === index ? 'on' : ''}`} onClick={() => select(i)} aria-current={i === index}>
                  <img src={asset(t.cover)} alt="" width="48" height="48" loading="lazy" />
                  <span className="track-text"><span>{t.title}</span><small>{t.artist}</small></span>
                  <span className="track-icon">{i === index && playing ? <Pause size={16} /> : <Play size={16} />}</span>
                </button>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
