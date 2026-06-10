import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { security } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";

export default function SecurityDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === "admin") {
      loadDashboard();
    }
  }, [user]);

  const loadDashboard = async () => {
    try {
      const response = await security.getDashboard();
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (error) {
      toast.error("Failed to load security dashboard");
    } finally {
      setLoading(false);
    }
  };

  const revokeSession = async (sessionToken) => {
    try {
      await security.revokeSession(sessionToken);
      toast.success("Session revoked");
      loadDashboard();
    } catch (error) {
      toast.error("Failed to revoke session");
    }
  };

  if (user?.role !== "admin") {
    return (
      <div className="container">
        <div className="card">
          <h1>Access Denied</h1>
          <p>You don't have permission to view this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <p>Loading security dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="dashboard-container"
    >
      <div className="dashboard-header">
        <h1>Security Dashboard</h1>
        <p>Real-time security monitoring and threat detection</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{data?.stats?.totalUsers || 0}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{data?.stats?.logins24h || 0}</div>
          <div className="stat-label">Logins (24h)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value warning">{data?.stats?.failed24h || 0}</div>
          <div className="stat-label">Failed Attempts (24h)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{Math.round(data?.stats?.avgRisk || 0)}%</div>
          <div className="stat-label">Avg Risk Score</div>
        </div>
      </div>

      <div className="dashboard-section">
        <h2>⚠️ High Risk Logins</h2>
        <div className="table-container">
          <table>
            <thead>
              <tr><th>Email</th><th>IP</th><th>Country</th><th>Device</th><th>Risk Score</th><th>Time</th></tr>
            </thead>
            <tbody>
              {data?.highRiskLogins?.map((login, i) => (
                <tr key={i}>
                  <td>{login.email}</td><td>{login.ip}</td><td>{login.country || "Unknown"}</td>
                  <td>{login.device || "Unknown"}</td>
                  <td className="risk-high">{login.riskScore}%</td>
                  <td>{new Date(login.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard-section">
        <h2>🔐 Active Sessions</h2>
        <div className="table-container">
          <table>
            <thead><tr><th>User</th><th>IP</th><th>Device</th><th>Created</th><th>Action</th></tr></thead>
            <tbody>
              {data?.activeSessions?.map((session, i) => (
                <tr key={i}>
                  <td>{session.email}</td><td>{session.ip}</td><td>{session.device || "Unknown"}</td>
                  <td>{new Date(session.createdAt).toLocaleString()}</td>
                  <td><button onClick={() => revokeSession(session.token)} className="revoke-btn">Revoke</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard-section">
        <h2>📋 Security Events</h2>
        <div className="events-list">
          {data?.securityEvents?.map((event, i) => (
            <div key={i} className={`event-item severity-${event.severity?.toLowerCase()}`}>
              <div className="event-header">
                <span className="event-type">{event.type}</span>
                <span className="event-severity">{event.severity}</span>
              </div>
              <div className="event-details">
                <span>👤 {event.email || "N/A"}</span>
                <span>🌐 {event.ip}</span>
                <span>📅 {new Date(event.timestamp).toLocaleString()}</span>
              </div>
              <div className="event-description">{event.details}</div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .dashboard-container {
          padding: 40px;
          max-width: 1400px;
          margin: 0 auto;
        }
        
        .dashboard-header {
          margin-bottom: 30px;
        }
        
        .dashboard-header h1 {
          font-size: 32px;
          margin-bottom: 8px;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }
        
        .stat-card {
          background: #1e293b;
          border-radius: 16px;
          padding: 20px;
          text-align: center;
        }
        
        .stat-value {
          font-size: 36px;
          font-weight: 700;
          color: #22c55e;
        }
        
        .stat-value.warning {
          color: #ef4444;
        }
        
        .stat-label {
          font-size: 14px;
          color: #94a3b8;
          margin-top: 8px;
        }
        
        .dashboard-section {
          background: #1e293b;
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 30px;
        }
        
        .dashboard-section h2 {
          font-size: 20px;
          margin-bottom: 20px;
        }
        
        .table-container {
          overflow-x: auto;
        }
        
        table {
          width: 100%;
          border-collapse: collapse;
        }
        
        th, td {
          padding: 12px;
          text-align: left;
          border-bottom: 1px solid #334155;
        }
        
        th {
          color: #94a3b8;
          font-weight: 500;
          font-size: 12px;
        }
        
        td {
          font-size: 14px;
        }
        
        .risk-high {
          color: #ef4444;
          font-weight: 600;
        }
        
        .revoke-btn {
          padding: 4px 12px;
          background: #ef4444;
          border: none;
          border-radius: 6px;
          color: white;
          cursor: pointer;
          font-size: 12px;
        }
        
        .revoke-btn:hover {
          background: #dc2626;
        }
        
        .events-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .event-item {
          background: #0f172a;
          border-radius: 12px;
          padding: 12px;
          border-left: 4px solid;
        }
        
        .event-item.severity-critical {
          border-left-color: #ef4444;
        }
        
        .event-item.severity-high {
          border-left-color: #f59e0b;
        }
        
        .event-item.severity-medium {
          border-left-color: #eab308;
        }
        
        .event-item.severity-low {
          border-left-color: #22c55e;
        }
        
        .event-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
        }
        
        .event-type {
          font-weight: 600;
          font-size: 14px;
        }
        
        .event-severity {
          font-size: 11px;
          padding: 2px 8px;
          border-radius: 20px;
          background: #334155;
        }
        
        .event-details {
          display: flex;
          gap: 15px;
          font-size: 11px;
          color: #94a3b8;
          margin-bottom: 8px;
        }
        
        .event-description {
          font-size: 12px;
          color: #cbd5e1;
        }
      `}</style>
    </motion.div>
  );
}
