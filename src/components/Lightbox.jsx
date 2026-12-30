import { useCallback, useEffect, useRef, useState } from 'react';
import { asset, formatDate, reducedMotion } from '../utils.js';
import { Close, Left, Right } from './Icons.jsx';

export default function Lightbox({ list, start, onClose }) {
  const [{ index, dir }, setPos] = useState({ index: start, dir: 0 });
  const [closing, setClosing] = useState(false);
  const rootRef = useRef(null);
  const closeRef = useRef(null);
  const timer = useRef(0);
  const touch = useRef(null);
  const photo = list[index];
  const many = list.length > 1;

  const step = useCallback((d) => setPos((p) => ({ index: (p.index + d + list.length) % list.length, dir: d })), [list.length]);
  const close = useCallback(() => {
    setClosing(true);
    timer.current = setTimeout(onClose, reducedMotion() ? 0 : 280);
  }, [onClose]);

  useEffect(() => {
    const before = document.activeElement;
    const y = window.scrollY;
    document.documentElement.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      clearTimeout(timer.current);
      document.documentElement.style.overflow = '';
      window.scrollTo({ top: y, behavior: 'instant' });
      // wait a frame: the page is still `inert` at this moment
      requestAnimationFrame(() => before?.focus?.({ preventScroll: true }));
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'Tab') {
        const f = [...rootRef.current.querySelectorAll('button')];
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close, step]);

  // Have the neighbours ready before they're asked for.
  useEffect(() => {
    [1, -1].forEach((d) => {
      new Image().src = asset(list[(index + d + list.length) % list.length].src);
    });
  }, [index, list]);

  return (
    <div
      ref={rootRef}
      className={`lightbox ${closing ? 'closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      onClick={(e) => e.target.dataset.backdrop && close()}
      onTouchStart={(e) => (touch.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null)}
      onTouchEnd={(e) => {
        if (!touch.current || !many) return;
        const dx = e.changedTouches[0].clientX - touch.current[0];
        const dy = e.changedTouches[0].clientY - touch.current[1];
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
      }}
      data-backdrop="1"
    >
      <div className="lb-top">
        <span className="lb-count glass" aria-live="polite">{index + 1} / {list.length}</span>
        <button ref={closeRef} type="button" className="icon-btn glass" onClick={close} aria-label="Close viewer"><Close /></button>
      </div>
      <div className="lb-stage" data-backdrop="1">
        <img key={photo.id} className="lb-img" style={{ '--from': `${dir * 36}px` }} src={asset(photo.src)} alt={photo.title} />
      </div>
      <div className="lb-bottom">
        {many && <button type="button" className="icon-btn glass" onClick={() => step(-1)} aria-label="Previous photograph"><Left /></button>}
        <div className="lb-caption" key={photo.id}>
          <h3>{photo.title}</h3>
          <p>{photo.description}{photo.date && ` · ${formatDate(photo.date)}`}</p>
        </div>
        {many && <button type="button" className="icon-btn glass" onClick={() => step(1)} aria-label="Next photograph"><Right /></button>}
      </div>
    </div>
  );
}
