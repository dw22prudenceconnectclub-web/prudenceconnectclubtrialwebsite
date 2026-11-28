/** Small, dependency-free SVG charts in the brand palette. No layout reads, no animation frames. */

export type Point = { label: string; value: number };

const BRAND = {
  gold: "var(--gold)",
  goldSoft: "color-mix(in oklch, var(--gold) 55%, transparent)",
  navy: "var(--primary)",
  navySoft: "color-mix(in oklch, var(--primary) 38%, transparent)",
  track: "color-mix(in oklch, var(--foreground) 8%, transparent)",
};

/** Line + area trend. Values are normalised to the chart height. */
export function Sparkline({
  values,
  height = 64,
  label,
}: {
  values: number[];
  height?: number;
  label?: string;
}) {
  const w = 240;
  const h = height;
  const pad = 6;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = max - min || 1;
  const step = values.length > 1 ? (w - pad * 2) / (values.length - 1) : 0;
  const points = values.map((v, i) => {
    const x = pad + i * step;
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return [x, y] as const;
  });
  const line = points
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${points.at(-1)?.[0] ?? pad},${h - pad} L${pad},${h - pad} Z`;
  return (
    <svg
      className="chart"
      viewBox={`0 0 ${w} ${h}`}
      height={h}
      role="img"
      aria-label={label ?? "Trend"}
      preserveAspectRatio="none"
    >
      <path className="area" d={area} />
      <path className="line" d={line} vectorEffect="non-scaling-stroke" />
      <circle className="dot" cx={points.at(-1)?.[0]} cy={points.at(-1)?.[1]} r="3.4" />
    </svg>
  );
}

/** Vertical bars with month labels. The last bar is highlighted. */
export function BarChart({
  data,
  highlight,
  height = 170,
  unit = "",
}: {
  data: Point[];
  /** Index to highlight; defaults to the last bar. */
  highlight?: number;
  height?: number;
  unit?: string;
}) {
  const w = 340;
  const h = height;
  const top = 14;
  const bottom = 28;
  const max = Math.max(...data.map((d) => d.value), 1);
  const gap = data.length > 1 ? 10 : 0;
  const barW = Math.max(6, (w - gap * (data.length - 1)) / Math.max(data.length, 1));
  const pick = highlight ?? data.length - 1;
  return (
    <svg className="chart" viewBox={`0 0 ${w} ${h}`} height={h} role="img" aria-label="Bar chart">
      <line className="grid-line" x1="0" y1={top} x2={w} y2={top} />
      <line className="grid-line" x1="0" y1={h - bottom} x2={w} y2={h - bottom} />
      {data.map((d, i) => {
        const usable = h - top - bottom;
        const bh = Math.max(2, (d.value / max) * usable);
        const x = i * (barW + gap);
        const y = h - bottom - bh;
        return (
          <g key={`${d.label}-${i}`}>
            <rect
              className={`bar ${i === pick ? "is-now" : ""}`}
              x={x}
              y={y}
              width={barW}
              height={bh}
              rx={Math.min(6, barW / 2)}
            >
              <title>{`${d.label}: ${d.value}${unit}`}</title>
            </rect>
            <text x={x + barW / 2} y={h - 8} textAnchor="middle">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export type Segment = { label: string; value: number; color?: string };

const segmentColors = [BRAND.gold, BRAND.navy, BRAND.goldSoft, BRAND.navySoft];

/** Ring chart with the total in the middle. */
export function Donut({
  segments,
  size = 148,
  thickness = 15,
  centerLabel,
}: {
  segments: Segment[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
}) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  let offset = 0;
  return (
    <div className="donut-wrap">
      <svg
        className="donut"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={segments.map((s) => `${s.label}: ${s.value}`).join(", ")}
      >
        <circle className="track" cx={size / 2} cy={size / 2} r={r} strokeWidth={thickness} />
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {segments.map((s, i) => {
            const len = total ? (s.value / total) * c : 0;
            const dash = `${Math.max(len - 2, 0)} ${c}`;
            const el = (
              <circle
                key={s.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                strokeWidth={thickness}
                stroke={s.color ?? segmentColors[i % segmentColors.length]}
                strokeDasharray={dash}
                strokeDashoffset={-offset}
              />
            );
            offset += len;
            return el;
          })}
        </g>
        <text x="50%" y="48%" textAnchor="middle" fontSize={size * 0.2} fontWeight={600}>
          {total}
        </text>
        <text x="50%" y="62%" textAnchor="middle" fontSize={size * 0.075}>
          {centerLabel ?? "total"}
        </text>
      </svg>
      <ul className="legend">
        {segments.map((s, i) => (
          <li key={s.label}>
            <span
              className="swatch"
              style={{ background: s.color ?? segmentColors[i % segmentColors.length] }}
            />
            <span>{s.label}</span>
            <span className="legend-value">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Single-value progress ring. */
export function Ring({
  value,
  max,
  size = 116,
  thickness = 11,
  label,
}: {
  value: number;
  max: number;
  size?: number;
  thickness?: number;
  label?: string;
}) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const ratio = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <circle className="track" cx={size / 2} cy={size / 2} r={r} strokeWidth={thickness} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        strokeWidth={thickness}
        stroke={BRAND.gold}
        strokeLinecap="round"
        strokeDasharray={`${ratio * c} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        x="50%"
        y="53%"
        textAnchor="middle"
        fontSize={size * 0.22}
        fontWeight={600}
        fill="currentColor"
        fontFamily="var(--font-display)"
      >
        {Math.round(ratio * 100)}%
      </text>
    </svg>
  );
}

/** Horizontal progress bar with a label and value. */
export function Meter({
  label,
  value,
  max,
  suffix = "",
}: {
  label: string;
  value: number;
  max: number;
  suffix?: string;
}) {
  const pct = max > 0 ? Math.min(Math.round((value / max) * 100), 100) : 0;
  return (
    <div className="meter">
      <div className="meter-top">
        <span>{label}</span>
        <b>
          {value}
          {suffix}
        </b>
      </div>
      <div
        className="meter-track"
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div className="meter-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
