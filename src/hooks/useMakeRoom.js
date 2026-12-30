import { useCallback, useEffect, useRef } from 'react';

const REACH = 90; // how close (px) a card must be to count as a neighbour

/** Eases neighbouring cards away from the hovered one, using the CSS `translate` property. */
export function useMakeRoom() {
  const gridRef = useRef(null);
  const moved = useRef([]);

  const settle = useCallback(() => {
    moved.current.forEach((el) => (el.style.translate = ''));
    moved.current = [];
  }, []);

  const makeRoom = useCallback(
    (cell) => {
      settle();
      // offset* values ignore transforms, so floating and earlier pushes don't skew the maths.
      const h = { l: cell.offsetLeft, t: cell.offsetTop, w: cell.offsetWidth, h: cell.offsetHeight };
      for (const other of gridRef.current.children) {
        if (other === cell) continue;
        const l = other.offsetLeft;
        const t = other.offsetTop;
        const gapX = Math.max(l - (h.l + h.w), h.l - (l + other.offsetWidth), 0);
        const gapY = Math.max(t - (h.t + h.h), h.t - (t + other.offsetHeight), 0);
        const gap = Math.hypot(gapX, gapY);
        if (gap > REACH) continue;
        const dx = l + other.offsetWidth / 2 - (h.l + h.w / 2);
        const dy = t + other.offsetHeight / 2 - (h.t + h.h / 2);
        const push = 16 * (1 - gap / (REACH * 1.5));
        const x = gapX > 0 ? Math.sign(dx) * push : 0;
        const y = gapY > 0 || gapX === 0 ? Math.sign(dy) * push : 0;
        other.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
        moved.current.push(other);
      }
    },
    [settle],
  );

  useEffect(() => {
    window.addEventListener('resize', settle);
    return () => window.removeEventListener('resize', settle);
  }, [settle]);

  return { gridRef, makeRoom, settle };
}
