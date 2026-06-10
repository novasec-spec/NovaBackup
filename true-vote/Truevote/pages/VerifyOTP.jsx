import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function VerifyOTP() {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(60);
  const [otpSent, setOtpSent] = useState(true);
  const navigate = useNavigate();

  // Simulate OTP countdown
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer(prev => prev - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/[^0-9]/g, '').slice(0, 6);
    setOtp(value);
  };

  const handleVerify = (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      setError('OTP must be 6 digits');
      return;
    }

    // Simulate OTP verification (demo accepts any 6 digits)
    if (otp === '000000') {
      setError('Invalid OTP. Try: 123456');
      return;
    }

    setError('');
    navigate('/biometric');
  };

  const handleResend = () => {
    setOtp('');
    setTimer(60);
    setOtpSent(true);
    setError('');
  };

  const progress = 25; // 2 of 8 steps

  return (
    <div className="page">
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
      </div>

      <h1>Step 2: Verify OTP</h1>

      {error && <div className="error-message">{error}</div>}

      <p style={{ textAlign: 'center', marginBottom: '20px' }}>
        An OTP has been sent to your phone number
      </p>

      <form onSubmit={handleVerify}>
        <div className="form-group">
          <label htmlFor="otp">Enter 6-Digit OTP</label>
          <input
            type="text"
            id="otp"
            placeholder="000000"
            value={otp}
            onChange={handleOtpChange}
            maxLength="6"
            style={{ fontSize: '24px', textAlign: 'center', letterSpacing: '10px' }}
          />
        </div>

        <button type="submit" className="btn-primary" disabled={otp.length !== 6}>
          Verify OTP
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        {timer > 0 ? (
          <p style={{ color: '#666' }}>
            Resend OTP in <strong>{timer}s</strong>
          </p>
        ) : (
          <button 
            onClick={handleResend} 
            style={{
              background: 'none',
              border: 'none',
              color: '#007A5E',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontSize: '14px'
            }}
          >
            Resend OTP
          </button>
        )}
      </div>

      <div style={{
        marginTop: '30px',
        padding: '15px',
        backgroundColor: '#e8f5e9',
        borderRadius: '8px',
        fontSize: '12px',
        textAlign: 'center'
      }}>
        <strong>Demo OTP:</strong> Use any 6-digit number (e.g., 123456)
      </div>
    </div>
  );
}

export default VerifyOTP;
