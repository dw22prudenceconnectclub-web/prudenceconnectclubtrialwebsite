export function ClubGear({ className = "" }: { className?: string }) {
  const teeth = Array.from({ length: 12 }, (_, i) => {
    const angle = (i * Math.PI) / 6;
    const angles = [angle - 0.17, angle - 0.11, angle + 0.11, angle + 0.17];
    return angles
      .map((a, j) => {
        const r = j === 0 || j === 3 ? 82 : 98;
        return `${100 + Math.cos(a) * r},${100 + Math.sin(a) * r}`;
      })
      .join(" ");
  }).join(" ");
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <mask id="gear-cutout">
          <rect width="200" height="200" fill="white" />
          <circle cx="100" cy="100" r="57" fill="black" />
        </mask>
      </defs>
      <polygon points={teeth} fill="currentColor" mask="url(#gear-cutout)" />
    </svg>
  );
}
