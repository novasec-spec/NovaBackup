import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { auth } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import FaceAuth from "./FaceAuth";
import toast from "react-hot-toast";

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const [loginHistory, setLoginHistory] = useState([]);
  const [showFaceRegister, setShowFaceRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadLoginHistory();
  }, []);

  const loadLoginHistory = async () => {
    try {
      const response = await auth.getLoginHistory();
      if (response.data.success) {
        setLoginHistory(response.data.logs);
      }
    } catch (error) {
      console.error("Failed to load login history:", error);
    }
  };

  const handleFaceRegister = async (descriptor) => {
    setLoading(true);
    try {
      const response = await auth.registerFace(descriptor);
      if (response.data.success) {
        toast.success("Face ID registered successfully!");
        updateUser({ faceRegistered: true });
        setShowFaceRegister(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Face registration failed");
    } finally {
      setLoading(false);
    }
  };

  const getRiskBadge = (score) => {
    if (score < 30) return { color: "#22c55e", label: "Low Risk" };
    if (score < 70) return { color: "#f59e0b", label: "Medium Risk" };
    return { color: "#ef4444", label: "High Risk" };
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="container"
    >
      <div className="card" style={{ maxWidth: "600px" }}>
        <h1>Profile</h1>
        
        <div className="profile-info">
          <div className="info-item">
            <label>Email</label>
            <p>{user?.email}</p>
          </div>
          
          <div className="info-item">
            <label>Account Provider</label>
            <p className="provider-badge">{user?.provider || "Email"}</p>
          </div>
          
          <div className="info-item">
            <label>Trust Score</label>
            <div className="trust-score">
              <div className="score-bar">
                <div className="score-fill" style={{ width: `${user?.trustScore || 100}%` }} />
              </div>
              <span>{user?.trustScore || 100}%</span>
            </div>
          </div>
          
          <div className="info-item">
            <label>Face ID Status</label>
            <p>
              {user?.faceRegistered ? "✅ Registered" : "❌ Not Registered"}
              {!user?.faceRegistered && (
                <button
                  className="btn-outline"
                  onClick={() => setShowFaceRegister(true)}
                  style={{ marginLeft: "10px", padding: "4px 12px", width: "auto" }}
                >
                  Register Face
                </button>
              )}
            </p>
          </div>
        </div>

        {showFaceRegister && (
          <div className="face-register-section">
            <h3>Register Face ID</h3>
            <FaceAuth mode="register" onRegister={handleFaceRegister} />
            <button
              className="btn-outline"
              onClick={() => setShowFaceRegister(false)}
              style={{ marginTop: "10px" }}
            >
              Cancel
            </button>
          </div>
        )}

        <div className="login-history">
          <h3>Recent Login Activity</h3>
          {loginHistory.length === 0 ? (
            <p className="no-data">No login history available</p>
          ) : (
            <div className="history-list">
              {loginHistory.map((log, index) => {
                const risk = getRiskBadge(log.riskScore);
                return (
                  <div key={index} className="history-item">
                    <div className="history-header">
                      <span className="history-device">{log.device || "Unknown Device"}</span>
                      <span className="history-risk" style={{ background: risk.color }}>
                        {risk.label}
                      </span>
                    </div>
                    <div className="history-details">
                      <span>📍 {log.city || "Unknown"}, {log.country || "Unknown"}</span>
                      <span>🌐 {log.browser || "Unknown"}</span>
                      <span>📅 {new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <button className="btn-secondary" onClick={logout} style={{ marginTop: "20px" }}>
          Logout
        </button>
      </div>

      <style jsx>{`
        .profile-info {
          margin: 20px 0;
        }
        
        .info-item {
          margin-bottom: 20px;
        }
        
        .info-item label {
          font-size: 12px;
          color: #94a3b8;
          display: block;
          margin-bottom: 5px;
        }
        
        .info-item p {
          font-size: 16px;
          font-weight: 500;
        }
        
        .provider-badge {
          display: inline-block;
          padding: 4px 12px;
          background: #3b82f6;
          border-radius: 20px;
          font-size: 12px;
        }
        
        .trust-score {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .score-bar {
          flex: 1;
          height: 8px;
          background: #334155;
          border-radius: 4px;
          overflow: hidden;
        }
        
        .score-fill {
          height: 100%;
          background: linear-gradient(90deg, #22c55e, #38bdf8);
          border-radius: 4px;
          transition: width 0.3s;
        }
        
        .login-history {
          margin-top: 30px;
          border-top: 1px solid #334155;
          padding-top: 20px;
        }
        
        .login-history h3 {
          font-size: 18px;
          margin-bottom: 15px;
        }
        
        .history-list {
          max-height: 300px;
          overflow-y: auto;
        }
        
        .history-item {
          background: #1e293b;
          border-radius: 12px;
          padding: 12px;
          margin-bottom: 10px;
        }
        
        .history-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        
        .history-device {
          font-weight: 600;
          font-size: 14px;
        }
        
        .history-risk {
          padding: 2px 8px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 600;
        }
        
        .history-details {
          display: flex;
          gap: 15px;
          font-size: 11px;
          color: #94a3b8;
        }
        
        .face-register-section {
          margin: 20px 0;
          padding: 20px;
          background: #1e293b;
          border-radius: 16px;
        }
        
        .face-register-section h3 {
          margin-bottom: 15px;
          font-size: 16px;
        }
        
        .no-data {
          color: #64748b;
          text-align: center;
          padding: 20px;
        }
      `}</style>
    </motion.div>
  );
}
