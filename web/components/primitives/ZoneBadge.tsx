interface ZoneBadgeProps {
  zone: "green" | "red";
}

export default function ZoneBadge({ zone }: ZoneBadgeProps) {
  return (
    <span className={`zone-badge zone-${zone}`}>
      {zone === "red" ? "Red Zone" : "Green Zone"}
    </span>
  );
}
