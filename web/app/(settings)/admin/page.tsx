export default function AdminPage() {
  return (
    <div>
      <div className="page-h">
        <div>
          <h1 className="page-h-title">Administration</h1>
          <p className="page-h-sub">System configuration</p>
        </div>
      </div>
      <div className="tabs">
        <button className="tab is-on">Users & Roles</button>
        <button className="tab">Reference Data</button>
        <button className="tab">Workflow</button>
        <button className="tab">System Audit</button>
      </div>
      <div className="spacer-24" />
      <p className="muted">Administration will be implemented in Phase 3.</p>
    </div>
  );
}
