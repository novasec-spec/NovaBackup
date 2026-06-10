import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Confirmation() {
  const [votes, setVotes] = useState(null);
  const [voteHash, setVoteHash] = useState('');
  const [qrCode, setQrCode] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Retrieve votes from localStorage
    const storedVotes = JSON.parse(localStorage.getItem('votes') || '{}');
    setVotes(storedVotes);

    // Generate hash (simple simulation)
    const hash = generateHash(storedVotes);
    setVoteHash(hash);

    // Generate QR code (simple ASCII representation)
    setQrCode(generateQRCode(hash));
  }, []);

  const generateHash = (data) => {
    // Simple hash simulation
    const str = JSON.stringify(data);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16).toUpperCase().padStart(16, '0');
  };

  const generateQRCode = (hash) => {
    // Simple QR code simulation
    return `█▀▀▀▀▀█ ▄▄ ${hash.slice(0, 4)} ▀▀█▀▀▀▀▀█
█ ███ █ ▀█ ▀▀ ▄ █ ███ █
█ ▀▀▀ █   ▄▀██▄█ ▀▀▀ █
▀▀▀▀▀▀▀ ▀ ▀ ▀ ▀ ▀▀▀▀▀▀▀`;
  };

  const candidateNames = {
    president: 'John Kamau',
    governor: 'David Mwangi',
    senator: 'Moses Kemboi',
    womenRep: 'Mercy Kipchoge',
    mp: 'Charles Kiprotich',
    mca: 'Samuel Kiprop'
  };

  const handleConfirm = () => {
    // Submit votes (Phase 3: Firebase)
    localStorage.setItem('submitted_vote', JSON.stringify({
      votes,
      hash: voteHash,
      timestamp: new Date().toISOString()
    }));
    navigate('/success');
  };

  const handleEdit = () => {
    navigate('/candidates');
  };

  const progress = 75; // 6 of 8 steps

  return (
    <div className="page">
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
      </div>

      <h1>Step 6: Confirm Your Vote</h1>

      <p style={{ textAlign: 'center', marginBottom: '20px', fontSize: '14px' }}>
        Please review your votes before submitting
      </p>

      {votes && (
        <>
          <div style={{
            backgroundColor: '#f5f5f5',
            padding: '20px',
            borderRadius: '8px',
            marginBottom: '20px'
          }}>
            <h3 style={{ marginBottom: '15px', color: '#007A5E' }}>Your Votes:</h3>
            <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
              <li style={{ padding: '8px 0', borderBottom: '1px solid #ddd' }}>
                <strong>🏛️ President:</strong> {candidateNames.president}
              </li>
              <li style={{ padding: '8px 0', borderBottom: '1px solid #ddd' }}>
                <strong>🏢 Governor:</strong> {candidateNames.governor}
              </li>
              <li style={{ padding: '8px 0', borderBottom: '1px solid #ddd' }}>
                <strong>📋 Senator:</strong> {candidateNames.senator}
              </li>
              <li style={{ padding: '8px 0', borderBottom: '1px solid #ddd' }}>
                <strong>👩 Women Rep:</strong> {candidateNames.womenRep}
              </li>
              <li style={{ padding: '8px 0', borderBottom: '1px solid #ddd' }}>
                <strong>🗳️ MP:</strong> {candidateNames.mp}
              </li>
              <li style={{ padding: '8px 0' }}>
                <strong>📍 MCA:</strong> {candidateNames.mca}
              </li>
            </ul>
          </div>

          <div style={{
            backgroundColor: '#e8f5e9',
            padding: '20px',
            borderRadius: '8px',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            <h3 style={{ marginBottom: '10px', color: '#007A5E' }}>Vote Hash:</h3>
            <p style={{
              fontFamily: 'monospace',
              fontSize: '14px',
              wordBreak: 'break-all',
              padding: '10px',
              backgroundColor: 'white',
              borderRadius: '4px',
              border: '1px solid #ccc'
            }}>
              {voteHash}
            </p>
          </div>

          <div style={{
            backgroundColor: '#fff3e0',
            padding: '20px',
            borderRadius: '8px',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            <h3 style={{ marginBottom: '10px' }}>QR Code:</h3>
            <pre style={{
              fontFamily: 'monospace',
              fontSize: '8px',
              lineHeight: '1',
              backgroundColor: 'white',
              padding: '10px',
              borderRadius: '4px',
              border: '1px solid #ccc',
              overflowX: 'auto'
            }}>
              {qrCode}
            </pre>
            <p style={{ fontSize: '12px', marginTop: '10px' }}>
              Save or screenshot this QR code for verification
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn-primary" onClick={handleConfirm}>
              ✅ Submit Vote
            </button>
            <button
              style={{
                ...document.querySelector('.btn-secondary')?.style || {},
                backgroundColor: '#666',
                flex: 1
              }}
              onClick={handleEdit}
            >
              ✏️ Edit
            </button>
          </div>

          <div style={{
            marginTop: '20px',
            padding: '15px',
            backgroundColor: '#f0f0f0',
            borderRadius: '8px',
            fontSize: '12px'
          }}>
            ⚠️ <strong>Important:</strong> This action cannot be undone. Your vote will be final once submitted.
          </div>
        </>
      )}
    </div>
  );
}

export default Confirmation;
