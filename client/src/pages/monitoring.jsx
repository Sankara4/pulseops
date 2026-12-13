import { useState, useEffect, useCallback } from "react";

import {
    Activity,
    Server,
    CheckCircle,
    XCircle,
    Clock,
    RefreshCw,
    Play
} from "lucide-react";

import {
    getLatestMonitoring,
    getMonitoringHistory,
    runMonitoring
} from "../api/monitoringApi";

const Monitoring = () => {

    const [latest, setLatest] = useState([]);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [running, setRunning] = useState(false);
    const [error, setError] = useState("");

    // FETCH DATA
    const fetchMonitoringData = useCallback(async () => {

        try {

            const [latestData, historyData] = await Promise.all([
                getLatestMonitoring(),
                getMonitoringHistory()
            ]);

            setLatest(Array.isArray(latestData) ? latestData : []);
            setHistory(Array.isArray(historyData) ? historyData : []);

            setError("");

        } catch (err) {

            console.error(err);

            setError(
                err.response?.data?.message ||
                "Unable to load monitoring data."
            );

        } finally {

            setLoading(false);

        }

    }, []);

    // AUTOMATIC REFRESH
    useEffect(() => {

        const timer = setTimeout(fetchMonitoringData, 0);

        const interval = setInterval(fetchMonitoringData, 15000);

        return () => {
            clearTimeout(timer);
            clearInterval(interval);
        };

    }, [fetchMonitoringData]);

    // RUN MONITORING
    const handleRunMonitoring = async () => {

        try {

            setRunning(true);
            setError("");

            await runMonitoring();

            await fetchMonitoringData();

        } catch (err) {

            console.error(err);

            setError(
                err.response?.data?.message ||
                "Failed to run monitoring."
            );

        } finally {

            setRunning(false);

        }

    };

    // STATISTICS
    const totalServices = latest.length;

    const upServices = latest.filter(
        item => item.status === "Up"
    ).length;

    const downServices = latest.filter(
        item => item.status === "Down"
    ).length;

    const averageResponseTime = totalServices
        ? Math.round(
            latest.reduce(
                (sum, item) => sum + (Number(item.responseTime) || 0),
                0
            ) / totalServices
        )
        : 0;

    if (loading) {
        return (
            <div className="page-content">
                <p>Loading monitoring dashboard...</p>
            </div>
        );
    }

    return (

        <div className="page-content monitoring-page">

            {/* HEADER */}

            <div className="welcome">

                <div>
                    <h1>Service Monitoring</h1>

                    <p>
                        Monitor your application services in real time.
                    </p>
                </div>

                <div className="monitoring-actions">

                    <button
                        className="monitor-btn refresh-btn"
                        onClick={fetchMonitoringData}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <button
                        className="monitor-btn run-btn"
                        onClick={handleRunMonitoring}
                        disabled={running}
                    >
                        <Play size={17} />
                        {running ? "Checking..." : "Run Monitoring"}
                    </button>

                </div>

            </div>

            {/* ERROR */}

            {error && (
                <div className="monitor-error">
                    {error}
                </div>
            )}

            {/* STATISTICS */}

            <div className="stats-grid">

                <div className="stat-card">
                    <div className="stat-top">
                        <div>
                            <p>Total Services</p>
                            <h2>{totalServices}</h2>
                        </div>
                        <Server className="monitor-icon blue" size={30} />
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-top">
                        <div>
                            <p>Services Up</p>
                            <h2 className="monitor-green">{upServices}</h2>
                        </div>
                        <CheckCircle className="monitor-green" size={30} />
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-top">
                        <div>
                            <p>Services Down</p>
                            <h2 className="monitor-red">{downServices}</h2>
                        </div>
                        <XCircle className="monitor-red" size={30} />
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-top">
                        <div>
                            <p>Average Response</p>
                            <h2>{averageResponseTime} ms</h2>
                        </div>
                        <Clock className="monitor-purple" size={30} />
                    </div>
                </div>

            </div>

            {/* LATEST STATUS */}

            <div className="panel monitoring-panel">

                <div className="panel-heading">
                    <h3>Latest Service Status</h3>
                </div>

                {latest.length === 0 ? (

                    <div className="empty-state">
                        No monitoring records available.
                        Click Run Monitoring to check your services.
                    </div>

                ) : (

                    <div className="table-wrapper">

                        <table>

                            <thead>
                                <tr>
                                    <th>Service Name</th>
                                    <th>Environment</th>
                                    <th>Status</th>
                                    <th>Response Time</th>
                                    <th>Last Checked</th>
                                </tr>
                            </thead>

                            <tbody>

                                {latest.map((service, index) => (

                                    <tr key={service._id || service.serviceId || index}>

                                        <td>{service.serviceName || "Unknown"}</td>

                                        <td>{service.environment || "-"}</td>

                                        <td>
                                            <span className={`status ${
                                                service.status === "Up"
                                                    ? "operational"
                                                    : "monitor-down"
                                            }`}>
                                                {service.status || "Unknown"}
                                            </span>
                                        </td>

                                        <td>
                                            {service.responseTime ?? "-"} ms
                                        </td>

                                        <td>
                                            {service.checkedAt
                                                ? new Date(service.checkedAt).toLocaleString()
                                                : "-"
                                            }
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {/* MONITORING HISTORY */}

            <div className="panel monitoring-panel">

                <div className="panel-heading">
                    <h3>
                        <Activity size={19} />
                        Monitoring History
                    </h3>
                </div>

                {history.length === 0 ? (

                    <div className="empty-state">
                        No monitoring history available.
                    </div>

                ) : (

                    <div className="table-wrapper">

                        <table>

                            <thead>
                                <tr>
                                    <th>Service</th>
                                    <th>Status</th>
                                    <th>Response Time</th>
                                    <th>HTTP Code</th>
                                    <th>Error</th>
                                    <th>Checked At</th>
                                </tr>
                            </thead>

                            <tbody>

                                {history.map((record, index) => (

                                    <tr key={record._id || index}>

                                        <td>
                                            {record.serviceId?.serviceName ||
                                                record.serviceName ||
                                                "Unknown Service"}
                                        </td>

                                        <td>
                                            <span className={`status ${
                                                record.status === "Up"
                                                    ? "operational"
                                                    : "monitor-down"
                                            }`}>
                                                {record.status || "Unknown"}
                                            </span>
                                        </td>

                                        <td>
                                            {record.responseTime ?? "-"} ms
                                        </td>

                                        <td>
                                            {record.statusCode ?? "-"}
                                        </td>

                                        <td className="monitor-error-text">
                                            {record.errorMessage || "-"}
                                        </td>

                                        <td>
                                            {record.checkedAt
                                                ? new Date(record.checkedAt).toLocaleString()
                                                : "-"
                                            }
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>

    );

};

export default Monitoring;