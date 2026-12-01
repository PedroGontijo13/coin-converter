/**
 * A guilloché rosette, the interlaced line pattern engraved on banknotes.
 * Each ring is a circle whose radius is modulated by a sine wave; stacking
 * rings with shifted phases produces the woven look.
 */
function ring(radius: number, depth: number, lobes: number, phase: number) {
  const steps = 360;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const r = radius + depth * Math.sin(lobes * angle + phase);
    const x = (100 + r * Math.cos(angle)).toFixed(2);
    const y = (100 + r * Math.sin(angle)).toFixed(2);
    d += `${i === 0 ? "M" : "L"}${x} ${y}`;
  }
  return `${d}Z`;
}

const paths = [
  ...Array.from({ length: 8 }, (_, i) => ring(72, 22, 12, (i / 8) * Math.PI * 2)),
  ...Array.from({ length: 6 }, (_, i) => ring(40, 12, 8, (i / 6) * Math.PI * 2)),
  ...Array.from({ length: 4 }, (_, i) => ring(18, 5, 6, (i / 4) * Math.PI * 2)),
];

export default function Guilloche({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" fill="none">
      {paths.map((d, i) => (
        <path key={i} d={d} stroke="currentColor" strokeWidth="0.45" />
      ))}
    </svg>
  );
}
