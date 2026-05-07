import enum


class CaseStatus(str, enum.Enum):
    draft = "draft"
    pending = "pending"
    rework = "rework"
    update_req = "update-req"
    approved = "approved"
    declined = "declined"
    handover = "handover"
    closure_pending = "closure-pending"
    closed = "closed"


class CaseFlag(str, enum.Enum):
    green = "green"
    amber = "amber"
    orange = "orange"
    red = "red"


class Zone(str, enum.Enum):
    green = "green"
    red = "red"


class CaseLevel(str, enum.Enum):
    counterparty = "counterparty"
    group = "group"


class ReviewTrend(str, enum.Enum):
    improving = "improving"
    stable = "stable"
    deteriorating = "deteriorating"


class ReviewOutcome(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rework = "rework"


class EscalationTrigger(str, enum.Enum):
    material_change = "material-change"
    severity_threshold = "severity-threshold"
    prolonged = "prolonged"


class Severity(str, enum.Enum):
    high = "high"
    medium = "medium"
    low = "low"


class UserRole(str, enum.Enum):
    case_owner = "case_owner"
    senior_case_owner = "senior_case_owner"
    approver = "approver"
    head_credit_risk = "head_credit_risk"
    risk_committee = "risk_committee"
    relationship_manager = "relationship_manager"
    risk_analyst = "risk_analyst"
    compliance = "compliance"
    data_steward = "data_steward"
    auditor = "auditor"
    recovery_officer = "recovery_officer"
    group_approver = "group_approver"
    cro = "cro"
