import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Server,
  CheckCircle,
  AlertTriangle,
  Activity,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import StatCard from "../components/StatCard";
import { getAnalytics, getResponseTimeHistory } from "../api/analyticsApi";
import { getLatestMonitoring } from "../api/monitoringApi";

const Dashboard = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [latestServices, setLatestServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [statsData, historyData, monitoringData] = await Promise.all([
          getAnalytics(),
          getResponseTimeHistory(),
          getLatestMonitoring(),
        ]);

        setAnalytics(statsData);

        const formattedChart = (Array.isArray(historyData) ? historyData : []).map((item) => ({
          time: item._id.slice(11),
          responseTime: Math.round(item.averageResponseTime),
        }));
        setChartData(formattedChart);

        setLatestServices(Array.isArray(monitoringData) ? monitoringData.slice(0, 5) : []);
      } catch (err) {
        console.error("Failed to load dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const totalServices = analytics?.services?.total ?? 0;
  const servicesUp = analytics?.services?.up ?? 0;
  const servicesDown = analytics?.services?.down ?? 0;
  const openIncidents = (analytics?.incidents?.open ?? 0) + (analytics?.incidents?.investigating ?? 0);
  const uptime = analytics?.monitoring?.uptime ?? 0;

  return (
    <div className="dashboard">
      <div className="welcome">
        <div>
          <h1>Welcome back, Admin 👋</h1>
          <p>Here is what's happening with your infrastructure today.</p>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={() => navigate("/services")}
        >
          + Add Service
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Services"
          value={totalServices}
          change={`${analytics?.services?.active ?? 0} active`}
          icon={Server}
          color="blue"
        />

        <StatCard
          title="Operational"
          value={servicesUp}
          change={`${uptime}% uptime`}
          icon={CheckCircle}
          color="green"
        />

        <StatCard
          title="Active Incidents"
          value={openIncidents}
          change={`${analytics?.incidents?.resolved ?? 0} resolved`}
          icon={AlertTriangle}
          color="red"
        />

        <StatCard
          title="Avg Response"
          value={`${analytics?.monitoring?.averageResponseTime ?? 0} ms`}
          change="Live latency"
          icon={Activity}
          color="purple"
        />
      </div>

      <div className="content-grid">
        <div className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Response Time Trend</h3>
              <p>Average latency (ms) over the last 24 hours</p>
            </div>
            <span className="period">Last 24h</span>
          </div>

          {chartData.length === 0 ? (
            <div className="empty-state">
              No response time history yet. Run monitoring to populate chart data.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="uptimeColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#263247" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" unit="ms" />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="responseTime"
                  stroke="#818cf8"
                  fill="url(#uptimeColor)"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="panel incident-panel">
          <h3>System Health</h3>

          <div className="health-status">
            <div
              className="health-indicator"
              style={{
                background: servicesDown > 0 ? "#ef4444" : "#22c55e",
                boxShadow: servicesDown > 0 ? "0 0 15px #ef4444" : "0 0 15px #22c55e",
              }}
            ></div>
            <div>
              <h2>{servicesDown > 0 ? "Degraded" : "All Systems"}</h2>
              <p>{servicesDown > 0 ? `${servicesDown} service(s) down` : "Fully operational"}</p>
            </div>
          </div>

          <div className="health-item">
            <span>Operational (Up)</span>
            <strong>{servicesUp}</strong>
          </div>

          <div className="health-item">
            <span>Down</span>
            <strong>{servicesDown}</strong>
          </div>

          <div className="health-item">
            <span>Inactive Services</span>
            <strong>{analytics?.services?.inactive ?? 0}</strong>
          </div>
        </div>
      </div>

      <div className="panel services-panel">
        <div className="panel-heading">
          <div>
            <h3>Monitored Services</h3>
            <p>Latest health check status of your infrastructure</p>
          </div>

          <button
            type="button"
            className="view-btn"
            onClick={() => navigate("/monitoring")}
          >
            View All
          </button>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Service Name</th>
                <th>Endpoint</th>
                <th>Status</th>
                <th>Environment</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4">Loading dashboard...</td>
                </tr>
              ) : latestServices.length === 0 ? (
                <tr>
                  <td colSpan="4">No monitored services found.</td>
                </tr>
              ) : (
                latestServices.map((service) => (
                  <tr key={service.serviceId}>
                    <td>{service.serviceName}</td>
                    <td>{service.serviceUrl}</td>
                    <td>
                      <span
                        className={`status ${
                          service.status === "Up" ? "operational" : "monitor-down"
                        }`}
                      >
                        {service.status}
                      </span>
                    </td>
                    <td>{service.environment}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
