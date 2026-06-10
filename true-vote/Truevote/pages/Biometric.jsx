import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Biometric() {
  const [scanning, setScanning] = useState(false);
  const [verified, setVerified] = useState(false);
  const navigate = useNavigate();

  const handleStartScan = () => {
    setScanning(true);

    // Simulate biometric scanning (3 seconds)
    setTimeout(() => {
      setScanning(false);
      setVerified(true);
    }, 3000);
  };

  const handleContinue = () => {
    navigate('/location');
  };

  const progress = 38; // 3 of 8 steps

  return (
    <div className="page">
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
      </div>

      <h1>Step 3: Biometric Verification</h1>

      <div style={{ textAlign: 'center', margin: '30px 0' }}>
        {!verified ? (
          <>
            <div style={{
              width: '150px',
              height: '150px',
              margin: '0 auto 20px',
              border: '3px solid #007A5E',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '60px',
              backgroundColor: scanning ? '#e8f5e9' : '#f5f5f5',
              animation: scanning ? 'pulse 1.5s infinite' : 'none'
            }}>
              {scanning ? '🔄' : '👆'}
            </div>

            {scanning && (
              <p style={{ color: '#007A5E', fontWeight: 'bold', marginBottom: '20px' }}>
                Scanning fingerprint...
              </p>
            )}

            <button
              className="btn-primary"
              onClick={handleStartScan}
              disabled={scanning}
            >
              {scanning ? 'Scanning...' : 'Start Scan'}
            </button>

            <div style={{
              marginTop: '20px',
              padding: '15px',
              backgroundColor: '#fff3e0',
              borderRadius: '8px',
              fontSize: '12px',
              textAlign: 'center'
            }}>
              Place your finger on the scanner
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize: '80px', marginBottom: '20px' }}>✅</div>
            <p style={{ color: '#28a745', fontWeight: 'bold', marginBottom: '20px' }}>
              Biometric verification successful!
            </p>
            <button className="btn-primary" onClick={handleContinue}>
              Continue to Location
            </button>
          </>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(0, 122, 94, 0.7);
          }
          50% {
            box-shadow: 0 0 0 15px rgba(0, 122, 94, 0);
          }
        }
      `}</style>
    </div>
  );
}

export default Biometric;
