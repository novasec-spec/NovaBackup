import { useState, useEffect } from "react";
import { db } from "../firebase/config";
import { collection, getDocs, orderBy, query, limit } from "firebase/firestore";
import VideoCard from "../components/VideoCard";
import Loader from "../components/Loader";
import { FaFire } from "react-icons/fa";

export default function Trending() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrendingVideos();
  }, []);

  const fetchTrendingVideos = async () => {
    try {
      // Get videos sorted by views and likes
      const videosRef = collection(db, "videos");
      const snapshot = await getDocs(videosRef);
      
      const allVideos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Simple trending algorithm: sort by (views + likes*2)
      const trending = allVideos
        .sort((a, b) => {
          const scoreA = (a.views || 0) + (a.likes || 0) * 2;
          const scoreB = (b.views || 0) + (b.likes || 0) * 2;
          return scoreB - scoreA;
        })
        .slice(0, 30);
      
      setVideos(trending);
    } catch (error) {
      console.error("Error fetching trending videos:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <FaFire className="text-4xl text-orange-500" />
        <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
          Trending Now
        </h1>
      </div>
      
      {videos.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-zinc-400 text-xl">No trending videos yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
}
