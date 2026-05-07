interface SparkProps {
  data: number[];
  color?: string;
  height?: number;
}

export default function Spark({
  data,
  color = "var(--accent)",
  height = 36,
}: SparkProps) {
  const w = 120;
  const h = height;
  const pad = 2;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = max - min || 1;

  const pts = data
    .map((d, i) => {
      const x = pad + (i / (data.length - 1)) * (w - pad * 2);
      const y = h - pad - ((d - min) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const area = `M${pad},${h} L ${pts.split(" ").join(" L ")} L ${w - pad},${h} Z`;

  return (
    <svg
      className="spark"
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
    >
      <path d={area} fill={color} opacity="0.12" />
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
