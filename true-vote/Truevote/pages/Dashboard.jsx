import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FaUserCheck, FaVoteYea, FaSignOutAlt } from 'react-icons/fa';

const Dashboard = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const session = sessionStorage.getItem('userSession');
    if (session) {
      setUser(JSON.parse(session));
    }
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('userSession');
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050816] to-[#0a0f2a] p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">
            Welcome, {user?.fullName || 'Voter'}!
          </h1>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-6 py-3 bg-red-500/20 hover:bg-red-500/30 rounded-xl transition-all"
          >
            <FaSignOutAlt />
            Logout
          </button>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
        >
          <div className="flex items-center gap-4 mb-6">
            <FaVoteYea className="text-green-400 text-4xl" />
            <h2 className="text-2xl font-bold">Ready to Vote</h2>
          </div>
          <p className="text-gray-300">
            Your account is verified and ready for the upcoming elections.
            Check back for voting dates and candidate information.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
