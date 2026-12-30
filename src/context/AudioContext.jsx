import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { playlist } from '../data/playlist.js';
import { asset } from '../utils.js';

const PlayerContext = createContext(null);
const TimeContext = createContext(null); // separate, so the clock doesn't re-render the whole player
export const usePlayer = () => useContext(PlayerContext);
export const usePlayerTime = () => useContext(TimeContext);

export function AudioProvider({ children }) {
  // Exactly one Audio element for the life of the app.
  const [audio] = useState(() => {
    const el = new Audio();
    el.preload = 'metadata';
    if (playlist.length) el.src = asset(playlist[0].src);
    return el;
  });
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState({ current: 0, duration: 0 });
  const [volume, setVolumeState] = useState(0.8);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState('all'); // 'off' | 'all' | 'one'
  const [error, setError] = useState('');
  const indexRef = useRef(0);
  const history = useRef([]);
  const modes = useRef({ shuffle, repeat });
  modes.current = { shuffle, repeat };

  const play = useCallback(() => {
    setError('');
    if (audio.error) audio.load(); // retry after a failed load
    audio.play().catch((e) => {
      if (e.name === 'AbortError') return; // interrupted by a quick track change
      setPlaying(false);
      setError(e.name === 'NotAllowedError' ? 'Tap play to start the music.' : "This track couldn't be played. Check the file in playlist.js.");
    });
  }, [audio]);

  const load = useCallback(
    (i, autoplay) => {
      indexRef.current = i;
      setIndex(i);
      setError('');
      setTime({ current: 0, duration: 0 });
      audio.src = asset(playlist[i].src);
      if (autoplay) play();
    },
    [audio, play],
  );

  const nextIndex = () => {
    const i = indexRef.current;
    const n = playlist.length;
    if (modes.current.shuffle && n > 1) return (i + 1 + Math.floor(Math.random() * (n - 1))) % n;
    return (i + 1) % n;
  };

  const next = useCallback(() => {
    history.current.push(indexRef.current);
    load(nextIndex(), !audio.paused);
  }, [audio, load]);

  const prev = useCallback(() => {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const n = playlist.length;
    const back = history.current.pop() ?? (indexRef.current - 1 + n) % n;
    load(back, !audio.paused);
  }, [audio, load]);

  const toggle = useCallback(() => (audio.paused ? play() : audio.pause()), [audio, play]);
  const select = useCallback(
    (i) => {
      if (i === indexRef.current) return toggle();
      history.current.push(indexRef.current);
      load(i, true);
    },
    [load, toggle],
  );
  const seek = useCallback(
    (s) => {
      if (!Number.isFinite(audio.duration)) return;
      audio.currentTime = s;
      setTime((t) => ({ ...t, current: s }));
    },
    [audio],
  );
  const setVolume = useCallback(
    (v) => {
      audio.volume = v;
      setVolumeState(v);
    },
    [audio],
  );
  const cycleRepeat = useCallback(() => setRepeat((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off')), []);
  const toggleShuffle = useCallback(() => setShuffle((s) => !s), []);

  useEffect(() => {
    audio.volume = 0.8;
    const tick = () => setTime({ current: audio.currentTime, duration: audio.duration || 0 });
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    const ended = () => {
      const { repeat: r, shuffle: s } = modes.current;
      if (r === 'one') {
        audio.currentTime = 0;
        play();
      } else if (r === 'off' && !s && indexRef.current === playlist.length - 1) {
        load(0, false);
        setPlaying(false);
      } else {
        history.current.push(indexRef.current);
        load(nextIndex(), true);
      }
    };
    const failed = () => {
      setPlaying(false);
      setError("This track couldn't be loaded. Check the file in playlist.js.");
    };
    const events = { timeupdate: tick, durationchange: tick, play: on, pause: off, ended, error: failed };
    Object.entries(events).forEach(([k, f]) => audio.addEventListener(k, f));
    return () => Object.entries(events).forEach(([k, f]) => audio.removeEventListener(k, f));
  }, [audio, load, play]);

  const value = useMemo(
    () => ({ tracks: playlist, index, track: playlist[index], playing, volume, shuffle, repeat, error, toggle, next, prev, select, seek, setVolume, cycleRepeat, toggleShuffle }),
    [index, playing, volume, shuffle, repeat, error, toggle, next, prev, select, seek, setVolume, cycleRepeat, toggleShuffle],
  );

  return (
    <PlayerContext.Provider value={value}>
      <TimeContext.Provider value={time}>{children}</TimeContext.Provider>
    </PlayerContext.Provider>
  );
}
