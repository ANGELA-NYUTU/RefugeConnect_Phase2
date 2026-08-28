import { useEffect, useState, useCallback } from "react";
import * as api from "../services/api";
import ApplicationForm from "../components/ApplicationForm";
import Pagination from "../components/Pagination";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();
  const [types, setTypes] = useState([]);
  const [applications, setApplications] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState(null);

  const loadApplications = useCallback(async (targetPage) => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getApplications({ page: targetPage, per_page: 5 });
      setApplications(data.applications);
      setMeta(data.meta);
    } catch {
      setError("Could not load your applications right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    api.getApplicationsMeta().then((data) => setTypes(data.types));
  }, []);

  useEffect(() => {
    loadApplications(page);
  }, [page, loadApplications]);

  const handleCreate = async (formData) => {
    setError("");
    try {
      await api.createApplication(formData);
      setNotice("Application submitted successfully.");
      setPage(1);
      await loadApplications(1);
    } catch (err) {
      setError(err.response?.data?.error || "Could not submit application.");
      throw err;
    }
  };

  const handleUpdate = async (id, formData) => {
    setError("");
    try {
      await api.updateApplication(id, formData);
      setNotice("Application updated.");
      setEditingId(null);
      await loadApplications(page);
    } catch (err) {
      setError(err.response?.data?.error || "Could not update application.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Withdraw this application? This cannot be undone.")) return;
    setError("");
    try {
      await api.deleteApplication(id);
      setNotice("Application withdrawn.");
      await loadApplications(page);
    } catch (err) {
      setError(err.response?.data?.error || "Could not withdraw application.");
    }
  };

  return (
    <div className="page-container dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {user?.full_name?.split(" ")[0]}</h1>
        <p>Submit a new service application or track the status of ones you&apos;ve already sent in.</p>
      </div>

      {notice && <div className="alert alert-success" onClick={() => setNotice("")}>{notice}</div>}
      {error && <div className="alert alert-error" onClick={() => setError("")}>{error}</div>}

      <div className="card highlight-card">
        <h3>Submit a New Application</h3>
        <ApplicationForm types={types} onSubmit={handleCreate} />
      </div>

      <div className="card">
        <h3>Your Applications</h3>
        {loading && <p>Loading…</p>}
        {!loading && applications.length === 0 && <p>You haven&apos;t submitted any applications yet.</p>}

        {!loading && applications.length > 0 && (
          <div className="application-list">
            {applications.map((application) =>
              editingId === application.id ? (
                <div key={application.id} className="application-row editing">
                  <ApplicationForm
                    types={types}
                    initialValues={application}
                    submitLabel="Save Changes"
                    onSubmit={(data) => handleUpdate(application.id, data)}
                    onCancel={() => setEditingId(null)}
                  />
                </div>
              ) : (
                <div key={application.id} className="application-row">
                  <div className="application-row-main">
                    <strong>{application.application_type}</strong>
                    <StatusBadge status={application.status} />
                  </div>
                  <div className="application-row-details">
                    <span>📍 {application.office_location}</span>
                    {application.preferred_date && <span>📅 {application.preferred_date}</span>}
                    {application.preferred_time && <span>🕒 {application.preferred_time}</span>}
                  </div>
                  {application.staff_notes && (
                    <div className="staff-note">
                      <em>Note from service center:</em> {application.staff_notes}
                    </div>
                  )}
                  {application.status === "pending" && (
                    <div className="application-row-actions">
                      <button className="btn btn-outline btn-sm" onClick={() => setEditingId(application.id)}>
                        Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(application.id)}>
                        Withdraw
                      </button>
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        )}

        <Pagination meta={meta} onPageChange={setPage} />
      </div>
    </div>
  );
}

export default Dashboard;
