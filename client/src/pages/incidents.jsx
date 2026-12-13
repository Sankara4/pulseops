import { useState, useEffect, useCallback } from "react";
import { AlertTriangle, ShieldCheck, Plus, Trash2, X } from "lucide-react";
import {
  getIncidents,
  createIncident,
  updateIncident,
  deleteIncident,
} from "../api/incidentApi";
import { getServices } from "../api/serviceApi";

const Incidents = () => {
  const [incidents, setIncidents] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    serviceId: "",
    severity: "Medium",
    status: "Open",
  });

  // Used by event handlers to refresh data after create/update/delete
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [incidentsData, servicesData] = await Promise.all([
        getIncidents(),
        getServices(),
      ]);
      setIncidents(Array.isArray(incidentsData) ? incidentsData : []);
      setServices(Array.isArray(servicesData) ? servicesData : []);
    } catch (err) {
      console.error("Failed to fetch incidents:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch on mount (no synchronous setState before await)
  useEffect(() => {
    let ignore = false;

    const loadInitialData = async () => {
      try {
        const [incidentsData, servicesData] = await Promise.all([
          getIncidents(),
          getServices(),
        ]);
        if (!ignore) {
          setIncidents(Array.isArray(incidentsData) ? incidentsData : []);
          setServices(Array.isArray(servicesData) ? servicesData : []);
        }
      } catch (err) {
        console.error("Failed to fetch incidents:", err);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadInitialData();

    return () => {
      ignore = true;
    };
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.serviceId) {
      alert("Title and Service are required.");
      return;
    }

    try {
      setSaving(true);
      await createIncident(formData);
      setFormData({
        title: "",
        description: "",
        serviceId: "",
        severity: "Medium",
        status: "Open",
      });
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create incident.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateIncident(id, { status: newStatus });
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this incident?")) return;
    try {
      await deleteIncident(id);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete incident.");
    }
  };

  return (
    <div className="page-content incidents-page">
      <div className="welcome">
        <div>
          <h1>Incidents</h1>
          <p>Track and manage service incidents.</p>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus size={17} /> Report Incident
        </button>
      </div>

      <div className="panel incident-panel">
        <div className="panel-heading">
          <h3>
            <ShieldCheck size={22} className="incident-green" />
            Incident Management ({incidents.length})
          </h3>
        </div>

        {loading ? (
          <div className="empty-state">Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div className="incident-empty">
            <AlertTriangle size={45} className="incident-warning" />
            <h2>No Incidents Found</h2>
            <p>No incident records are currently available.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Service</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((inc) => (
                  <tr key={inc._id}>
                    <td>
                      <strong>{inc.title}</strong>
                      {inc.description && (
                        <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                          {inc.description}
                        </div>
                      )}
                    </td>
                    <td>{inc.serviceId?.serviceName || "Deleted Service"}</td>
                    <td>
                      <span className={`status severity-${inc.severity.toLowerCase()}`}>
                        {inc.severity}
                      </span>
                    </td>
                    <td>
                      <select
                        className="status-select"
                        value={inc.status}
                        onChange={(e) => handleStatusChange(inc._id, e.target.value)}
                      >
                        <option value="Open">Open</option>
                        <option value="Investigating">Investigating</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                    <td>{new Date(inc.createdAt).toLocaleString()}</td>
                    <td>
                      <button
                        type="button"
                        className="action-btn delete-action"
                        onClick={() => handleDelete(inc._id)}
                        title="Delete"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="service-modal">
            <div className="modal-header">
              <h2>Report New Incident</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="close-btn"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <label>Incident Title *</label>
              <input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Example: Payment API Timeout"
                required
              />

              <label>Affected Service *</label>
              <select
                value={formData.serviceId}
                onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
                required
              >
                <option value="">-- Select a service --</option>
                {services.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.serviceName} ({s.environment})
                  </option>
                ))}
              </select>

              <label>Severity</label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>

              <label>Description</label>
              <textarea
                rows="3"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what happened..."
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setIsModalOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-btn" disabled={saving}>
                  {saving ? "Creating..." : "Create Incident"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Incidents;
