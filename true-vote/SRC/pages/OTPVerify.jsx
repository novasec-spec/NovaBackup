import { useEffect, useRef, useState } from "react";
import { verifyOtp, resendOtp } from "../services/otpService";

export default function OTPVerify() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(120);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const inputsRef = useRef([]);

  // Replace with real email later
  const email = "johnmunga12294@gmail.com";

  // Countdown Timer
  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // Handle OTP input
  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Move forward
    if (value && index < 5) {
      inputsRef.current[index + 1].focus();
    }
  };

  // Handle backspace
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1].focus();
    }
  };

  // Verify OTP
  const handleVerify = async () => {
    const finalOtp = otp.join("");

    if (finalOtp.length !== 6) {
      return setMessage("Enter complete OTP");
    }

    try {
      setLoading(true);

      const data = await verifyOtp(email, finalOtp);

      setMessage(data.message);

      console.log("OTP VERIFIED");
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Verification failed"
      );
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResend = async () => {
    try {
      setLoading(true);

      const data = await resendOtp(email);

      setMessage(data.message);

      setTimer(120);
    } catch (err) {
      setMessage("Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>OTP Verification</h1>

        <p style={styles.subtitle}>
          Enter the 6-digit verification code
        </p>

        <div style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputsRef.current[index] = el)}
              type="text"
              maxLength="1"
              value={digit}
              onChange={(e) =>
                handleChange(e.target.value, index)
              }
              onKeyDown={(e) =>
                handleKeyDown(e, index)
              }
              style={styles.otpInput}
            />
          ))}
        </div>

        <button
          onClick={handleVerify}
          style={styles.button}
          disabled={loading}
        >
          {loading ? "Verifying..." : "Verify OTP"}
        </button>

        <p style={styles.timer}>
          {timer > 0
            ? `Resend in ${timer}s`
            : "You can resend OTP"}
        </p>

        <button
          onClick={handleResend}
          style={styles.resendBtn}
          disabled={timer > 0 || loading}
        >
          Resend OTP
        </button>

        {message && (
          <div style={styles.message}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#0f172a",
  },

  card: {
    width: "400px",
    padding: "40px",
    borderRadius: "16px",
    background: "#111827",
    color: "white",
    textAlign: "center",
    boxShadow: "0 0 25px rgba(0,0,0,0.4)",
  },

  title: {
    marginBottom: "10px",
  },

  subtitle: {
    color: "#9ca3af",
    marginBottom: "25px",
  },

  otpContainer: {
    display: "flex",
    justifyContent: "center",
    gap: "10px",
    marginBottom: "25px",
  },

  otpInput: {
    width: "50px",
    height: "55px",
    fontSize: "24px",
    textAlign: "center",
    borderRadius: "10px",
    border: "2px solid #374151",
    background: "#1f2937",
    color: "white",
    outline: "none",
  },

  button: {
    width: "100%",
    padding: "14px",
    borderRadius: "10px",
    border: "none",
    background: "#2563eb",
    color: "white",
    fontSize: "16px",
    cursor: "pointer",
    marginBottom: "20px",
  },

  resendBtn: {
    background: "transparent",
    border: "none",
    color: "#60a5fa",
    cursor: "pointer",
    marginTop: "10px",
  },

  timer: {
    color: "#9ca3af",
    fontSize: "14px",
  },

  message: {
    marginTop: "20px",
    color: "#34d399",
  },
};
