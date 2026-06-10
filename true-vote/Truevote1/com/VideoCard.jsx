import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FaEye, FaThumbsUp, FaUser } from "react-icons/fa";
import { useState, useEffect } from "react";
import { supabase } from "../supabase/client";

export default function VideoCard({ video }) {
  const [creator, setCreator] = useState(null);

  useEffect(() => {
    const fetchCreator = async () => {
      if (video.user_id) {
        const { data } = await supabase
          .from('profiles')
          .select('username, avatar')
          .eq('id', video.user_id)
          .single();
        
        if (data) setCreator(data);
      }
    };
    fetchCreator();
  }, [video.user_id]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="bg-zinc-900 rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-pink-500/10 transition-all"
    >
      <Link to={`/watch/${video.id}`}>
        <div className="relative group">
          <img
            src={video.thumbnail || "https://picsum.photos/500/300"}
            alt={video.title}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute bottom-2 right-2 bg-black/70 px-2 py-1 rounded text-xs">
            {video.duration || "5:30"}
          </div>
        </div>

        <div className="p-4">
          <h3 className="font-bold line-clamp-2 mb-2 group-hover:text-pink-500 transition">
            {video.title}
          </h3>
          
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <FaUser className="text-xs" />
            <span>{creator?.username || "Unknown"}</span>
          </div>

          <div className="flex gap-4 mt-2 text-sm text-zinc-500">
            <div className="flex items-center gap-1">
              <FaEye className="text-xs" /> {video.views?.toLocaleString() || 0}
            </div>
            <div className="flex items-center gap-1">
              <FaThumbsUp className="text-xs" /> {video.likes?.toLocaleString() || 0}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
