const API_BASE = "/api/v1";

function getDevUserId(): string {
  if (typeof window !== "undefined") {
    const p = new URLSearchParams(window.location.search);
    if (p.get("user")) return p.get("user")!;
  }
  return "r.marlow";
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-User-Id": getDevUserId(),
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.detail ?? body?.error?.message ?? res.statusText);
  }
  return res.json();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function qs(params: any): string {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== "" && v !== "all") s.set(k, String(v));
  }
  const str = s.toString();
  return str ? `?${str}` : "";
}

import type {
  AuditEntryOut,
  CaseListFilters,
  CaseOut,
  DataQualityIssueOut,
  EscalationOut,
  FacilityOut,
  GroupOut,
  MonthlyReviewOut,
  PaginatedResponse,
  ParameterOut,
  TrendsOut,
  UserOut,
} from "./types";

export const api = {
  cases: {
    list: (filters: CaseListFilters = {}) =>
      request<PaginatedResponse<CaseOut>>(`/cases${qs(filters)}`),
    get: (id: string) => request<CaseOut>(`/cases/${id}`),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    create: (body: Record<string, any>) =>
      request<CaseOut>("/cases", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    patch: (id: string, body: Record<string, any>) =>
      request<CaseOut>(`/cases/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    submit: (id: string) =>
      request<CaseOut>(`/cases/${id}/submit`, { method: "POST" }),
    facilities: (id: string) => request<FacilityOut[]>(`/cases/${id}/facilities`),
    audit: (id: string) => request<AuditEntryOut[]>(`/cases/${id}/audit`),
  },
  reviews: {
    queue: () => request<CaseOut[]>("/reviews/queue"),
    submit: (caseId: string, body: { trend: string; commentary: string; risk_assessment: string }) =>
      request<MonthlyReviewOut>(`/cases/${caseId}/reviews`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    approve: (reviewId: string, note?: string) =>
      request<MonthlyReviewOut>(`/reviews/${reviewId}/approve`, {
        method: "POST",
        body: JSON.stringify({ note: note ?? "" }),
      }),
    rework: (reviewId: string, note?: string) =>
      request<MonthlyReviewOut>(`/reviews/${reviewId}/rework`, {
        method: "POST",
        body: JSON.stringify({ note: note ?? "" }),
      }),
  },
  escalations: {
    queue: (trigger?: string) =>
      request<CaseOut[]>(`/escalations${qs({ trigger })}`),
    count: () => request<{ open: number }>("/escalations/count"),
    get: (caseId: string) => request<EscalationOut>(`/cases/${caseId}/escalation`),
    logDirection: (caseId: string, body: { direction_id: string; note: string }) =>
      request<EscalationOut>(`/cases/${caseId}/escalation/direction`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
  users: {
    me: () => request<UserOut>("/me"),
    list: (params?: Record<string, unknown>) =>
      request<PaginatedResponse<UserOut>>(`/users${qs(params ?? {})}`),
  },
  reference: {
    reasons: () => request<string[]>("/reference/reasons"),
    statuses: () => request<Record<string, string>>("/reference/statuses"),
    hierarchy: () => request<GroupOut[]>("/reference/hierarchy"),
  },
  reporting: {
    trends: () => request<TrendsOut>("/reporting/trends"),
    dataQuality: () => request<DataQualityIssueOut[]>("/reporting/data-quality"),
    resolveIssue: (id: string) =>
      request<DataQualityIssueOut>(`/reporting/data-quality/${id}/resolve`, {
        method: "POST",
      }),
  },
  parameters: {
    list: (scope?: string) =>
      request<ParameterOut[]>(`/parameters${qs({ scope })}`),
    update: (scope: string, key: string, value: string) =>
      request<ParameterOut>(`/parameters/${encodeURIComponent(scope)}/${encodeURIComponent(key)}`, {
        method: "PUT",
        body: JSON.stringify({ value }),
      }),
  },
  health: () => request<{ status: string }>("/health"),
};
