import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaVoteYea } from "react-icons/fa";

const Splash = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/home");
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="h-screen w-full bg-black flex flex-col items-center justify-center overflow-hidden relative">

      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute w-96 h-96 bg-green-600 opacity-20 rounded-full blur-3xl top-10 left-10 animate-pulse"></div>
        <div className="absolute w-96 h-96 bg-red-600 opacity-20 rounded-full blur-3xl bottom-10 right-10 animate-pulse"></div>
      </div>

      {/* Logo */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1 }}
        className="z-10"
      >
        <FaVoteYea className="text-white text-8xl drop-shadow-lg" />
      </motion.div>

      {/* Title */}
      <motion.h1
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="text-5xl md:text-6xl font-extrabold text-white mt-6 tracking-wider"
      >
        TRUE VOTE
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="text-gray-300 mt-4 text-center px-6"
      >
        Secure • Transparent • Blockchain Powered Voting System
      </motion.p>

      {/* Loading Bar */}
      <div className="w-64 h-2 bg-gray-700 rounded-full mt-10 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ duration: 5 }}
          className="h-full bg-green-500"
        />
      </div>

      {/* Footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3 }}
        className="absolute bottom-5 text-gray-500 text-sm"
      >
        Kenya 2027 Digital Voting Initiative
      </motion.p>
    </div>
  );
};

export default Splash;
