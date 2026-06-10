import { useState } from "react";
import { motion } from "framer-motion";
import { FaGoogle, FaGithub } from "react-icons/fa";
import { auth } from "../services/api";
import toast from "react-hot-toast";

export default function LoginForm({ onLogin, onOTPRequired }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("login");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === "login") {
        const response = await auth.login(email, password);
        
        if (response.data.success) {
          if (response.data.requiresOTP) {
            onOTPRequired(email);
          }
        }
      } else {
        // Registration mode - send OTP
        const response = await auth.sendOTP(email, "register");
        if (response.data.success) {
          onOTPRequired(email);
          toast.success("OTP sent to your email");
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = "http://localhost:5000/api/auth/google";
  };

  const handleGithubLogin = () => {
    window.location.href = "http://localhost:5000/api/auth/github";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <h1>Secure Authentication</h1>
      <p className="subtitle">
        {mode === "login" ? "Welcome back!" : "Create an account"}
      </p>

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>

        {mode === "login" && (
          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>
        )}

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Processing..." : mode === "login" ? "Login" : "Sign Up"}
        </button>
      </form>

      <div className="divider">
        <span>OR</span>
      </div>

      <div className="social-buttons">
        <button className="social-btn btn-outline" onClick={handleGoogleLogin}>
          <FaGoogle /> Google
        </button>
        <button className="social-btn btn-outline" onClick={handleGithubLogin}>
          <FaGithub /> GitHub
        </button>
      </div>

      <div style={{ marginTop: "20px", textAlign: "center" }}>
        <button
          className="btn-outline"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          style={{ width: "auto", padding: "8px 16px" }}
        >
          {mode === "login" ? "Create an account" : "Already have an account?"}
        </button>
      </div>
    </motion.div>
  );
}
