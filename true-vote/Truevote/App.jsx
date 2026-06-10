import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Splash from './pages/Splash';
import Home from './pages/Home';
import Login from './pages/Auth';
import Dashboard from './pages/Dashboard';
import RegisterVoter from './pages/RegisterVoter';
import Candidates from './pages/Candidates';
import Location from './pages/Location';
import VerifyOTP from './pages/VerifyOTP';
import Confirmation from './pages/Confirmation';
import Success from './pages/Success';
import Admin from './pages/Admin';
import Navbar from './components/Navbar';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/home" element={<><Navbar /><Home /></>} />
          <Route path="/auth" element={<><Navbar /><Login /></>} />
          <Route path="/register" element={<><Navbar /><RegisterVoter /></>} />
          <Route path="/candidates" element={<><Navbar /><Candidates /></>} />
          <Route path="/location" element={<><Navbar /><Location /></>} />
          <Route path="/verify" element={<><Navbar /><VerifyOTP /></>} />
          <Route path="/confirm" element={<><Navbar /><Confirmation /></>} />
          <Route path="/success" element={<><Navbar /><Success /></>} />
          <Route path="/admin" element={<><Navbar /><Admin /></>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
