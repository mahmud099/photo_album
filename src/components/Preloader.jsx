import { useEffect, useState } from 'react';
import { site } from '../data/site.js';
import { photos } from '../data/photos.js';
import { asset, reducedMotion } from '../utils.js';

/** Progress counts real work only: the hero photographs and the web fonts. */
export default function Preloader({ onDone }) {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let alive = true;
    const timers = [];
    const started = performance.now();
    let seen = false;
    try {
      seen = sessionStorage.getItem('mpa-intro') === '1';
    } catch { /* ignore */ }
    // First visit lets the droplet bloom; return visits and reduced motion don't wait.
    const minimum = reducedMotion() ? 150 : seen ? 700 : 2400;

    const urls = site.heroPhotoIds.map((id) => photos.find((p) => p.id === id)).filter(Boolean).map((p) => asset(p.src));
    const jobs = urls.map(
      (url) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = img.onerror = resolve;
          img.src = url;
        }),
    );
    jobs.push(document.fonts?.ready ?? Promise.resolve());
    let count = 0;
    jobs.forEach((job) => job.then(() => alive && setProgress(++count / jobs.length)));

    let finished = false;
    const finish = () => {
      if (finished || !alive) return;
      finished = true;
      timers.push(
        setTimeout(() => {
          setLeaving(true);
          try {
            sessionStorage.setItem('mpa-intro', '1');
          } catch { /* ignore */ }
          timers.push(setTimeout(onDone, reducedMotion() ? 50 : 900));
        }, Math.max(0, minimum - (performance.now() - started))),
      );
    };
    Promise.all(jobs).then(finish);
    timers.push(setTimeout(finish, 7000)); // never trap someone on a slow connection

    document.documentElement.style.overflow = 'hidden';
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      document.documentElement.style.overflow = '';
    };
  }, [onDone]);

  return (
    <div className={`preloader ${leaving ? 'leaving' : ''}`}>
      <div className="orb-stage" aria-hidden="true">
        <span className="ripple" />
        <span className="ripple r2" />
        <div className="orb">
          <span className="orb-caustic" />
          <span className="orb-shine" />
          <span className="orb-shine small" />
        </div>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="particle" style={{ '--a': `${i * 36}deg`, '--r': `${104 + (i % 3) * 18}px`, '--s': `${4 + (i % 4) * 2}px`, animationDelay: `${-i * 0.7}s` }} />
        ))}
      </div>
      <p className="preloader-name">{site.name}</p>
      <p className="preloader-note">Loading beautiful memories...</p>
      <div className="preloader-bar" role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
      <button type="button" className="preloader-skip" onClick={onDone}>Skip intro</button>
    </div>
  );
}
