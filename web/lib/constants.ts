export const STATUSES: Record<string, { label: string; cls: string }> = {
  draft: { label: "Draft", cls: "status-draft" },
  pending: { label: "Pending Approval", cls: "status-pending" },
  rework: { label: "Rework Required", cls: "status-rework" },
  "update-req": { label: "Update Required", cls: "status-update-req" },
  approved: { label: "Approved", cls: "status-approved" },
  declined: { label: "Declined", cls: "status-declined" },
  handover: { label: "In Handover", cls: "status-handover" },
  "closure-pending": { label: "Closure Pending", cls: "status-closure-pending" },
  closed: { label: "Closed", cls: "status-closed" },
};

export const FLAGS: Record<
  string,
  { label: string; cls: string; ord: number }
> = {
  green: { label: "Watch", cls: "flag-green", ord: 1 },
  amber: { label: "Caution", cls: "flag-amber", ord: 2 },
  orange: { label: "High", cls: "flag-orange", ord: 3 },
  red: { label: "Severe", cls: "flag-red", ord: 4 },
};

export const REASONS = [
  "Covenant Breach",
  "Financial Deterioration",
  "Rating Downgrade",
  "Sector Stress",
  "Payment Default",
  "Restructuring",
  "Fraud / Irregularity",
  "Regulatory Action",
  "Management Change",
  "Cross-Default",
  "Other",
] as const;

export type CaseStatus = keyof typeof STATUSES;
export type CaseFlag = keyof typeof FLAGS;

export const CRO_DIRECTIONS = [
  { id: "maintain", label: "Maintain on Watch", tone: "ok", hint: "Continue current monitoring cadence; no scope change.", desc: "Continue monitoring with existing parameters" },
  { id: "tighten", label: "Tighten Monitoring", tone: "warn", hint: "Increase reporting frequency to weekly; require independent review.", desc: "Increase reporting frequency and oversight" },
  { id: "rerate", label: "Mandate Rating Review", tone: "warn", hint: "Refer to credit risk for PD/LGD reassessment within 10 business days.", desc: "Reassess risk rating and pricing" },
  { id: "handover", label: "Handover to Recovery", tone: "severe", hint: "Refer to Recovery; case should move into handover workflow.", desc: "Transfer case to recovery team" },
  { id: "closure", label: "Initiate Closure", tone: "ok", hint: "Conditions for exit substantively met; instruct owner to file closure.", desc: "Begin exit / wind-down process" },
  { id: "custom", label: "Custom Direction", tone: "accent", hint: "Free-text direction (full justification required).", desc: "Provide specific direction" },
] as const;

export const ESCALATION_TRIGGERS: Record<string, { label: string; cls: string; desc: string }> = {
  material_change: { label: "Material Risk Change", cls: "tone-severe", desc: "Flag jump or PD downgrade" },
  severity_threshold: { label: "Severity Threshold Breach", cls: "tone-severe", desc: "Red flag with 30+ DPD" },
  prolonged: { label: "Prolonged Without Resolution", cls: "tone-warn", desc: "180+ days without improvement" },
};
