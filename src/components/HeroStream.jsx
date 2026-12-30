import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { site } from '../data/site.js';
import { asset, reducedMotion } from '../utils.js';

const SECONDS_PER_PHOTO = 1;

/*
  An endless right-to-left stream through the hero's layered arc.
  `t` counts photos that have passed. Each card's place is p = k - t - 2,
  so p = -2..2 is the five-card composition and p = ±3 is just out of sight.
  Only 7 cards exist in the DOM. Frames are written straight to their styles;
  React re-renders once per photo, when one card retires and another joins.
*/
function HeroStream({ photos, onOpen, active }) {
  // The five chosen hero photos open the show; the other 45 follow in their own order.
  const sequence = useMemo(() => {
    const first = site.heroPhotoIds.map((id) => photos.find((p) => p.id === id)).filter(Boolean);
    return [...first, ...photos.filter((p) => !first.includes(p))];
  }, [photos]);
  const count = sequence.length;
  const wrap = (k) => ((k % count) + count) % count;

  const [base, setBase] = useState(0);
  const arcRef = useRef(null);
  const slots = useRef(new Map());
  const t = useRef(0);
  const size = useRef({ step: 0 });
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const held = useRef(false); // keyboard focus holds the stream still

  const draw = useCallback(() => {
    const { x, y } = pointer.current;
    slots.current.forEach((el, k) => {
      const p = k - t.current - 2;
      const a = Math.abs(p);
      const tx = p * size.current.step + x * (18 - Math.min(a, 2) * 4);
      const ty = p * p * 6 + y * 12;
      el.style.transform = `translate3d(${tx}px, ${ty}px, ${a * 22}px) rotateY(${p * -17 + x * 5}deg) rotate(${p * 1.3}deg) scale(${1.1 - a * 0.09})`;
      el.style.opacity = Math.max(0, Math.min(1, 3 - a));
      el.style.zIndex = 100 - Math.round(a * 10);
      el.style.visibility = a >= 3 ? 'hidden' : 'visible';
    });
  }, []);

  const measure = useCallback(() => {
    const el = slots.current.values().next().value;
    if (!el) return;
    size.current.step = el.offsetWidth * (window.matchMedia('(max-width: 600px)').matches ? 0.7 : 0.92);
    draw();
  }, [draw]);

  useLayoutEffect(() => {
    measure();
  }, [base, measure]);

  useEffect(() => {
    const observer = new ResizeObserver(measure);
    observer.observe(arcRef.current);
    return () => observer.disconnect();
  }, [measure]);

  useEffect(() => {
    if (!active || reducedMotion()) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); // no leap after a hidden tab
      last = now;
      if (!held.current) t.current += dt / SECONDS_PER_PHOTO;
      const q = pointer.current;
      q.x += (q.tx - q.x) * 0.06;
      q.y += (q.ty - q.y) * 0.06;
      draw();
      setBase(Math.floor(t.current)); // React ignores this until the number changes
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, draw]);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const move = (e) => {
      pointer.current.tx = e.clientX / window.innerWidth - 0.5;
      pointer.current.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  // Fetch the next arrivals early so no card enters blank.
  useEffect(() => {
    [6, 7, 8].forEach((n) => {
      new Image().src = asset(sequence[wrap(base + n)].src);
    });
  }, [base, sequence]);

  if (!count) return null;
  return (
    <div
      className="arc"
      ref={arcRef}
      onFocus={(e) => (held.current = e.target.matches(':focus-visible'))}
      onBlur={() => (held.current = false)}
    >
      {Array.from({ length: 7 }, (_, i) => base - 1 + i).map((k) => {
        const photo = sequence[wrap(k)];
        return (
          <div key={k} className="arc-slot" ref={(el) => { if (el) slots.current.set(k, el); else slots.current.delete(k); }}>
            <button type="button" className="arc-card" onClick={() => onOpen(sequence, wrap(k))} aria-label={`View ${photo.title}`}>
              <span className="arc-frame">
                <img src={asset(photo.src)} alt={photo.title} width={photo.width} height={photo.height} draggable="false" />
              </span>
            </button>
          </div>
        );
      })}
      <span className="hero-drop d1" aria-hidden="true" />
      <span className="hero-drop d2" aria-hidden="true" />
      <span className="hero-drop d3" aria-hidden="true" />
    </div>
  );
}

export default memo(HeroStream);
