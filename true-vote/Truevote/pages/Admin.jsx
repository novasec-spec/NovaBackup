import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [error, setError] = useState('');
  const [adminData, setAdminData] = useState({
    totalVotes: 1,
    positions: {
      president: { votes: 1, candidates: ['John Kamau'] },
      governor: { votes: 1, candidates: ['David Mwangi'] },
      senator: { votes: 1, candidates: ['Moses Kemboi'] },
      womenRep: { votes: 1, candidates: ['Mercy Kipchoge'] },
      mp: { votes: 1, candidates: ['Charles Kiprotich'] },
      mca: { votes: 1, candidates: ['Samuel Kiprop'] }
    }
  });
  const navigate = useNavigate();

  const handleAdminLogin = (e) => {
    e.preventDefault();

    // Simple admin password (demo only - NOT secure for production)
    if (adminPassword === 'admin123') {
      setLoggedIn(true);
      setError('');
    } else {
      setError('Invalid admin password');
    }
  };

  const handleLogout = () => {
    setLoggedIn(false);
    setAdminPassword('');
  };

  if (!loggedIn) {
    return (
      <div className="page">
        <h1>Admin Portal</h1>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleAdminLogin}>
          <div className="form-group">
            <label htmlFor="password">Admin Password</label>
            <input
              type="password"
              id="password"
              placeholder="Enter admin password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary">
            Login
          </button>
        </form>

        <div style={{
          marginTop: '30px',
          padding: '15px',
          backgroundColor: '#fff3e0',
          borderRadius: '8px',
          fontSize: '12px',
          textAlign: 'center'
        }}>
          <strong>Demo Password:</strong> admin123
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ margin: 0 }}>Admin Dashboard</h1>
        <button
          onClick={handleLogout}
          style={{
            backgroundColor: '#BA0C2F',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </div>

      <div style={{
        backgroundColor: '#e8f5e9',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '20px',
        textAlign: 'center'
      }}>
        <h2 style={{ margin: 0, color: '#007A5E' }}>Total Votes: {adminData.totalVotes}</h2>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '15px', color: '#007A5E' }}>Results by Position:</h3>

        {Object.entries(adminData.positions).map(([position, data]) => (
          <div
            key={position}
            className="card"
            style={{ marginBottom: '15px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h4 style={{ margin: 0, textTransform: 'capitalize' }}>
                {position.replace(/([A-Z])/g, ' $1').trim()}
              </h4>
              <span style={{
                backgroundColor: '#007A5E',
                color: 'white',
                padding: '4px 12px',
                borderRadius: '4px',
                fontWeight: 'bold'
              }}>
                {data.votes} vote{data.votes !== 1 ? 's' : ''}
              </span>
            </div>

            <div style={{ paddingLeft: '10px', borderLeft: '3px solid #007A5E' }}>
              {data.candidates.map((candidate, idx) => (
                <p key={idx} style={{ margin: '5px 0', fontSize: '14px' }}>
                  ✓ {candidate}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{
        backgroundColor: '#f0f0f0',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '20px'
      }}>
        <h3 style={{ marginBottom: '10px' }}>System Stats:</h3>
        <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
          <li style={{ padding: '5px 0' }}>📊 Total Positions: 6</li>
          <li style={{ padding: '5px 0' }}>🗳️ Total Candidates: 13</li>
          <li style={{ padding: '5px 0' }}>✅ Submitted Votes: {adminData.totalVotes}</li>
          <li style={{ padding: '5px 0' }}>📍 Active Counties: 5</li>
        </ul>
      </div>

      <button
        className="btn-primary"
        onClick={() => navigate('/')}
      >
        Return to Home
      </button>
    </div>
  );
}

export default Admin;
