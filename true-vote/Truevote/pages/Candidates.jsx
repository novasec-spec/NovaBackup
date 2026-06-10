import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Candidates() {
  const [votes, setVotes] = useState({
    president: null,
    governor: null,
    senator: null,
    womenRep: null,
    mp: null,
    mca: null
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Mock candidates data
  const candidates = {
    president: [
      { id: 'p1', name: 'John Kamau', party: 'Democratic Party' },
      { id: 'p2', name: 'Grace Wanjiru', party: 'Kenya United' },
      { id: 'p3', name: 'Peter Kipchoge', party: 'Progressive Alliance' }
    ],
    governor: [
      { id: 'g1', name: 'David Mwangi', party: 'Democratic Party' },
      { id: 'g2', name: 'Susan Ochieng', party: 'Kenya United' }
    ],
    senator: [
      { id: 's1', name: 'Moses Kemboi', party: 'Democratic Party' },
      { id: 's2', name: 'Jane Kiplagat', party: 'Kenya United' }
    ],
    womenRep: [
      { id: 'w1', name: 'Mercy Kipchoge', party: 'Democratic Party' },
      { id: 'w2', name: 'Priscilla Otieno', party: 'Kenya United' }
    ],
    mp: [
      { id: 'm1', name: 'Charles Kiprotich', party: 'Democratic Party' },
      { id: 'm2', name: 'Joseph Karanja', party: 'Kenya United' }
    ],
    mca: [
      { id: 'c1', name: 'Samuel Kiprop', party: 'Democratic Party' },
      { id: 'c2', name: 'Lucy Wambui', party: 'Kenya United' }
    ]
  };

  const positions = [
    { key: 'president', label: '🏛️ President' },
    { key: 'governor', label: '🏢 Governor' },
    { key: 'senator', label: '📋 Senator' },
    { key: 'womenRep', label: '👩 Women Rep' },
    { key: 'mp', label: '🗳️ MP' },
    { key: 'mca', label: '📍 MCA' }
  ];

  const handleVote = (position, candidateId) => {
    setVotes(prev => ({
      ...prev,
      [position]: candidateId
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Check if all positions are voted
    const allVoted = Object.values(votes).every(v => v !== null);
    if (!allVoted) {
      setError('Please vote for all positions');
      return;
    }

    // Store votes
    localStorage.setItem('votes', JSON.stringify(votes));

    setError('');
    navigate('/confirmation');
  };

  const voteCount = Object.values(votes).filter(v => v !== null).length;
  const progress = 63; // 5 of 8 steps

  return (
    <div className="page">
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
      </div>

      <h1>Step 5: Cast Your Vote</h1>

      <p style={{ textAlign: 'center', marginBottom: '20px' }}>
        Votes: {voteCount} / {positions.length}
      </p>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit}>
        {positions.map(position => (
          <div key={position.key} style={{ marginBottom: '30px' }}>
            <h3 style={{ marginBottom: '15px', color: '#007A5E' }}>
              {position.label}
            </h3>

            {candidates[position.key].map(candidate => (
              <div
                key={candidate.id}
                className={`card ${votes[position.key] === candidate.id ? 'selected' : ''}`}
                onClick={() => handleVote(position.key, candidate.id)}
                style={{ cursor: 'pointer', padding: '15px', marginBottom: '10px' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontWeight: 'bold', marginBottom: '5px' }}>
                      {candidate.name}
                    </p>
                    <p style={{ fontSize: '12px', color: '#666' }}>
                      {candidate.party}
                    </p>
                  </div>
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    border: '2px solid #007A5E',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: votes[position.key] === candidate.id ? '#007A5E' : 'white',
                    color: 'white',
                    fontSize: '16px'
                  }}>
                    {votes[position.key] === candidate.id && '✓'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}

        <button type="submit" className="btn-primary" disabled={voteCount !== positions.length}>
          Review & Confirm
        </button>
      </form>
    </div>
  );
}

export default Candidates;
