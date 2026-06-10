import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";
import { collection, query, where, getDocs, orderBy, deleteDoc, doc } from "firebase/firestore";
import { Link } from "react-router-dom";
import { FaTrash, FaEdit, FaEye, FaThumbsUp, FaChartLine, FaVideo } from "react-icons/fa";
import Loader from "../components/Loader";
import toast from "react-hot-toast";

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalViews: 0,
    totalLikes: 0,
    totalVideos: 0
  });

  useEffect(() => {
    if (currentUser) {
      fetchUserVideos();
    }
  }, [currentUser]);

  const fetchUserVideos = async () => {
    try {
      const q = query(
        collection(db, "videos"),
        where("userId", "==", currentUser.uid),
        orderBy("createdAt", "desc")
      );
      
      const querySnapshot = await getDocs(q);
      const userVideos = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      setVideos(userVideos);
      
      // Calculate stats
      const totalViews = userVideos.reduce((sum, video) => sum + (video.views || 0), 0);
      const totalLikes = userVideos.reduce((sum, video) => sum + (video.likes || 0), 0);
      
      setStats({
        totalViews,
        totalLikes,
        totalVideos: userVideos.length
      });
      
    } catch (error) {
      console.error("Error fetching videos:", error);
      toast.error("Failed to load videos");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVideo = async (videoId) => {
    if (!confirm("Are you sure you want to delete this video?")) return;
    
    try {
      await deleteDoc(doc(db, "videos", videoId));
      setVideos(videos.filter(v => v.id !== videoId));
      toast.success("Video deleted successfully");
    } catch (error) {
      console.error("Error deleting video:", error);
      toast.error("Failed to delete video");
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
        Creator Dashboard
      </h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
        <div className="bg-gradient-to-br from-pink-600/20 to-purple-600/20 rounded-2xl p-6 border border-pink-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-zinc-400 text-sm">Total Videos</p>
              <p className="text-3xl font-bold">{stats.totalVideos}</p>
            </div>
            <FaVideo className="text-4xl text-pink-500 opacity-50" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-blue-600/20 to-cyan-600/20 rounded-2xl p-6 border border-blue-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-zinc-400 text-sm">Total Views</p>
              <p className="text-3xl font-bold">{stats.totalViews.toLocaleString()}</p>
            </div>
            <FaEye className="text-4xl text-blue-500 opacity-50" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 rounded-2xl p-6 border border-green-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-zinc-400 text-sm">Total Likes</p>
              <p className="text-3xl font-bold">{stats.totalLikes.toLocaleString()}</p>
            </div>
            <FaThumbsUp className="text-4xl text-green-500 opacity-50" />
          </div>
        </div>
      </div>
      
      {/* Videos List */}
      <div className="bg-zinc-900 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-zinc-800">
          <h2 className="text-xl font-bold">Your Videos</h2>
        </div>
        
        {videos.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-zinc-400 mb-4">You haven't uploaded any videos yet</p>
            <Link to="/upload" className="bg-pink-600 px-6 py-2 rounded-full inline-block hover:bg-pink-700 transition">
              Upload Your First Video
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800">
            {videos.map((video) => (
              <div key={video.id} className="p-4 hover:bg-zinc-800/50 transition flex flex-col sm:flex-row gap-4">
                <img 
                  src={video.thumbnail || "https://picsum.photos/500/300"} 
                  alt={video.title}
                  className="w-full sm:w-40 h-24 object-cover rounded-lg"
                />
                
                <div className="flex-1">
                  <Link to={`/watch/${video.id}`}>
                    <h3 className="font-semibold hover:text-pink-500 transition line-clamp-1">
                      {video.title}
                    </h3>
                  </Link>
                  
                  <div className="flex gap-4 text-sm text-zinc-400 mt-1">
                    <span className="flex items-center gap-1"><FaEye /> {video.views?.toLocaleString() || 0}</span>
                    <span className="flex items-center gap-1"><FaThumbsUp /> {video.likes?.toLocaleString() || 0}</span>
                  </div>
                  
                  <p className="text-xs text-zinc-500 mt-1">
                    Uploaded: {new Date(video.createdAt).toLocaleDateString()}
                  </p>
                </div>
                
                <div className="flex gap-2 self-center">
                  <Link 
                    to={`/watch/${video.id}`}
                    className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition"
                  >
                    <FaEye />
                  </Link>
                  <button 
                    onClick={() => handleDeleteVideo(video.id)}
                    className="p-2 rounded-lg bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
