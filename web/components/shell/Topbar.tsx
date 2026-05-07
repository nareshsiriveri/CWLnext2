"use client";

import { usePathname } from "next/navigation";
import { Search, Bell } from "lucide-react";

const CRUMB_MAP: Record<string, string[]> = {
  "/dashboard": ["Workspace", "Dashboard"],
  "/cases": ["Workspace", "Case List"],
  "/new": ["Workspace", "New Case"],
  "/review": ["Workspace", "Review Queue"],
  "/monthly": ["Workspace", "Monthly Reviews"],
  "/cro": ["Workspace", "CRO Escalations"],
  "/mi": ["Insights", "MI & Reporting"],
  "/admin": ["Settings", "Administration"],
};

function resolveCrumbs(pathname: string): string[] {
  if (CRUMB_MAP[pathname]) return CRUMB_MAP[pathname];
  if (pathname.startsWith("/cases/")) {
    const id = pathname.split("/")[2];
    return ["Workspace", "Case List", id];
  }
  return ["Workspace"];
}

export default function Topbar() {
  const pathname = usePathname();
  const crumbs = resolveCrumbs(pathname);

  return (
    <div className="topbar">
      <div className="crumbs">
        {crumbs.map((c, i) => (
          <span key={i}>
            {i > 0 && <span className="sep">/</span>}
            <span className={i === crumbs.length - 1 ? "here" : ""}> {c}</span>
          </span>
        ))}
      </div>
      <div className="topbar-grow" />
      <div className="topbar-search">
        <Search size={14} />
        <input placeholder="Search cases, entities, IDs…" />
        <kbd>⌘K</kbd>
      </div>
      <button className="icon-btn" title="Notifications">
        <Bell size={16} />
      </button>
    </div>
  );
}
