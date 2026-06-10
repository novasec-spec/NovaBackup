import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactPlayer from "react-player";
import { FaThumbsUp, FaShare, FaSave, FaEye, FaUser, FaCalendar } from "react-icons/fa";
import { supabase } from "../supabase/client";
import { useAuth } from "../context/AuthContext";
import Comments from "../components/Comments";
import Loader from "../components/Loader";
import toast from "react-hot-toast";

export default function Watch() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [video, setVideo] = useState(null);
  const [creator, setCreator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    fetchVideo();
  }, [id]);

  const fetchVideo = async () => {
    try {
      // Fetch video
      const { data: videoData, error: videoError } = await supabase
        .from('videos')
        .select('*')
        .eq('id', id)
        .single();

      if (videoError || !videoData) {
        toast.error("Video not found");
        navigate("/");
        return;
      }

      setVideo(videoData);

      // Increment view count
      await supabase.rpc('increment_views', { video_id: id });

      // Fetch creator profile
      const { data: creatorData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', videoData.user_id)
        .single();

      setCreator(creatorData);

      // Check if user liked
      if (currentUser && videoData.liked_by?.includes(currentUser.id)) {
        setLiked(true);
      }

      // Check if saved
      if (currentUser) {
        const { data: savedData } = await supabase
          .from('saved_videos')
          .select('*')
          .eq('user_id', currentUser.id)
          .eq('video_id', id)
          .single();

        setSaved(!!savedData);
      }

    } catch (error) {
      console.error("Error fetching video:", error);
      toast.error("Error loading video");
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!currentUser) {
      toast.error("Login to like videos");
      navigate("/login");
      return;
    }

    try {
      const likedBy = video.liked_by || [];
      
      if (liked) {
        // Unlike
        const newLikedBy = likedBy.filter(uid => uid !== currentUser.id);
        const { error } = await supabase
          .from('videos')
          .update({ 
            likes: video.likes - 1,
            liked_by: newLikedBy
          })
          .eq('id', id);

        if (error) throw error;
        
        setLiked(false);
        setVideo(prev => ({ ...prev, likes: prev.likes - 1 }));
      } else {
        // Like
        const { error } = await supabase
          .from('videos')
          .update({ 
            likes: video.likes + 1,
            liked_by: [...likedBy, currentUser.id]
          })
          .eq('id', id);

        if (error) throw error;
        
        setLiked(true);
        setVideo(prev => ({ ...prev, likes: prev.likes + 1 }));
      }
    } catch (error) {
      toast.error("Error updating like");
    }
  };

  const handleSave = async () => {
    if (!currentUser) {
      toast.error("Login to save videos");
      navigate("/login");
      return;
    }

    try {
      if (saved) {
        // Remove from saved
        const { error } = await supabase
          .from('saved_videos')
          .delete()
          .eq('user_id', currentUser.id)
          .eq('video_id', id);

        if (error) throw error;
        setSaved(false);
        toast.success("Removed from saved");
      } else {
        // Add to saved
        const { error } = await supabase
          .from('saved_videos')
          .insert([{
            user_id: currentUser.id,
            video_id: id
          }]);

        if (error) throw error;
        setSaved(true);
        toast.success("Saved to playlist");
      }
    } catch (error) {
      toast.error("Error saving video");
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Video Player Section */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl overflow-hidden bg-black">
            <ReactPlayer
              url={video?.video_url}
              controls
              width="100%"
              height="100%"
              style={{ aspectRatio: "16/9" }}
            />
          </div>

          {/* Video Info */}
          <div className="mt-6">
            <h1 className="text-2xl md:text-3xl font-bold">{video?.title}</h1>
            
            <div className="flex flex-wrap justify-between items-center mt-4 gap-4">
              {/* Creator Info */}
              <div className="flex items-center gap-3">
                <img 
                  src={creator?.avatar || `https://ui-avatars.com/api/?name=${creator?.username}`}
                  alt="avatar"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <p className="font-semibold">{creator?.username}</p>
                  <p className="text-sm text-zinc-400">{creator?.subscribers?.toLocaleString()} subscribers</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button 
                  onClick={handleLike}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full transition ${
                    liked ? 'bg-pink-600' : 'bg-zinc-800 hover:bg-zinc-700'
                  }`}
                >
                  <FaThumbsUp /> {video?.likes || 0}
                </button>
                
                <button 
                  onClick={handleSave}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full transition ${
                    saved ? 'bg-pink-600' : 'bg-zinc-800 hover:bg-zinc-700'
                  }`}
                >
                  <FaSave /> Save
                </button>
                
                <button 
                  onClick={handleShare}
                  className="flex items-center gap-2 px-5 py-2 rounded-full bg-zinc-800 hover:bg-zinc-700 transition"
                >
                  <FaShare /> Share
                </button>
              </div>
            </div>

            {/* Description */}
            <div className="mt-6 bg-zinc-900 rounded-2xl p-5">
              <div className="flex gap-6 text-sm text-zinc-400 mb-3">
                <span className="flex items-center gap-1"><FaEye /> {video?.views?.toLocaleString()} views</span>
                <span className="flex items-center gap-1"><FaCalendar /> {new Date(video?.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-zinc-300 whitespace-pre-wrap">{video?.description || "No description provided"}</p>
            </div>

            {/* Comments Section */}
            <div className="mt-8">
              <button 
                onClick={() => setShowComments(!showComments)}
                className="flex items-center gap-2 text-lg font-semibold mb-4 hover:text-pink-500 transition"
              >
                Comments ({video?.comments_count || 0})
              </button>
              
              {showComments && <Comments videoId={id} />}
            </div>
          </div>
        </div>

        {/* Recommendations Sidebar */}
        <div className="lg:col-span-1">
          <h2 className="text-xl font-bold mb-4">Recommended</h2>
          <div className="space-y-4">
            <p className="text-zinc-500 text-center py-10">More videos coming soon...</p>
          </div>
        </div>
      </div>
    </div>
  );
}
