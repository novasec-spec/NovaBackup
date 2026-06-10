import { useState } from "react";
import {
  startRegistration,
} from "@simplewebauthn/browser";

import axios from "axios";

export default function RegisterPasskey() {
  const [email, setEmail] = useState("");

  const register = async () => {
    try {
      // 1. get options from backend
      const { data: options } = await axios.post(
        "http://127.0.0.1:5000/passkey/register/options",
        { email }
      );

      // 2. create credential
      const credential = await startRegistration(options);

      // 3. verify on backend
      const { data } = await axios.post(
        "http://127.0.0.1:5000/passkey/register/verify",
        {
          email,
          credential,
        }
      );

      if (data.success) {
        alert("Passkey registered successfully!");

        // redirect back to app
        window.location.href =
          `novasec://oauth-success?status=registered`;
      } else {
        alert("Failed");
      }
    } catch (err) {
      console.log(err);
      alert("Passkey registration failed");
    }
  };

  return (
    <div style={styles.container}>
      <h2>🔐 Register Passkey</h2>

      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={styles.input}
      />

      <button onClick={register} style={styles.button}>
        Create Passkey
      </button>
    </div>
  );
}

const styles = {
  container: {
    height: "100vh",
    background: "#020617",
    color: "white",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },

  input: {
    padding: 12,
    marginTop: 10,
    width: 250,
    borderRadius: 10,
  },

  button: {
    marginTop: 20,
    padding: 12,
    width: 250,
    background: "#16a34a",
    color: "white",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
  },
};
