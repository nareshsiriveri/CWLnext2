// CWLnext — main app shell with router
const { useState: useAS, useEffect: useAE } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "density": "comfortable",
  "role": "officer"
}/*EDITMODE-END*/;

function App() {
  const [tweaks, setTweak] = window.useTweaks(TWEAK_DEFAULTS);
  const [route, setRoute] = useAS({ name: "dash" });
  const [cases, setCases] = useAS(CASES);
  const [toast, setToast] = useAS("");

  useAE(() => {
    document.documentElement.dataset.theme = tweaks.theme;
    document.body.dataset.density = tweaks.density;
  }, [tweaks.theme, tweaks.density]);

  function go(name, opts) { setRoute({ name, ...(opts || {}) }); window.scrollTo(0, 0); }
  function showToast(m) { setToast(m); setTimeout(() => setToast(""), 2200); }

  const navItems = [
    { id: "dash",   label: "Dashboard",     icon: Icon.dash },
    { id: "list",   label: "Case List",     icon: Icon.list, badge: cases.length },
    { id: "new",    label: "New Case",      icon: Icon.plus },
    { id: "review", label: "Review Queue",  icon: Icon.review, badge: cases.filter(c => c.status === "pending" || c.status === "closure-pending").length, hot: true },
    { id: "monthly", label: "Monthly Reviews", icon: Icon.cal,
      badge: cases.filter(c => isMRDueOrOverdue(c) && c.owner === "R. Marlow").length, hot: true },
    { id: "cro",    label: "CRO Escalations", icon: Icon.escalate, badge: escalatedCases(cases).length, hot: true },
    { id: "mi",     label: "MI & Reporting", icon: Icon.chart },
    { id: "admin",  label: "Administration", icon: Icon.cog },
  ];

  const crumbMap = {
    dash: ["Workspace", "Dashboard"],
    list: ["Workspace", "Case List"],
    case: ["Workspace", "Case List", route.id || "Case"],
    new:  ["Workspace", "New Case"],
    review: ["Workspace", "Review Queue"],
    monthly: ["Workspace", "Monthly Reviews"],
    cro: ["Workspace", "CRO Escalations"],
    mi: ["Insights", "MI & Reporting"],
    admin: ["Settings", "Administration"],
  };
  const crumbs = crumbMap[route.name] || [];

  return (
    <div className="shell">
      <aside className="nav">
        <div className="nav-brand">
          <div className="mark">cw</div>
          <div>
            <div className="name">CWLnext</div>
            <div className="sub">Risk Workflow</div>
          </div>
        </div>
        <div className="nav-section">
          <div className="nav-section-h">Workspace</div>
          {navItems.slice(0, 6).map(n => (
            <button key={n.id} className={`nav-item ${route.name === n.id ? "is-on" : ""}`} onClick={() => go(n.id)}>
              <span className="icon">{n.icon}</span>
              <span>{n.label}</span>
              {n.badge != null && n.badge > 0 && <span className={`badge ${n.hot ? "hot" : ""}`}>{n.badge}</span>}
            </button>
          ))}
        </div>
        <div className="nav-section">
          <div className="nav-section-h">Insights</div>
          <button className={`nav-item ${route.name === "mi" ? "is-on" : ""}`} onClick={() => go("mi")}>
            <span className="icon">{Icon.chart}</span><span>MI & Reporting</span>
          </button>
        </div>
        <div className="nav-section">
          <div className="nav-section-h">Settings</div>
          <button className={`nav-item ${route.name === "admin" ? "is-on" : ""}`} onClick={() => go("admin")}>
            <span className="icon">{Icon.cog}</span><span>Administration</span>
          </button>
        </div>
        <div className="nav-foot">
          <div className="nav-user-avatar">RM</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="nav-user-name">R. Marlow</div>
            <div className="nav-user-role">{tweaks.role === "approver" ? "Approver" : "Case Owner"}</div>
          </div>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div className="crumbs">
            {crumbs.map((c, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="sep">/</span>}
                <span className={i === crumbs.length - 1 ? "here" : ""}>{c}</span>
              </React.Fragment>
            ))}
          </div>
          <div className="topbar-grow" />
          <div className="topbar-search">
            {Icon.search}
            <input placeholder="Search cases, entities, IDs…" />
            <kbd>⌘K</kbd>
          </div>
          <button className="icon-btn" title="Notifications">{Icon.bell}</button>
          <button className="icon-btn" title="Theme" onClick={() => setTweak("theme", tweaks.theme === "dark" ? "light" : "dark")}>
            {tweaks.theme === "dark" ? Icon.sun : Icon.moon}
          </button>
        </div>

        {route.name === "dash"   && <Dashboard go={go} role={tweaks.role} cases={cases} />}
        {route.name === "list"   && <CaseList go={go} cases={cases} setCases={setCases} />}
        {route.name === "case"   && <CaseView go={go} caseId={window.__activeCase} cases={cases} setCases={setCases} mode={route.mode} />}
        {route.name === "new"    && <NewCase go={go} cases={cases} setCases={setCases} />}
        {route.name === "review" && <Review go={go} cases={cases} setCases={setCases} />}
        {route.name === "monthly" && <MonthlyReviewQueue go={go} cases={cases} setCases={setCases} role={tweaks.role} />}
        {route.name === "cro"     && <CROReview go={go} cases={cases} setCases={setCases} />}
        {route.name === "mi"     && <MIReporting cases={cases} />}
        {route.name === "admin"  && <Admin />}
      </main>

      {toast && <div className="toast-wrap"><div className="toast">{toast}</div></div>}

      <TweaksPanel title="Tweaks">
        <TweakSection title="Appearance">
          <TweakRadio label="Theme" value={tweaks.theme} onChange={(v) => setTweak("theme", v)}
            options={[{ label: "Light", value: "light" }, { label: "Dark", value: "dark" }]} />
          <TweakRadio label="Density" value={tweaks.density} onChange={(v) => setTweak("density", v)}
            options={[{ label: "Compact", value: "compact" }, { label: "Comfortable", value: "comfortable" }]} />
        </TweakSection>
        <TweakSection title="Role">
          <TweakRadio label="Active role" value={tweaks.role} onChange={(v) => setTweak("role", v)}
            options={[{ label: "Case Owner", value: "officer" }, { label: "Approver", value: "approver" }]} />
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
