import { useEffect, useState, useCallback } from "react";
import * as api from "../services/api";
import Pagination from "../components/Pagination";
import StatusBadge from "../components/StatusBadge";

function ApplicationsPanel() {
  const [statuses, setStatuses] = useState([]);
  const [applications, setApplications] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState({}); // { [id]: { status, staff_notes } }

  const load = useCallback(async (targetPage, status, q) => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getApplications({ page: targetPage, per_page: 8, status: status || undefined, q: q || undefined });
      setApplications(data.applications);
      setMeta(data.meta);
    } catch {
      setError("Could not load applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    api.getApplicationsMeta().then((data) => setStatuses(data.statuses));
  }, []);

  useEffect(() => {
    load(page, statusFilter, search);
  }, [page, statusFilter, load]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    load(1, statusFilter, search);
  };

  const startEdit = (application) => {
    setEditing((prev) => ({
      ...prev,
      [application.id]: { status: application.status, staff_notes: application.staff_notes || "" },
    }));
  };

  const cancelEdit = (id) => {
    setEditing((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const saveEdit = async (id) => {
    setError("");
    try {
      await api.updateApplication(id, editing[id]);
      cancelEdit(id);
      load(page, statusFilter, search);
    } catch (err) {
      setError(err.response?.data?.error || "Could not update application.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Permanently delete this application record?")) return;
    setError("");
    try {
      await api.deleteApplication(id);
      load(page, statusFilter, search);
    } catch (err) {
      setError(err.response?.data?.error || "Could not delete application.");
    }
  };

  return (
    <div className="card">
      <h3>All Applications</h3>

      <form className="filter-bar" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          placeholder="Search by applicant, email, or office…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button type="submit" className="btn btn-outline">Search</button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p>Loading…</p>}
      {!loading && applications.length === 0 && <p>No applications match this filter.</p>}

      {!loading && applications.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Type</th>
                <th>Office</th>
                <th>Date / Time</th>
                <th>Status</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => {
                const isEditing = !!editing[application.id];
                return (
                  <tr key={application.id}>
                    <td>
                      <div>{application.applicant_name}</div>
                      <div className="muted">{application.applicant_email}</div>
                    </td>
                    <td>{application.application_type}</td>
                    <td>{application.office_location}</td>
                    <td>
                      {application.preferred_date || "—"}
                      {application.preferred_time ? ` @ ${application.preferred_time}` : ""}
                    </td>
                    <td>
                      {isEditing ? (
                        <select
                          value={editing[application.id].status}
                          onChange={(e) =>
                            setEditing((prev) => ({ ...prev, [application.id]: { ...prev[application.id], status: e.target.value } }))
                          }
                        >
                          {statuses.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      ) : (
                        <StatusBadge status={application.status} />
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <textarea
                          rows={2}
                          value={editing[application.id].staff_notes}
                          onChange={(e) =>
                            setEditing((prev) => ({ ...prev, [application.id]: { ...prev[application.id], staff_notes: e.target.value } }))
                          }
                        />
                      ) : (
                        application.staff_notes || <span className="muted">—</span>
                      )}
                    </td>
                    <td className="actions-cell">
                      {isEditing ? (
                        <>
                          <button className="btn btn-primary btn-sm" onClick={() => saveEdit(application.id)}>Save</button>
                          <button className="btn btn-outline btn-sm" onClick={() => cancelEdit(application.id)}>Cancel</button>
                        </>
                      ) : (
                        <>
                          <button className="btn btn-outline btn-sm" onClick={() => startEdit(application)}>Manage</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(application.id)}>Delete</button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  );
}

function UsersPanel() {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (targetPage, q) => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getUsers({ page: targetPage, per_page: 8, q: q || undefined });
      setUsers(data.users);
      setMeta(data.meta);
    } catch {
      setError("Could not load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(page, search);
  }, [page, load]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    load(1, search);
  };

  const toggleRole = async (targetUser) => {
    const newRole = targetUser.role === "staff" ? "applicant" : "staff";
    if (!window.confirm(`Change ${targetUser.full_name}'s role to "${newRole}"?`)) return;
    try {
      await api.updateUser(targetUser.id, { role: newRole });
      load(page, search);
    } catch (err) {
      setError(err.response?.data?.error || "Could not update user.");
    }
  };

  const handleDelete = async (targetUser) => {
    if (!window.confirm(`Delete ${targetUser.full_name}'s account and all their applications?`)) return;
    try {
      await api.deleteUser(targetUser.id);
      load(page, search);
    } catch (err) {
      setError(err.response?.data?.error || "Could not delete user.");
    }
  };

  return (
    <div className="card">
      <h3>Registered Users</h3>

      <form className="filter-bar" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn btn-outline">Search</button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p>Loading…</p>}
      {!loading && users.length === 0 && <p>No users match this search.</p>}

      {!loading && users.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Applications</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.full_name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone_number || "—"}</td>
                  <td><span className={`role-badge role-${u.role}`}>{u.role}</span></td>
                  <td>{u.application_count}</td>
                  <td className="actions-cell">
                    <button className="btn btn-outline btn-sm" onClick={() => toggleRole(u)}>
                      Make {u.role === "staff" ? "Applicant" : "Staff"}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  );
}

function AdminDashboard() {
  const [tab, setTab] = useState("applications");

  return (
    <div className="page-container dashboard-container">
      <div className="dashboard-header">
        <h1>Service Center Dashboard</h1>
        <p>Manage the full applicant pipeline and registered accounts in one place.</p>
      </div>

      <div className="tab-bar">
        <button className={`tab-btn ${tab === "applications" ? "active" : ""}`} onClick={() => setTab("applications")}>
          Applications
        </button>
        <button className={`tab-btn ${tab === "users" ? "active" : ""}`} onClick={() => setTab("users")}>
          Users
        </button>
      </div>

      {tab === "applications" ? <ApplicationsPanel /> : <UsersPanel />}
    </div>
  );
}

export default AdminDashboard;
