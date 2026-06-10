import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { auth } from "../services/api";
import FaceAuth from "./FaceAuth";
import toast from "react-hot-toast";

export default function OTPVerification({ email, onSuccess, onBack }) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [showFaceAuth, setShowFaceAuth] = useState(false);
  const [riskScore, setRiskScore] = useState(null);

  useEffect(() => {
    startTimer();
  }, []);

  const startTimer = () => {
    let countdown = 30;
    const interval = setInterval(() => {
      countdown--;
      setTimer(countdown);
      if (countdown <= 0) {
        clearInterval(interval);
        setCanResend(true);
      }
    }, 1000);
  };

  const handleOTPChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;
    
    const updated = [...otp];
    updated[index] = value;
    setOtp(updated);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerify = async () => {
    const otpValue = otp.join("");
    if (otpValue.length !== 6) {
      toast.error("Please enter complete OTP");
      return;
    }

    setLoading(true);
    try {
      const response = await auth.verifyOTP({ email, otp: otpValue });
      
      if (response.data.success) {
        if (response.data.requiresFaceVerification) {
          setShowFaceAuth(true);
          toast.info("Face verification required for enhanced security");
        } else {
          onSuccess(response.data.token);
        }
        if (response.data.riskScore) {
          setRiskScore(response.data.riskScore);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setLoading(true);
    try {
      await auth.sendOTP(email, "login");
      toast.success("New OTP sent");
      setTimer(30);
      setCanResend(false);
      startTimer();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleFaceVerify = async (descriptor) => {
    setLoading(true);
    try {
      const response = await auth.verifyFace(descriptor);
      if (response.data.success) {
        toast.success("Face verified! Login successful");
        onSuccess(localStorage.getItem("token"));
      }
    } catch (error) {
      toast.error("Face verification failed");
    } finally {
      setLoading(false);
    }
  };

  if (showFaceAuth) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <h1>Face Verification</h1>
        <p className="subtitle">Please look at the camera for identity verification</p>
        
        <FaceAuth mode="verify" onSuccess={handleFaceVerify} />
        
        <button className="btn-outline" onClick={() => setShowFaceAuth(false)} style={{ marginTop: "15px" }}>
          Back to OTP
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <h1>Verify Your Identity</h1>
      <p className="subtitle">Enter the 6-digit code sent to {email}</p>

      {riskScore !== null && riskScore > 50 && (
        <div className="risk-indicator">
          ⚠️ High-risk login detected. Additional verification required.
        </div>
      )}

      <div className="otp-boxes">
        {otp.map((digit, index) => (
          <input
            key={index}
            id={`otp-${index}`}
            type="text"
            maxLength="1"
            value={digit}
            onChange={(e) => handleOTPChange(e.target.value, index)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digit && index > 0) {
                const prevInput = document.getElementById(`otp-${index - 1}`);
                prevInput?.focus();
              }
            }}
          />
        ))}
      </div>

      <button className="btn-primary" onClick={handleVerify} disabled={loading}>
        {loading ? "Verifying..." : "Verify OTP"}
      </button>

      <div className="timer">
        {canResend ? (
          <button className="btn-outline" onClick={handleResend} style={{ width: "auto", padding: "8px 16px" }}>
            Resend OTP
          </button>
        ) : (
          <span>Resend available in {timer}s</span>
        )}
      </div>

      <button className="btn-outline" onClick={onBack} style={{ marginTop: "15px" }}>
        Back to Login
      </button>
    </motion.div>
  );
}
