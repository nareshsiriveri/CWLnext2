import { STATUSES } from "@/lib/constants";

interface StatusPillProps {
  status: string;
}

export default function StatusPill({ status }: StatusPillProps) {
  const meta = STATUSES[status] ?? { label: status, cls: "status-draft" };
  return <span className={`status-pill ${meta.cls}`}>{meta.label}</span>;
}
