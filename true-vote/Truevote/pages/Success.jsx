import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Success() {
  const [voteData, setVoteData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const submitted = JSON.parse(localStorage.getItem('submitted_vote') || '{}');
    setVoteData(submitted);
  }, []);

  const progress = 100; // 8 of 8 steps

  return (
    <div className="page">
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '80px', marginBottom: '20px', animation: 'bounce 0.6s' }}>
          ✅
        </div>

        <h1 style={{ color: '#28a745', marginBottom: '10px' }}>
          Vote Successfully Submitted!
        </h1>

        <p style={{ fontSize: '18px', marginBottom: '30px', color: '#666' }}>
          Thank you for voting. Your vote has been securely recorded.
        </p>

        {voteData && voteData.hash && (
          <div style={{
            backgroundColor: '#e8f5e9',
            padding: '20px',
            borderRadius: '8px',
            marginBottom: '20px',
            textAlign: 'left'
          }}>
            <h3 style={{ marginBottom: '10px', textAlign: 'center' }}>Vote Reference:</h3>
            <p style={{
              fontFamily: 'monospace',
              fontSize: '12px',
              wordBreak: 'break-all',
              padding: '10px',
              backgroundColor: 'white',
              borderRadius: '4px',
              border: '1px solid #ccc',
              marginBottom: '10px'
            }}>
              {voteData.hash}
            </p>
            <p style={{ fontSize: '12px', marginBottom: '10px' }}>
              <strong>Submitted at:</strong> {new Date(voteData.timestamp).toLocaleString()}
            </p>
            <p style={{ fontSize: '12px', color: '#666' }}>
              Save this reference for your records. You can use it to verify your vote in the admin portal.
            </p>
          </div>
        )}

        <div style={{
          backgroundColor: '#e3f2fd',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <h3 style={{ marginBottom: '10px' }}>What's Next?</h3>
          <ul style={{ textAlign: 'left', lineHeight: '1.8' }}>
            <li>✅ Your vote is recorded and encrypted</li>
            <li>✅ Results will be published after voting closes</li>
            <li>✅ You can check results in the Admin Portal</li>
            <li>✅ Keep your vote reference for verification</li>
          </ul>
        </div>

        <button
          className="btn-primary"
          onClick={() => navigate('/')}
        >
          Return to Home
        </button>

        <button
          className="btn-secondary"
          onClick={() => navigate('/admin')}
        >
          View Results (Admin)
        </button>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-20px);
          }
        }
      `}</style>
    </div>
  );
}

export default Success;
