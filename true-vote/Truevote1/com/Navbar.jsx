import { Link, useNavigate } from "react-router-dom";
import { FaVideo, FaUser, FaUpload, FaChartLine, FaSearch, FaMoon, FaSun } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";
import { db } from "../firebase/config";
import { collection, query, where, getDocs } from "firebase/firestore";

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    navigate(`/?search=${searchQuery}`);
    setShowSearch(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 bg-zinc-950/95 backdrop-blur-sm border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <FaVideo className="text-pink-500 text-2xl group-hover:scale-110 transition-transform" />
            <span className="text-xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
              StreamHub
            </span>
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center bg-zinc-900 rounded-full px-4 py-1 w-96">
            <input
              type="text"
              placeholder="Search videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent outline-none flex-1 px-2"
            />
            <button type="submit" className="text-zinc-400 hover:text-white p-2">
              <FaSearch />
            </button>
          </form>

          {/* Navigation Links */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setDarkMode(!darkMode)} 
              className="p-2 rounded-full hover:bg-zinc-800 transition"
            >
              {darkMode ? <FaSun /> : <FaMoon />}
            </button>

            <Link to="/trending" className="hidden sm:block hover:text-pink-500 transition">
              Trending
            </Link>

            {currentUser ? (
              <>
                <Link to="/upload" className="flex items-center gap-2 bg-pink-600 px-4 py-2 rounded-full hover:bg-pink-700 transition text-sm">
                  <FaUpload /> Upload
                </Link>
                
                <Link to="/dashboard" className="hidden sm:flex items-center gap-2 hover:text-pink-500 transition">
                  <FaChartLine /> Dashboard
                </Link>

                <div className="relative group">
                  <button className="flex items-center gap-2">
                    <img 
                      src={currentUser.avatar || `https://ui-avatars.com/api/?name=${currentUser.username}&background=ec4899`}
                      alt="avatar"
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  </button>
                  
                  <div className="absolute right-0 mt-2 w-48 bg-zinc-900 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                    <Link to={`/profile/${currentUser.uid}`} className="block px-4 py-2 hover:bg-zinc-800 rounded-t-xl">
                      Profile
                    </Link>
                    <Link to="/dashboard" className="block px-4 py-2 hover:bg-zinc-800">
                      Dashboard
                    </Link>
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 hover:bg-zinc-800 rounded-b-xl text-red-500">
                      Logout
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <Link to="/login" className="flex items-center gap-2 bg-pink-600 px-4 py-2 rounded-full hover:bg-pink-700 transition">
                <FaUser /> Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
