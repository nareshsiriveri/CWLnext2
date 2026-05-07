interface BarDatum {
  label: string;
  value: number;
}

interface SimpleBarChartProps {
  data: BarDatum[];
  color?: string;
}

export default function SimpleBarChart({
  data,
  color = "var(--accent)",
}: SimpleBarChartProps) {
  const max = Math.max(...data.map((d) => d.value));

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        gap: 6,
        height: 120,
        padding: "8px 4px",
      }}
    >
      {data.map((d, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
          }}
        >
          <div
            style={{
              flex: 1,
              width: "100%",
              display: "flex",
              alignItems: "flex-end",
            }}
          >
            <div
              style={{
                width: "100%",
                height: `${(d.value / max) * 100}%`,
                background: color,
                borderRadius: "3px 3px 0 0",
                minHeight: 2,
                opacity: 0.85,
              }}
            />
          </div>
          <div
            style={{
              fontSize: 10,
              color: "var(--ink-3)",
              fontFamily: "var(--mono)",
            }}
          >
            {d.label}
          </div>
        </div>
      ))}
    </div>
  );
}
