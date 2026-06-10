import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { db } from "../firebase/config";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import VideoCard from "../components/VideoCard";
import Loader from "../components/Loader";
import { FaUser, FaCalendar, FaVideo, FaEye, FaThumbsUp } from "react-icons/fa";

export default function Profile() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserProfile();
  }, [userId]);

  const fetchUserProfile = async () => {
    try {
      // Fetch user data
      const userDoc = await getDoc(doc(db, "users", userId));
      if (userDoc.exists()) {
        setUser({ uid: userId, ...userDoc.data() });
        
        // Fetch user's videos
        const q = query(collection(db, "videos"), where("userId", "==", userId));
        const videoSnapshot = await getDocs(q);
        const userVideos = videoSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setVideos(userVideos);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  if (!user) {
    return (
      <div className="text-center py-20">
        <p className="text-zinc-400 text-xl">User not found</p>
      </div>
    );
  }

  const totalViews = videos.reduce((sum, video) => sum + (video.views || 0), 0);
  const totalLikes = videos.reduce((sum, video) => sum + (video.likes || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-pink-600/20 to-purple-600/20 rounded-2xl p-8 mb-8">
        <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
          <img 
            src={user.avatar || `https://ui-avatars.com/api/?name=${user.username}&background=ec4899&size=128`}
            alt={user.username}
            className="w-32 h-32 rounded-full object-cover border-4 border-pink-500"
          />
          
          <div className="text-center md:text-left">
            <h1 className="text-3xl font-bold">{user.username}</h1>
            <p className="text-zinc-400 mt-1">{user.email}</p>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-6 mt-4">
              <div className="flex items-center gap-2">
                <FaVideo className="text-pink-500" />
                <span>{videos.length} videos</span>
              </div>
              <div className="flex items-center gap-2">
                <FaEye className="text-pink-500" />
                <span>{totalViews.toLocaleString()} total views</span>
              </div>
              <div className="flex items-center gap-2">
                <FaThumbsUp className="text-pink-500" />
                <span>{totalLikes.toLocaleString()} total likes</span>
              </div>
              <div className="flex items-center gap-2">
                <FaCalendar className="text-pink-500" />
                <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Videos Section */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Videos</h2>
        
        {videos.length === 0 ? (
          <div className="text-center py-12 bg-zinc-900 rounded-2xl">
            <p className="text-zinc-400">No videos uploaded yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
