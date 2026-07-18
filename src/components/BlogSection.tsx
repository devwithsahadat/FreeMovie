import React, { useState } from "react";
import { Blog } from "../types";
import { BookOpen, User, Calendar, ArrowRight, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BlogSectionProps {
  blogs: Blog[];
}

export default function BlogSection({ blogs }: BlogSectionProps) {
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);

  return (
    <div className="space-y-8" id="blog-section-root">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <BookOpen className="text-red-500" />
            Adzo Publications & Blogs
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Stay up to date with streaming guides, n8n webhook pipelines, and system updates.
          </p>
        </div>
        <div className="text-xs text-zinc-500 font-mono bg-zinc-900/80 border border-zinc-800 px-3 py-1.5 rounded-md self-start">
          Total Publications: {blogs.length}
        </div>
      </div>

      {blogs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-[#1c1c1e] rounded-2xl border border-zinc-800/80 p-8">
          <BookOpen size={48} className="text-zinc-600 mb-4" />
          <h3 className="text-lg font-bold text-white">No publications available</h3>
          <p className="text-sm text-zinc-400 mt-1 max-w-md">
            The administrator hasn't posted any blogs yet. Go to the Admin Panel to write the first article.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="blog-grid">
          {blogs.map((blog, idx) => (
            <motion.div
              key={blog.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              whileHover={{ y: -4 }}
              className="flex flex-col overflow-hidden rounded-xl bg-[#1c1c1e] border border-zinc-800/80 hover:border-zinc-700 hover:shadow-lg transition-all group cursor-pointer"
              onClick={() => setSelectedBlog(blog)}
              id={`blog-card-${blog.id}`}
            >
              {/* Cover Image */}
              <div className="relative aspect-video overflow-hidden bg-zinc-900">
                <img
                  src={blog.coverUrl}
                  alt={blog.title}
                  referrerPolicy="no-referrer"
                  className="object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              </div>

              {/* Body */}
              <div className="flex flex-col flex-1 p-5">
                <div className="flex items-center gap-3 text-xs text-zinc-400 mb-3">
                  <span className="flex items-center gap-1">
                    <User size={12} className="text-red-500" />
                    {blog.author}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    {new Date(blog.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white line-clamp-2 group-hover:text-red-500 transition-colors mb-2">
                  {blog.title}
                </h3>

                <p className="text-sm text-zinc-400 line-clamp-3 mb-4 leading-relaxed">
                  {blog.content}
                </p>

                <div className="mt-auto pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs font-semibold text-red-500 group-hover:translate-x-1 transition-transform self-start gap-1">
                  Read full article
                  <ArrowRight size={14} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Full blog reader Modal */}
      <AnimatePresence>
        {selectedBlog && (
          <div
            id="blog-reader-overlay"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedBlog(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-3xl rounded-2xl bg-[#1c1c1e] border border-zinc-800 shadow-2xl overflow-hidden my-8"
              id="blog-reader-container"
            >
              {/* Close Button */}
              <button
                id="close-blog-btn"
                onClick={() => setSelectedBlog(null)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 text-zinc-400 hover:text-white hover:bg-black/80 transition-all cursor-pointer"
              >
                <X size={20} />
              </button>

              {/* Cover Banner */}
              <div className="relative aspect-video md:aspect-[21/9] bg-zinc-900 overflow-hidden">
                <img
                  src={selectedBlog.coverUrl}
                  alt={selectedBlog.title}
                  referrerPolicy="no-referrer"
                  className="object-cover w-full h-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1c1c1e] via-black/40 to-transparent" />
              </div>

              {/* Content Box */}
              <div className="p-6 md:p-8 space-y-6">
                <div>
                  <div className="flex items-center gap-3 text-xs text-zinc-400 mb-3">
                    <span className="flex items-center gap-1 text-zinc-300">
                      <User size={14} className="text-red-500" />
                      Written by: <strong className="text-white font-semibold">{selectedBlog.author}</strong>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      Published: {new Date(selectedBlog.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h1 className="text-2xl md:text-4xl font-extrabold text-white leading-tight">
                    {selectedBlog.title}
                  </h1>
                </div>

                <div className="border-t border-zinc-800 pt-6">
                  {/* Styled block text for blog body */}
                  <p className="text-zinc-300 text-base md:text-lg leading-relaxed whitespace-pre-wrap select-text selection:bg-red-900 selection:text-white">
                    {selectedBlog.content}
                  </p>
                </div>

                <div className="border-t border-zinc-800 pt-4 flex justify-end">
                  <button
                    onClick={() => setSelectedBlog(null)}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors cursor-pointer"
                  >
                    Close Article
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
