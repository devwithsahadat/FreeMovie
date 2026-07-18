import React from "react";
import { X, Play, Eye, Calendar, User, Clock, Film } from "lucide-react";
import { Video } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface VideoPlayerModalProps {
  video: Video | null;
  onClose: () => void;
}

export default function VideoPlayerModal({ video, onClose }: VideoPlayerModalProps) {
  if (!video) return null;

  // Helper to format YouTube URLs to embed format safely
  const getEmbedUrl = (url: string) => {
    try {
      if (url.includes("embed/")) return url;
      if (url.includes("youtube.com/watch?v=")) {
        const id = url.split("v=")[1]?.split("&")[0];
        return `https://www.youtube.com/embed/${id}?autoplay=1`;
      }
      if (url.includes("youtu.be/")) {
        const id = url.split("youtu.be/")[1]?.split("?")[0];
        return `https://www.youtube.com/embed/${id}?autoplay=1`;
      }
      return url;
    } catch (e) {
      return url;
    }
  };

  const embedUrl = getEmbedUrl(video.videoUrl);

  return (
    <AnimatePresence>
      <div 
        id="video-player-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3 }}
          className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-[#1c1c1e] border border-zinc-800 shadow-2xl"
          id="video-player-container"
        >
          {/* Close button */}
          <button
            id="close-player-btn"
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 text-zinc-400 hover:text-white hover:bg-black/80 transition-all cursor-pointer"
          >
            <X size={20} />
          </button>

          {/* Video Player Box */}
          <div className="relative aspect-video w-full bg-black">
            {embedUrl.startsWith("http") ? (
              <iframe
                id="video-iframe"
                src={embedUrl}
                title={video.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              ></iframe>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center text-zinc-500 p-8">
                <Film size={48} className="text-red-500 mb-4 animate-pulse" />
                <p className="text-lg font-medium text-white">Playback Interface</p>
                <p className="text-sm mt-1 text-center max-w-md">{video.videoUrl}</p>
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="p-6 md:p-8" id="video-player-details">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-red-500 bg-red-950/40 border border-red-900/50 rounded-full">
                {video.category}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-zinc-400 bg-zinc-800/50 px-2.5 py-1 rounded-md">
                <Clock size={12} />
                {video.duration}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-zinc-400 bg-zinc-800/50 px-2.5 py-1 rounded-md">
                <Eye size={12} />
                {video.views?.toLocaleString() || 0} Views
              </span>
              <span className="flex items-center gap-1.5 text-xs text-zinc-400 bg-zinc-800/50 px-2.5 py-1 rounded-md">
                <Calendar size={12} />
                {new Date(video.createdAt).toLocaleDateString()}
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3" id="player-video-title">
              {video.title}
            </h2>

            <div className="flex items-center gap-2 mb-6 text-zinc-300">
              <User size={16} className="text-red-500" />
              <span className="text-sm font-medium">Director / Creator:</span>
              <span className="text-sm text-white font-semibold">{video.creator}</span>
            </div>

            <div className="border-t border-zinc-800/80 pt-5">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-2">Description</h4>
              <p className="text-sm md:text-base text-zinc-300 leading-relaxed max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                {video.description || "No description provided."}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
