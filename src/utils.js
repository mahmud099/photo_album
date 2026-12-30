// The single-file preview injects window.__ASSETS__; a normal build uses the path as written.
export const asset = (path) => (typeof window !== 'undefined' && window.__ASSETS__?.[path]) || path;

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const scrollToId = (id) =>
  document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });

export const formatTime = (s) => {
  if (!Number.isFinite(s)) return '0:00';
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

export const formatDate = (d) => {
  if (!d) return '';
  const [y, m] = d.split('-');
  return new Date(Number(y), Number(m) - 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
};
