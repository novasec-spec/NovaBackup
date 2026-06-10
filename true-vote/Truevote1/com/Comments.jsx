import { useState, useEffect } from "react";
import { supabase } from "../supabase/client";
import { useAuth } from "../context/AuthContext";
import { FaTrash } from "react-icons/fa";
import toast from "react-hot-toast";

export default function Comments({ videoId }) {
  const { currentUser } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComments();
  }, [videoId]);

  const fetchComments = async () => {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('video_id', videoId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setComments(data || []);
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    
    if (!newComment.trim()) return;
    
    if (!currentUser) {
      toast.error("Please login to comment");
      return;
    }
    
    try {
      const { data, error } = await supabase
        .from('comments')
        .insert([{
          video_id: videoId,
          user_id: currentUser.id,
          username: currentUser.username,
          avatar: currentUser.avatar,
          text: newComment.trim(),
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      
      setComments([data, ...comments]);
      setNewComment("");
      
      // Update comment count on video
      await supabase.rpc('increment_comment_count', { video_id: videoId });
      
      toast.success("Comment added");
    } catch (error) {
      console.error("Error adding comment:", error);
      toast.error("Failed to add comment");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId);

      if (error) throw error;
      
      setComments(comments.filter(c => c.id !== commentId));
      toast.success("Comment deleted");
    } catch (error) {
      console.error("Error deleting comment:", error);
      toast.error("Failed to delete comment");
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Comment Form */}
      {currentUser && (
        <form onSubmit={handleAddComment} className="flex gap-3">
          <img 
            src={currentUser.avatar || `https://ui-avatars.com/api/?name=${currentUser.username}`}
            alt="avatar"
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="flex-1">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="w-full p-3 bg-zinc-800 rounded-xl border border-zinc-700 focus:border-pink-500 focus:outline-none"
            />
            <button 
              type="submit"
              className="mt-2 bg-pink-600 px-4 py-1 rounded-full text-sm hover:bg-pink-700 transition"
            >
              Comment
            </button>
          </div>
        </form>
      )}
      
      {/* Comments List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-center text-zinc-500 py-8">No comments yet. Be the first to comment!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <img 
                src={comment.avatar || `https://ui-avatars.com/api/?name=${comment.username}`}
                alt="avatar"
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{comment.username}</span>
                  <span className="text-xs text-zinc-500">
                    {new Date(comment.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-zinc-300 mt-1">{comment.text}</p>
              </div>
              {currentUser?.id === comment.user_id && (
                <button 
                  onClick={() => handleDeleteComment(comment.id)}
                  className="text-red-500 hover:text-red-400 transition"
                >
                  <FaTrash />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
