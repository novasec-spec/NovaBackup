import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Location() {
  const [county, setCounty] = useState('');
  const [constituency, setConstituency] = useState('');
  const [ward, setWard] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Mock location data
  const counties = ['Nairobi', 'Kiambu', 'Kajiado', 'Nakuru', 'Mombasa'];
  
  const constituencies = {
    'Nairobi': ['Westlands', 'Central', 'Makadara', 'Kasarani'],
    'Kiambu': ['Limuru', 'Thika', 'Ruiru', 'Karuri'],
    'Kajiado': ['Kajiado North', 'Kajiado South', 'Kajiado East'],
    'Nakuru': ['Nakuru Town', 'Elburgon', 'Kuresoi', 'Bahati'],
    'Mombasa': ['Mombasa', 'Kisauni', 'Likoni', 'Mvita']
  };

  const wards = {
    'Westlands': ['Karura', 'Kitisuru', 'Parklands'],
    'Central': ['Nairobi South', 'Nairobi North', 'Kamukunji'],
    'Makadara': ['Makadara', 'Mathari', 'Shauri Moyo'],
    'Kasarani': ['Kasarani', 'Ndenderu', 'Mwangi'],
    'Limuru': ['Limuru Central', 'Limuru North', 'Limuru South'],
    'Thika': ['Thika Central', 'Thika South', 'Baricho'],
    'Ruiru': ['Ruiru Central', 'Gitothua', 'Kahawa'],
    'Karuri': ['Karuri', 'Karuri North', 'Karuri South'],
    'Kajiado North': ['Isinya', 'Ngong', 'Kajiado North'],
    'Kajiado South': ['Kajiado South', 'Loitokitok', 'Keekonyokie'],
    'Kajiado East': ['Nangata', 'Ilbissil', 'Imbirikani'],
    'Nakuru Town': ['Nakuru Central', 'Nakuru East', 'Nakuru West'],
    'Elburgon': ['Elburgon Central', 'Elburgon South'],
    'Kuresoi': ['Kuresoi North', 'Kuresoi South'],
    'Bahati': ['Bahati', 'Subukia'],
    'Mombasa': ['Mombasa Central', 'Mombasa South'],
    'Kisauni': ['Kisauni', 'Mwembe Tayari'],
    'Likoni': ['Likoni', 'Mtongwe'],
    'Mvita': ['Mvita', 'Mjambere']
  };

  const availableConstituencies = county ? constituencies[county] : [];
  const availableWards = constituency ? wards[constituency] : [];

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!county || !constituency || !ward) {
      setError('Please select all location fields');
      return;
    }

    // Store location data
    const locationData = { county, constituency, ward };
    localStorage.setItem('location_data', JSON.stringify(locationData));

    setError('');
    navigate('/candidates');
  };

  const progress = 50; // 4 of 8 steps

  return (
    <div className="page">
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
      </div>

      <h1>Step 4: Select Location</h1>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="county">County</label>
          <select
            id="county"
            value={county}
            onChange={(e) => {
              setCounty(e.target.value);
              setConstituency('');
              setWard('');
            }}
          >
            <option value="">-- Select County --</option>
            {counties.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="constituency">Constituency</label>
          <select
            id="constituency"
            value={constituency}
            onChange={(e) => {
              setConstituency(e.target.value);
              setWard('');
            }}
            disabled={!county}
          >
            <option value="">-- Select Constituency --</option>
            {availableConstituencies.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="ward">Ward</label>
          <select
            id="ward"
            value={ward}
            onChange={(e) => setWard(e.target.value)}
            disabled={!constituency}
          >
            <option value="">-- Select Ward --</option>
            {availableWards.map(w => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
        </div>

        <button type="submit" className="btn-primary">
          Continue to Voting
        </button>
      </form>

      {county && constituency && ward && (
        <div style={{
          marginTop: '20px',
          padding: '15px',
          backgroundColor: '#e8f5e9',
          borderRadius: '8px',
          fontSize: '14px'
        }}>
          <strong>Selected Location:</strong> {ward}, {constituency}, {county}
        </div>
      )}
    </div>
  );
}

export default Location;
