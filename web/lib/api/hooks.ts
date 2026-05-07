import { useQuery } from "@tanstack/react-query";
import { api } from "./client";
import type { CaseListFilters } from "./types";

export function useCases(filters: CaseListFilters = {}) {
  return useQuery({
    queryKey: ["cases", filters],
    queryFn: () => api.cases.list(filters),
  });
}

export function useCase(id: string) {
  return useQuery({
    queryKey: ["case", id],
    queryFn: () => api.cases.get(id),
    enabled: !!id,
  });
}

export function useCaseFacilities(id: string) {
  return useQuery({
    queryKey: ["case-facilities", id],
    queryFn: () => api.cases.facilities(id),
    enabled: !!id,
  });
}

export function useCaseAudit(id: string) {
  return useQuery({
    queryKey: ["case-audit", id],
    queryFn: () => api.cases.audit(id),
    enabled: !!id,
  });
}

export function useReviewQueue() {
  return useQuery({
    queryKey: ["review-queue"],
    queryFn: () => api.reviews.queue(),
  });
}

export function useEscalationQueue(trigger?: string) {
  return useQuery({
    queryKey: ["escalation-queue", trigger],
    queryFn: () => api.escalations.queue(trigger),
  });
}

export function useEscalation(caseId: string) {
  return useQuery({
    queryKey: ["escalation", caseId],
    queryFn: () => api.escalations.get(caseId),
    enabled: !!caseId,
  });
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => api.users.me(),
    staleTime: Infinity,
  });
}

export function useEscalationCount() {
  return useQuery({
    queryKey: ["escalation-count"],
    queryFn: () => api.escalations.count(),
    refetchInterval: 60_000,
  });
}

export function useHierarchy() {
  return useQuery({
    queryKey: ["hierarchy"],
    queryFn: () => api.reference.hierarchy(),
    staleTime: 5 * 60 * 1000,
  });
}
