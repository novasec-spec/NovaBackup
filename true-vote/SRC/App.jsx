import { useState } from "react";
import RegisterPasskey from "./pages/RegisterPasskey";
// import LoginPasskey from "./pages/LoginPasskey"; // add later

export default function App() {
  const [page, setPage] = useState("home");

  return (
    <div style={styles.container}>
      {/* NAVBAR */}
      <div style={styles.nav}>
        <h2 style={styles.logo}>🛡️ NovaSec Auth</h2>

        <div style={styles.navButtons}>
          <button onClick={() => setPage("home")} style={styles.btn}>
            Home
          </button>

          <button onClick={() => setPage("register")} style={styles.btn}>
            Register Passkey
          </button>

          <button onClick={() => setPage("login")} style={styles.btn}>
            Login
          </button>
        </div>
      </div>

      {/* CONTENT */}
      <div style={styles.content}>
        {page === "home" && (
          <div style={styles.card}>
            <h1>🔐 Secure Authentication System</h1>
            <p>
              NovaSec is a multi-layer authentication platform supporting:
            </p>

            <ul>
              <li>Email + OTP Verification</li>
              <li>Google OAuth</li>
              <li>GitHub OAuth</li>
              <li>Passkeys (WebAuthn)</li>
              <li>Face ID / Biometrics (future)</li>
            </ul>

            <p style={{ marginTop: 20, color: "#38bdf8" }}>
              Choose a method from the menu above.
            </p>
          </div>
        )}

        {page === "register" && <RegisterPasskey />}

        {page === "login" && (
          <div style={styles.card}>
            <h2>🔑 Login (Coming next)</h2>
            <p>We will build secure passkey login flow here.</p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#020617",
    color: "white",
    fontFamily: "Arial",
  },

  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 25px",
    backgroundColor: "#0f172a",
    borderBottom: "1px solid #1e293b",
  },

  logo: {
    color: "#22c55e",
  },

  navButtons: {
    display: "flex",
    gap: 10,
  },

  btn: {
    background: "#1e293b",
    color: "white",
    border: "none",
    padding: "10px 15px",
    borderRadius: 8,
    cursor: "pointer",
  },

  content: {
    padding: 30,
    display: "flex",
    justifyContent: "center",
  },

  card: {
    background: "#0f172a",
    padding: 30,
    borderRadius: 15,
    width: "100%",
    maxWidth: 600,
    border: "1px solid #1e293b",
  },
};
