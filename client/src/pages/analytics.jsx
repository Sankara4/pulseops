import { useState, useEffect } from "react";
import { Activity, BarChart3 } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  getAnalytics,
  getResponseTimeHistory,
  getIncidentAnalytics,
} from "../api/analyticsApi";

const Analytics = () => {
  const [summary, setSummary] = useState(null);
  const [responseHistory, setResponseHistory] = useState([]);
  const [incidentStats, setIncidentStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [analyticsRes, responseRes, incidentRes] = await Promise.all([
          getAnalytics(),
          getResponseTimeHistory(),
          getIncidentAnalytics(),
        ]);

        setSummary(analyticsRes);
        setResponseHistory(
          (Array.isArray(responseRes) ? responseRes : []).map((d) => ({
            hour: d._id.slice(11),
            avgMs: Math.round(d.averageResponseTime),
          }))
        );
        setIncidentStats(
          (Array.isArray(incidentRes) ? incidentRes : []).map((d) => ({
            severity: d._id || "Unknown",
            count: d.count,
          }))
        );
      } catch (err) {
        console.error("Analytics error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="page-content">
        <p>Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="page-content analytics-page">
      <div className="welcome">
        <div>
          <h1>Analytics</h1>
          <p>View application performance and service analytics.</p>
        </div>
      </div>

      <div className="services-summary">
        <div className="panel">
          <p>Overall Uptime</p>
          <h2>{summary?.monitoring?.uptime ?? 0}%</h2>
        </div>
        <div className="panel">
          <p>Average Response Time</p>
          <h2>{summary?.monitoring?.averageResponseTime ?? 0} ms</h2>
        </div>
        <div className="panel">
          <p>Total Incidents Logged</p>
          <h2>{summary?.incidents?.total ?? 0}</h2>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="panel analytics-card">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px" }}>
            <Activity size={24} className="analytics-green" />
            <h3 style={{ margin: 0 }}>Hourly Response Time (24h)</h3>
          </div>

          {responseHistory.length === 0 ? (
            <p>No response time data available yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={responseHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263247" />
                <XAxis dataKey="hour" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" unit="ms" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="avgMs"
                  stroke="#34d399"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="panel analytics-card">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px" }}>
            <BarChart3 size={24} className="analytics-blue" />
            <h3 style={{ margin: 0 }}>Incidents by Severity</h3>
          </div>

          {incidentStats.length === 0 ? (
            <p>No incident data available yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={incidentStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263247" />
                <XAxis dataKey="severity" stroke="#94a3b8" />
                <YAxis allowDecimals={false} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
