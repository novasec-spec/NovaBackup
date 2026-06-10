import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../supabase/client";
import { FaUpload, FaSpinner } from "react-icons/fa";
import toast from "react-hot-toast";

export default function Upload() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);

  const handleVideoSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('video/')) {
      if (file.size > 100 * 1024 * 1024) {
        toast.error("Video too large! Max 100MB");
        return;
      }
      setVideoFile(file);
    } else {
      toast.error("Please select a valid video file");
    }
  };

  const handleThumbnailSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
    } else {
      toast.error("Please select a valid image file");
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!title.trim()) {
      toast.error("Please enter a title");
      return;
    }
    
    if (!videoFile) {
      toast.error("Please select a video");
      return;
    }

    if (!currentUser) {
      toast.error("Please login to upload");
      navigate("/login");
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      // Upload video to Supabase Storage
      const videoFileName = `${currentUser.id}/${Date.now()}_${videoFile.name}`;
      const { data: videoData, error: videoError } = await supabase.storage
        .from('videos')
        .upload(videoFileName, videoFile, {
          onProgress: (progress) => {
            setProgress((progress.loaded / progress.total) * 50);
          }
        });

      if (videoError) throw videoError;

      // Get public URL for video
      const { data: { publicUrl: videoUrl } } = supabase.storage
        .from('videos')
        .getPublicUrl(videoFileName);

      setProgress(70);

      // Upload thumbnail
      let thumbnailUrl = "https://picsum.photos/500/300";
      if (thumbnailFile) {
        const thumbFileName = `${currentUser.id}/${Date.now()}_${thumbnailFile.name}`;
        const { error: thumbError } = await supabase.storage
          .from('thumbnails')
          .upload(thumbFileName, thumbnailFile);

        if (!thumbError) {
          const { data: { publicUrl } } = supabase.storage
            .from('thumbnails')
            .getPublicUrl(thumbFileName);
          thumbnailUrl = publicUrl;
        }
      }

      setProgress(90);

      // Save video metadata to database
      const { data: video, error: dbError } = await supabase
        .from('videos')
        .insert([{
          title: title.trim(),
          description: description.trim(),
          video_url: videoUrl,
          thumbnail: thumbnailUrl,
          user_id: currentUser.id,
          views: 0,
          likes: 0,
          liked_by: [],
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (dbError) throw dbError;

      // Update user's video count
      await supabase.rpc('increment_video_count', { user_id: currentUser.id });

      setProgress(100);
      toast.success("Video uploaded successfully!");
      navigate(`/watch/${video.id}`);
      
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error.message || "Failed to upload video");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-zinc-900 rounded-2xl p-6 md:p-8">
        <h1 className="text-3xl font-bold mb-6 bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
          Upload Video
        </h1>
        
        <form onSubmit={handleUpload} className="space-y-6">
          {/* Title Input */}
          <div>
            <label className="block text-sm font-medium mb-2">Video Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter video title"
              className="w-full p-3 bg-zinc-800 rounded-xl border border-zinc-700 focus:border-pink-500 focus:outline-none transition"
              required
            />
          </div>
          
          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell viewers about your video..."
              rows="4"
              className="w-full p-3 bg-zinc-800 rounded-xl border border-zinc-700 focus:border-pink-500 focus:outline-none transition resize-none"
            />
          </div>
          
          {/* Video File */}
          <div>
            <label className="block text-sm font-medium mb-2">Video File *</label>
            <div className="border-2 border-dashed border-zinc-700 rounded-xl p-6 text-center hover:border-pink-500 transition">
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoSelect}
                className="hidden"
                id="videoInput"
              />
              <label htmlFor="videoInput" className="cursor-pointer">
                <FaUpload className="mx-auto text-3xl text-zinc-500 mb-2" />
                <p className="text-zinc-400">
                  {videoFile ? videoFile.name : "Click or drag to select video"}
                </p>
                <p className="text-xs text-zinc-500 mt-1">MP4, WebM, MOV (Max 100MB)</p>
              </label>
            </div>
          </div>
          
          {/* Thumbnail */}
          <div>
            <label className="block text-sm font-medium mb-2">Thumbnail (Optional)</label>
            <div className="flex gap-4 items-start">
              <div className="border-2 border-dashed border-zinc-700 rounded-xl p-4 text-center hover:border-pink-500 transition flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailSelect}
                  className="hidden"
                  id="thumbnailInput"
                />
                <label htmlFor="thumbnailInput" className="cursor-pointer">
                  <p className="text-zinc-400 text-sm">
                    {thumbnailFile ? thumbnailFile.name : "Select thumbnail image"}
                  </p>
                </label>
              </div>
              {thumbnailPreview && (
                <img src={thumbnailPreview} alt="Thumbnail preview" className="w-24 h-16 object-cover rounded-lg" />
              )}
            </div>
          </div>
          
          {/* Progress Bar */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Uploading...</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-zinc-800 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
          
          {/* Submit Button */}
          <button
            type="submit"
            disabled={uploading}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 py-3 rounded-xl font-semibold hover:from-pink-700 hover:to-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <FaSpinner className="animate-spin" /> Uploading...
              </>
            ) : (
              <>
                <FaUpload /> Publish Video
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
