"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  List,
  Plus,
  CheckCircle2,
  Calendar,
  TriangleAlert,
  BarChart3,
  Settings,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEscalationCount, useCurrentUser } from "@/lib/api/hooks";

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: ReactNode;
  badge?: number;
  hot?: boolean;
}

const WORKSPACE_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="icon" /> },
  { id: "cases", label: "Case List", href: "/cases", icon: <List className="icon" /> },
  { id: "new", label: "New Case", href: "/new", icon: <Plus className="icon" /> },
  { id: "review", label: "Review Queue", href: "/review", icon: <CheckCircle2 className="icon" />, hot: true },
  { id: "monthly", label: "Monthly Reviews", href: "/monthly", icon: <Calendar className="icon" />, hot: true },
  { id: "cro", label: "CRO Escalations", href: "/cro", icon: <TriangleAlert className="icon" />, hot: true },
];

const INSIGHTS_ITEMS: NavItem[] = [
  { id: "mi", label: "MI & Reporting", href: "/mi", icon: <BarChart3 className="icon" /> },
];

const SETTINGS_ITEMS: NavItem[] = [
  { id: "admin", label: "Administration", href: "/admin", icon: <Settings className="icon" /> },
];

function NavSection({ title, items, badges }: { title: string; items: NavItem[]; badges?: Record<string, number> }) {
  const pathname = usePathname();

  return (
    <div className="nav-section">
      <div className="nav-section-h">{title}</div>
      {items.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(item.href));
        const badgeCount = badges?.[item.id] ?? item.badge;

        return (
          <Link
            key={item.id}
            href={item.href}
            className={`nav-item ${isActive ? "is-on" : ""}`}
          >
            <span className="icon">{item.icon}</span>
            <span>{item.label}</span>
            {badgeCount != null && badgeCount > 0 && (
              <span className={`badge ${item.hot ? "hot" : ""}`}>
                {badgeCount}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}

export default function SideNav() {
  const { data: escCount } = useEscalationCount();
  const { data: user } = useCurrentUser();

  const badges: Record<string, number> = {};
  if (escCount?.open) badges.cro = escCount.open;

  return (
    <aside className="nav">
      <div className="nav-brand">
        <div className="mark">cw</div>
        <div>
          <div className="name">CWLnext</div>
          <div className="sub">Risk Workflow</div>
        </div>
      </div>

      <NavSection title="Workspace" items={WORKSPACE_ITEMS} badges={badges} />
      <NavSection title="Insights" items={INSIGHTS_ITEMS} />
      <NavSection title="Settings" items={SETTINGS_ITEMS} />

      <div className="nav-foot">
        <div className="nav-user-avatar">{user?.initials ?? "RM"}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="nav-user-name">{user?.name ?? "R. Marlow"}</div>
          <div className="nav-user-role">{user?.role?.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) ?? "Case Owner"}</div>
        </div>
      </div>
    </aside>
  );
}
