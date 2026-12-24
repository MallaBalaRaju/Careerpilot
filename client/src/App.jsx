import { useEffect, useState } from "react";
import { applicationsApi } from "./api.js";
import ApplicationForm from "./components/ApplicationForm.jsx";
import ApplicationList from "./components/ApplicationList.jsx";

export default function App({ api = applicationsApi }) {
  const [applications, setApplications] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const statuses = ["saved", "applied", "interviewing", "offer", "rejected"];
  const visibleApplications = applications.filter((item) =>
    (statusFilter === "all" || item.status === statusFilter) &&
    [item.company, item.position, item.location].some((value) =>
      (value || "").toLowerCase().includes(search.trim().toLowerCase())
    )
  );

  async function loadApplications() {
    setError("");
    try {
      setApplications(await api.list());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
  }, [api]);

  async function saveApplication(values) {
    setError("");
    try {
      if (editing) {
        await api.update(editing._id, values);
      } else {
        await api.create(values);
      }
      setEditing(null);
      await loadApplications();
      return true;
    } catch (saveError) {
      setError(saveError.message);
      return false;
    }
  }

  async function deleteApplication(id) {
    setError("");
    try {
      await api.remove(id);
      await loadApplications();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">CAREERPILOT</p>
          <h1>Job applications</h1>
          <p className="subtitle">Keep your search organized, one opportunity at a time.</p>
        </div>
      </header>

      {error && <p role="alert" className="error-message">{error}</p>}

      <section className="panel">
        <h2>{editing ? "Edit application" : "Add an application"}</h2>
        <ApplicationForm
          key={editing?._id || "new"}
          initialValue={editing || undefined}
          onSubmit={saveApplication}
          onCancel={editing ? () => setEditing(null) : undefined}
        />
      </section>

      <section className="applications-section">
        <h2>Your applications <span>{applications.length}</span></h2>
        <div className="status-summary" aria-label="Application status overview">
          {statuses.map((status) => (
            <div key={status}><strong>{applications.filter((item) => item.status === status).length}</strong> {status}</div>
          ))}
        </div>
        <div className="filter-controls">
          <label>Search applications<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Company, position or location" /></label>
          <label>Filter status<select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select></label>
        </div>
        {loading ? (
          <p>Loading applications...</p>
        ) : (
          <ApplicationList
            applications={visibleApplications}
            onEdit={setEditing}
            onDelete={deleteApplication}
          />
        )}
      </section>
    </main>
  );
}
