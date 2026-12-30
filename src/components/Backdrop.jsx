// Fixed ocean light and a few water droplets. Gradients only, so it stays cheap to paint.
const drops = [
  [6, 18, 46], [91, 12, 22], [84, 34, 64], [11, 63, 18], [95, 71, 34], [47, 88, 14], [3, 90, 52], [72, 8, 12],
];

export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="tide tide-a" />
      <div className="tide tide-b" />
      <div className="tide tide-c" />
      <div className="tide tide-d" />
      {drops.map(([x, y, s], i) => (
        <span key={i} className="drop" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s * 1.06, animationDelay: `${-i * 2.3}s`, animationDuration: `${11 + i}s` }} />
      ))}
    </div>
  );
}
