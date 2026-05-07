export interface OwnerSummary {
  id: string;
  name: string;
  initials: string;
}

export interface EscalationSummary {
  id: string;
  trigger_type: string;
  severity: string;
  resolved: boolean;
  triggered_on?: string;
}

export interface CaseOut {
  id: string;
  level: "counterparty" | "group";
  counterparty_id: string | null;
  group_id: string | null;
  cascade: boolean;
  selected_facility_ids: string[] | null;
  selected_counterparty_ids: string[] | null;
  per_cp_facility_ids: Record<string, string[]> | null;
  status: string;
  flag: string;
  reason: string;
  since_date: string | null;
  pd_rating: string;
  zone: "green" | "red";
  owner_id: string;
  approver_id: string | null;
  owner: OwnerSummary | null;
  approver: OwnerSummary | null;
  escalation: EscalationSummary | null;
  monthly_reviews?: MonthlyReviewOut[];
  closure_justification: string | null;
  closure_exit_criteria: Record<string, unknown> | null;
  closure_requested_on: string | null;
  closure_decision: string | null;
  created_at: string;
  updated_at: string;
  entity: string;
  entity_code: string;
  group_name: string;
  exposure: number;
  dpd: number;
  ltv: number;
  industry: string;
  domicile: string;
  division: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface UserOut {
  id: string;
  name: string;
  initials: string;
  role: string;
  division: string;
  region: string;
  email: string;
  status: string;
}

export interface FacilityOut {
  id: string;
  counterparty_id: string;
  name: string;
  type: string;
  currency: string;
  limit_amt: number;
  drawn: number;
  collateral: string;
  ltv: number;
  dpd: number;
  maturity: string;
}

export interface CounterpartyOut {
  id: string;
  name: string;
  industry: string;
  domicile: string;
  lei: string;
  division: string;
  group_id: string;
  facilities: FacilityOut[];
}

export interface GroupOut {
  id: string;
  name: string;
  domicile: string;
  counterparties: CounterpartyOut[];
}

export interface MonthlyReviewOut {
  id: string;
  case_id: string;
  month: string;
  trend: "improving" | "stable" | "deteriorating";
  commentary: string;
  risk_assessment: string;
  submitted_by_id: string;
  submitted_on: string;
  approved_by_id: string | null;
  outcome: string;
}

export interface CRODirectionOut {
  id: string;
  escalation_id: string;
  ts: string;
  actor_id: string;
  direction_id: string;
  direction_label: string;
  note: string;
}

export interface EscalationOut {
  id: string;
  case_id: string;
  trigger_type: string;
  reason: string;
  triggered_on: string;
  triggered_by: string;
  severity: string;
  signals: { label: string; before: string; after: string; direction: string }[];
  resolved: boolean;
  resolved_on: string | null;
  resolved_by_id: string | null;
  resolved_direction: string | null;
  directions: CRODirectionOut[];
}

export interface AuditEntryOut {
  id: string;
  case_id: string;
  ts: string;
  actor_id: string;
  action: string;
  note: string;
}

export interface CaseListFilters {
  status?: string;
  flag?: string;
  division?: string;
  owner?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface TrendsKPI {
  total_exposure: number;
  pct_on_watch: number;
  pct_delta: number;
  new_cases_qtr: number;
  new_cases_delta: number;
  avg_resolve_days: number;
}

export interface InflowOutflow {
  label: string;
  value: number;
}

export interface DivisionExposure {
  division: string;
  exposure: number;
}

export interface IndustryCount {
  industry: string;
  count: number;
}

export interface ResolutionSegment {
  label: string;
  value: number;
  color: string;
}

export interface TrendsOut {
  kpis: TrendsKPI;
  inflows_outflows: InflowOutflow[];
  by_division: DivisionExposure[];
  by_industry: IndustryCount[];
  resolution: ResolutionSegment[];
}

export interface DataQualityIssueOut {
  id: string;
  entity: string;
  issue: string;
  severity: string;
  resolved: boolean;
}

export interface ParameterOut {
  key: string;
  scope: string;
  value: string;
}
