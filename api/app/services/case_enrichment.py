"""Compute derived fields for CaseOut from ORM relationships."""

from ..models.case import Case
from ..schemas.cases import CaseOut


def enrich_case(case: Case) -> CaseOut:
    out = CaseOut.model_validate(case)

    cp = case.counterparty
    grp = case.group

    if cp:
        out.entity = cp.name
        out.entity_code = cp.id
        out.industry = cp.industry
        out.domicile = cp.domicile
        out.division = cp.division

        facs = cp.facilities or []
        if not case.cascade and case.selected_facility_ids:
            facs = [f for f in facs if f.id in case.selected_facility_ids]

        out.exposure = sum(f.drawn for f in facs)
        out.dpd = max((f.dpd for f in facs), default=0)
        out.ltv = max((f.ltv for f in facs), default=0)

    if grp:
        out.group_name = grp.name
        if case.level.value == "group":
            out.entity = grp.name
            out.entity_code = grp.id
            out.domicile = grp.domicile
            all_facs = []
            for c in grp.counterparties or []:
                all_facs.extend(c.facilities or [])
            out.exposure = sum(f.drawn for f in all_facs)
            out.dpd = max((f.dpd for f in all_facs), default=0)
            out.ltv = max((f.ltv for f in all_facs), default=0)
    elif cp and cp.group_id:
        out.group_name = cp.group_id

    return out
