import { FLAGS } from "@/lib/constants";

interface FlagChipProps {
  flag: string;
  withLabel?: boolean;
}

export default function FlagChip({ flag, withLabel }: FlagChipProps) {
  const meta = FLAGS[flag] ?? FLAGS.green;
  return (
    <span className="row" style={{ gap: 6 }}>
      <span className={`flag-dot ${meta.cls}`} />
      {withLabel && <span style={{ fontSize: 12 }}>{meta.label}</span>}
    </span>
  );
}
