import { useState, useEffect } from "react";
import { Save } from "lucide-react";
import { getSettings, updateSettings } from "../api/settingsApi";

const Settings = () => {
  const [formData, setFormData] = useState({
    applicationName: "PulseOps",
    monitoringInterval: 60,
    requestTimeout: 10000,
    emailNotifications: false,
    maintenanceMode: false,
    defaultEnvironment: "Production",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await getSettings();
        if (data) {
          setFormData({
            applicationName: data.applicationName || "PulseOps",
            monitoringInterval: data.monitoringInterval || 60,
            requestTimeout: data.requestTimeout || 10000,
            emailNotifications: Boolean(data.emailNotifications),
            maintenanceMode: Boolean(data.maintenanceMode),
            defaultEnvironment: data.defaultEnvironment || "Production",
          });
        }
      } catch (err) {
        console.error("Failed to load settings:", err);
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateSettings({
        ...formData,
        monitoringInterval: Number(formData.monitoringInterval),
        requestTimeout: Number(formData.requestTimeout),
      });
      alert("Settings saved successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-content">
        <p>Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="welcome">
        <div>
          <h1>Settings</h1>
          <p>Configure monitoring intervals, timeouts, and system behavior.</p>
        </div>
      </div>

      <div className="panel" style={{ maxWidth: "650px" }}>
        <form onSubmit={handleSubmit} className="settings-form">
          <label>Application Name</label>
          <input
            value={formData.applicationName}
            onChange={(e) => setFormData({ ...formData, applicationName: e.target.value })}
          />

          <label>Monitoring Interval (seconds, min 15)</label>
          <input
            type="number"
            min={15}
            value={formData.monitoringInterval}
            onChange={(e) => setFormData({ ...formData, monitoringInterval: e.target.value })}
          />

          <label>Request Timeout (milliseconds, min 1000)</label>
          <input
            type="number"
            min={1000}
            step={500}
            value={formData.requestTimeout}
            onChange={(e) => setFormData({ ...formData, requestTimeout: e.target.value })}
          />

          <label>Default Environment</label>
          <select
            value={formData.defaultEnvironment}
            onChange={(e) => setFormData({ ...formData, defaultEnvironment: e.target.value })}
          >
            <option value="Production">Production</option>
            <option value="Staging">Staging</option>
            <option value="Development">Development</option>
          </select>

          <div className="checkbox-row">
            <input
              id="emailNotif"
              type="checkbox"
              checked={formData.emailNotifications}
              onChange={(e) =>
                setFormData({ ...formData, emailNotifications: e.target.checked })
              }
            />
            <label htmlFor="emailNotif">Enable Email Notifications</label>
          </div>

          <div className="checkbox-row">
            <input
              id="maintMode"
              type="checkbox"
              checked={formData.maintenanceMode}
              onChange={(e) =>
                setFormData({ ...formData, maintenanceMode: e.target.checked })
              }
            />
            <label htmlFor="maintMode">Maintenance Mode (Pause Scheduled Checks)</label>
          </div>

          <div style={{ marginTop: "24px" }}>
            <button type="submit" className="primary-btn" disabled={saving}>
              <Save size={16} style={{ marginRight: "8px", verticalAlign: "middle" }} />
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
