import React, { useState } from "react";
import { 
  Lock, KeyRound, Film, Plus, Edit2, Trash2, BookOpen, Settings, 
  Download, Upload, Check, AlertCircle, Eye, LogOut, ChevronRight, Server
} from "lucide-react";
import { Video, Blog, DatabaseState, ApiKey } from "../types";
import { motion, AnimatePresence } from "motion/react";
import N8nSection from "./N8nSection";

interface AdminPanelProps {
  videos: Video[];
  blogs: Blog[];
  adminToken: string | null;
  onLogin: (password: string) => Promise<boolean>;
  onLogout: () => void;
  onChangePassword: (newPass: string) => Promise<boolean>;
  onAddVideo: (video: Omit<Video, "id" | "views" | "createdAt">) => Promise<void>;
  onUpdateVideo: (id: string, video: Partial<Video>) => Promise<void>;
  onDeleteVideo: (id: string) => Promise<void>;
  onAddBlog: (blog: Omit<Blog, "id" | "createdAt">) => Promise<void>;
  onUpdateBlog: (id: string, blog: Partial<Blog>) => Promise<void>;
  onDeleteBlog: (id: string) => Promise<void>;
  onImportDatabase: (fullDb: DatabaseState) => Promise<boolean>;
  isDefaultPassword?: boolean;
  apiKeys: ApiKey[];
  onGenerateKey: (name: string) => Promise<void>;
  onDeleteKey: (id: string) => Promise<void>;
}

export default function AdminPanel({
  videos,
  blogs,
  adminToken,
  onLogin,
  onLogout,
  onChangePassword,
  onAddVideo,
  onUpdateVideo,
  onDeleteVideo,
  onAddBlog,
  onUpdateBlog,
  onDeleteBlog,
  onImportDatabase,
  isDefaultPassword,
  apiKeys,
  onGenerateKey,
  onDeleteKey
}: AdminPanelProps) {
  // Login State
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);

  // Panel View Tabs
  const [activeTab, setActiveTab] = useState<"videos" | "add-video" | "blogs" | "n8n" | "settings">("videos");

  // Video Form State
  const [vTitle, setVTitle] = useState("");
  const [vDesc, setVDesc] = useState("");
  const [vUrl, setVUrl] = useState("");
  const [vThumb, setVThumb] = useState("");
  const [vDuration, setVDuration] = useState("");
  const [vCategory, setVCategory] = useState("Trending");
  const [vCreator, setVCreator] = useState("");
  const [videoSuccess, setVideoSuccess] = useState("");

  // Edit Video State
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);

  // Edit Blog State
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);

  // Blog Form State
  const [bTitle, setBTitle] = useState("");
  const [bContent, setBContent] = useState("");
  const [bCover, setBCover] = useState("");
  const [bAuthor, setBAuthor] = useState("");
  const [blogSuccess, setBlogSuccess] = useState("");

  // Password change form
  const [newPass, setNewPass] = useState("");
  const [passSuccess, setPassSuccess] = useState("");
  const [passError, setPassError] = useState("");

  // Database import form
  const [importSuccess, setImportSuccess] = useState("");
  const [importError, setImportError] = useState("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoading(true);
    const success = await onLogin(passwordInput);
    setLoading(false);
    if (!success) {
      setLoginError("Incorrect password. Please try again.");
    } else {
      setPasswordInput("");
    }
  };

  const handleAddVideoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vTitle || !vUrl) return;
    try {
      await onAddVideo({
        title: vTitle,
        description: vDesc,
        videoUrl: vUrl,
        thumbnailUrl: vThumb || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800",
        duration: vDuration || "10m",
        category: vCategory,
        creator: vCreator || "Administrator"
      });
      setVideoSuccess("Video added successfully!");
      // Reset
      setVTitle("");
      setVDesc("");
      setVUrl("");
      setVThumb("");
      setVDuration("");
      setVCategory("Trending");
      setVCreator("");
      setTimeout(() => setVideoSuccess(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditVideoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVideo) return;
    try {
      await onUpdateVideo(editingVideo.id, {
        title: editingVideo.title,
        description: editingVideo.description,
        videoUrl: editingVideo.videoUrl,
        thumbnailUrl: editingVideo.thumbnailUrl,
        duration: editingVideo.duration,
        category: editingVideo.category,
        creator: editingVideo.creator
      });
      setEditingVideo(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditBlogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlog) return;
    try {
      await onUpdateBlog(editingBlog.id, {
        title: editingBlog.title,
        content: editingBlog.content,
        coverUrl: editingBlog.coverUrl,
        author: editingBlog.author
      });
      setEditingBlog(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddBlogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bTitle || !bContent) return;
    try {
      await onAddBlog({
        title: bTitle,
        content: bContent,
        coverUrl: bCover || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800",
        author: bAuthor || "Administrator"
      });
      setBlogSuccess("Blog post published successfully!");
      setBTitle("");
      setBContent("");
      setBCover("");
      setBAuthor("");
      setTimeout(() => setBlogSuccess(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError("");
    setPassSuccess("");
    if (newPass.trim().length < 4) {
      setPassError("Password must be at least 4 characters.");
      return;
    }
    const success = await onChangePassword(newPass.trim());
    if (success) {
      setPassSuccess("Password updated successfully!");
      setNewPass("");
    } else {
      setPassError("Error updating password.");
    }
  };

  const handleDatabaseImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError("");
    setImportSuccess("");
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        const success = await onImportDatabase(json);
        if (success) {
          setImportSuccess("Database backup restored successfully! Reloading contents...");
        } else {
          setImportError("Import failed. Verify the backup file JSON schema.");
        }
      } catch (err) {
        setImportError("Invalid JSON file formatting.");
      }
    };
    reader.readAsText(file);
  };

  // Login view if not authorized
  if (!adminToken) {
    return (
      <div className="max-w-md mx-auto my-12" id="admin-login-box">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#1c1c1e] rounded-2xl border border-zinc-800 shadow-xl overflow-hidden p-6 md:p-8 space-y-6"
        >
          <div className="text-center space-y-2">
            <div className="inline-flex p-3 rounded-full bg-red-950/40 border border-red-900/50 text-red-500 mb-2">
              <Lock size={28} />
            </div>
            <h2 className="text-2xl font-bold text-white">Administrator Access</h2>
            <p className="text-xs text-zinc-400">
              Please provide the control panel password to unlock administration tools.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Admin Password
              </label>
              <input
                type="password"
                placeholder="Enter password..."
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-red-500 transition-colors"
                required
              />
            </div>

            {loginError && (
              <div className="flex items-center gap-2 p-3 bg-red-950/20 border border-red-900/30 rounded-lg text-xs text-red-400">
                <AlertCircle size={14} className="flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            {isDefaultPassword && (
              <div className="p-3 bg-amber-950/20 border border-amber-900/30 rounded-lg text-[11px] text-amber-400 leading-relaxed">
                ℹ️ <strong>Developer Hint:</strong> The default administrator password is <code className="bg-zinc-800 px-1 rounded text-white">admin123</code>. You can change this below once logged in.
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-semibold rounded-lg text-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              {loading ? "Authorizing..." : "Unlock Dashboard"}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-8" id="admin-panel-root">
      {/* Top Banner Dashboard */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Settings className="text-red-500" />
            Adzo Administrator Panel
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Publish custom content, edit video collections, view logs, and configure system databases.
          </p>
        </div>
        
        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-red-950/30 hover:text-red-400 text-zinc-300 rounded-lg text-xs font-semibold border border-zinc-700/50 transition-all cursor-pointer self-start"
          id="admin-logout-btn"
        >
          <LogOut size={13} />
          Lock Dashboard
        </button>
      </div>

      {/* Main Admin layout with sub tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sub-navigation column */}
        <div className="lg:col-span-3 space-y-2">
          <button
            onClick={() => setActiveTab("videos")}
            className={`w-full flex items-center justify-between p-3.5 rounded-xl text-xs font-bold transition-all text-left border ${
              activeTab === "videos" 
                ? "bg-red-950/40 border-red-900/60 text-red-500" 
                : "bg-[#1c1c1e] border-zinc-800 text-zinc-400 hover:bg-zinc-800/40 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Film size={15} />
              Manage Videos ({videos.length})
            </span>
            <ChevronRight size={14} />
          </button>

          <button
            onClick={() => setActiveTab("add-video")}
            className={`w-full flex items-center justify-between p-3.5 rounded-xl text-xs font-bold transition-all text-left border ${
              activeTab === "add-video" 
                ? "bg-red-950/40 border-red-900/60 text-red-500" 
                : "bg-[#1c1c1e] border-zinc-800 text-zinc-400 hover:bg-zinc-800/40 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Plus size={15} />
              Post New Video
            </span>
            <ChevronRight size={14} />
          </button>

          <button
            onClick={() => setActiveTab("blogs")}
            className={`w-full flex items-center justify-between p-3.5 rounded-xl text-xs font-bold transition-all text-left border ${
              activeTab === "blogs" 
                ? "bg-red-950/40 border-red-900/60 text-red-500" 
                : "bg-[#1c1c1e] border-zinc-800 text-zinc-400 hover:bg-zinc-800/40 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <BookOpen size={15} />
              Publications & Blogs ({blogs.length})
            </span>
            <ChevronRight size={14} />
          </button>

          <button
            onClick={() => setActiveTab("n8n")}
            className={`w-full flex items-center justify-between p-3.5 rounded-xl text-xs font-bold transition-all text-left border ${
              activeTab === "n8n" 
                ? "bg-red-950/40 border-red-900/60 text-red-500" 
                : "bg-[#1c1c1e] border-zinc-800 text-zinc-400 hover:bg-zinc-800/40 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Server size={15} />
              n8n Automation
            </span>
            <ChevronRight size={14} />
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`w-full flex items-center justify-between p-3.5 rounded-xl text-xs font-bold transition-all text-left border ${
              activeTab === "settings" 
                ? "bg-red-950/40 border-red-900/60 text-red-500" 
                : "bg-[#1c1c1e] border-zinc-800 text-zinc-400 hover:bg-zinc-800/40 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Settings size={15} />
              Security & JSON Backups
            </span>
            <ChevronRight size={14} />
          </button>

          {isDefaultPassword && (
            <div className="p-4 bg-amber-950/15 border border-amber-900/30 rounded-xl space-y-1">
              <p className="text-[11px] font-semibold text-amber-400 flex items-center gap-1.5">
                <AlertCircle size={13} />
                Insecure default password!
              </p>
              <p className="text-[10px] text-amber-300/80 leading-relaxed">
                Your admin password is still "admin123". Go to "Security & JSON Backups" to set a custom key.
              </p>
            </div>
          )}
        </div>

        {/* Content column */}
        <div className="lg:col-span-9 bg-[#1c1c1e] rounded-2xl border border-zinc-800/80 p-6 md:p-8" id="admin-tab-content">
          
          {/* TAB 1: MANAGE VIDEOS */}
          {activeTab === "videos" && (
            <div className="space-y-6" id="admin-tab-manage-videos">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800/60">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Film size={18} className="text-red-500" />
                  Video Library Collection
                </h3>
                <span className="text-xs font-mono text-zinc-500">{videos.length} videos logged</span>
              </div>

              {videos.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 text-sm">
                  No videos exist in your database. Click "Post New Video" to seed content.
                </div>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                  {videos.map((video) => (
                    <div 
                      key={video.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700/60 transition-colors"
                      id={`admin-video-row-${video.id}`}
                    >
                      <div className="flex gap-3.5 min-w-0">
                        <img 
                          src={video.thumbnailUrl} 
                          alt={video.title} 
                          referrerPolicy="no-referrer"
                          className="w-20 h-12 object-cover rounded-md border border-zinc-800 flex-shrink-0 bg-black"
                        />
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-white truncate">{video.title}</h4>
                          <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-2 truncate">
                            <span className="text-red-500 font-semibold">{video.category}</span>
                            <span>•</span>
                            <span>{video.creator}</span>
                            <span>•</span>
                            <span>{video.duration}</span>
                          </p>
                          <p className="text-[10px] text-zinc-500 font-mono mt-1 truncate">ID: {video.id}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                        <button
                          onClick={() => setEditingVideo(video)}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-md text-xs font-medium border border-zinc-700/40 transition-colors cursor-pointer"
                        >
                          <Edit2 size={12} />
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete "${video.title}"?`)) {
                              onDeleteVideo(video.id);
                            }
                          }}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-red-950/20 hover:bg-red-900/30 text-red-400 hover:text-red-300 border border-red-900/30 rounded-md text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Trash2 size={12} />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: POST NEW VIDEO */}
          {activeTab === "add-video" && (
            <div className="space-y-6" id="admin-tab-post-video">
              <div className="pb-3 border-b border-zinc-800/60">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Plus size={18} className="text-red-500" />
                  Post a New Video
                </h3>
                <p className="text-xs text-zinc-400 mt-1">Fill out information to instantly publish a video stream.</p>
              </div>

              <form onSubmit={handleAddVideoSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Video Title <strong className="text-red-500">*</strong>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Inception Sequel Trailer"
                    value={vTitle}
                    onChange={(e) => setVTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Video Source Link (URL / YouTube embed) <strong className="text-red-500">*</strong>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. https://www.youtube.com/embed/S_T1gU8_M-A"
                    value={vUrl}
                    onChange={(e) => setVUrl(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Thumbnail Image URL
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. https://images.unsplash.com/... (optional)"
                    value={vThumb}
                    onChange={(e) => setVThumb(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Video Length / Duration
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 2h 15m or 10m 45s"
                    value={vDuration}
                    onChange={(e) => setVDuration(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Director / Creator
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Christopher Nolan"
                    value={vCreator}
                    onChange={(e) => setVCreator(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Video Category
                  </label>
                  <select
                    value={vCategory}
                    onChange={(e) => setVCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-red-500 transition-colors"
                  >
                    <option value="Trending">Trending</option>
                    <option value="Popular">Popular</option>
                    <option value="Following">Following</option>
                    <option value="Playlist">Playlist</option>
                    <option value="Action">Action</option>
                    <option value="Thriller">Thriller</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Stream Description
                  </label>
                  <textarea
                    placeholder="Enter short description about this movie stream..."
                    value={vDesc}
                    onChange={(e) => setVDesc(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-red-500 transition-colors resize-none"
                  ></textarea>
                </div>

                {videoSuccess && (
                  <div className="md:col-span-2 flex items-center gap-2 p-3 bg-green-950/20 border border-green-900/30 text-green-400 rounded-lg text-xs">
                    <Check size={14} />
                    <span>{videoSuccess}</span>
                  </div>
                )}

                <div className="md:col-span-2 pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Publish Stream Video
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: MANAGE BLOGS */}
          {activeTab === "blogs" && (
            <div className="space-y-6" id="admin-tab-manage-blogs">
              <div className="pb-3 border-b border-zinc-800/60">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <BookOpen size={18} className="text-red-500" />
                  Post & Manage Articles
                </h3>
                <p className="text-xs text-zinc-400 mt-1">Publish news updates, n8n manuals, or blog logs for users.</p>
              </div>

              {/* Add Blog Form */}
              <form onSubmit={handleAddBlogSubmit} className="p-5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-4">
                <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Publish New Blog</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-1">
                      Article Title
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Unleashing n8n automation for streaming"
                      value={bTitle}
                      onChange={(e) => setBTitle(e.target.value)}
                      className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-1">
                      Cover Image URL
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. https://images.unsplash.com/..."
                      value={bCover}
                      onChange={(e) => setBCover(e.target.value)}
                      className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-1">
                      Author Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Admin Writer"
                      value={bAuthor}
                      onChange={(e) => setBAuthor(e.target.value)}
                      className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-semibold text-zinc-400 uppercase mb-1">
                      Content Body
                    </label>
                    <textarea
                      required
                      placeholder="Write blog body content..."
                      value={bContent}
                      onChange={(e) => setBContent(e.target.value)}
                      rows={4}
                      className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-red-500 resize-none"
                    ></textarea>
                  </div>
                </div>

                {blogSuccess && (
                  <div className="flex items-center gap-2 p-2.5 bg-green-950/20 border border-green-900/30 text-green-400 rounded-lg text-xs">
                    <Check size={14} />
                    <span>{blogSuccess}</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Publish Article
                  </button>
                </div>
              </form>

              {/* List existing blogs */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Active blogs ({blogs.length})</h4>
                {blogs.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-6 border border-dashed border-zinc-800 rounded-lg">
                    No articles currently published.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {blogs.map(blog => (
                      <div 
                        key={blog.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700/60 transition-colors"
                        id={`admin-blog-row-${blog.id}`}
                      >
                        <div className="flex gap-3.5 min-w-0">
                          <img 
                            src={blog.coverUrl} 
                            alt={blog.title} 
                            referrerPolicy="no-referrer"
                            className="w-20 h-12 object-cover rounded-md border border-zinc-800 flex-shrink-0 bg-black"
                          />
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-white truncate">{blog.title}</h4>
                            <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-2 truncate">
                              <span>By {blog.author}</span>
                              <span>•</span>
                              <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
                            </p>
                            <p className="text-[10px] text-zinc-500 font-mono mt-1 truncate">ID: {blog.id}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                          <button
                            onClick={() => setEditingBlog(blog)}
                            className="flex items-center gap-1 px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-md text-xs font-medium border border-zinc-700/40 transition-colors cursor-pointer"
                          >
                            <Edit2 size={12} />
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete "${blog.title}"?`)) {
                                onDeleteBlog(blog.id);
                              }
                            }}
                            className="flex items-center gap-1 px-2.5 py-1.5 bg-red-950/20 hover:bg-red-900/30 text-red-400 hover:text-red-300 border border-red-900/30 rounded-md text-xs font-medium transition-colors cursor-pointer"
                          >
                            <Trash2 size={12} />
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: N8N AUTOMATION */}
          {activeTab === "n8n" && (
            <N8nSection
              apiKeys={apiKeys}
              adminToken={adminToken}
              onGenerateKey={onGenerateKey}
              onDeleteKey={onDeleteKey}
              isDefaultPassword={isDefaultPassword}
            />
          )}

          {/* TAB 4: SECURITY & JSON BACKUPS */}
          {activeTab === "settings" && (
            <div className="space-y-8" id="admin-tab-settings">
              {/* Reset Password Card */}
              <div className="space-y-4">
                <div className="pb-3 border-b border-zinc-800/60">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <KeyRound size={16} className="text-red-500" />
                    Change Admin Password
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">Protect your administrative console by setting a custom password.</p>
                </div>

                <form onSubmit={handleChangePasswordSubmit} className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <input
                      type="password"
                      required
                      placeholder="Enter new secure password..."
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-red-500 transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Update Password
                  </button>
                </form>

                {passSuccess && (
                  <div className="flex items-center gap-2 p-2.5 bg-green-950/20 border border-green-900/30 text-green-400 rounded-lg text-xs">
                    <Check size={14} />
                    <span>{passSuccess}</span>
                  </div>
                )}
                {passError && (
                  <div className="flex items-center gap-2 p-2.5 bg-red-950/20 border border-red-900/30 text-red-400 rounded-lg text-xs">
                    <AlertCircle size={14} />
                    <span>{passError}</span>
                  </div>
                )}
              </div>

              {/* Database Import/Export Card */}
              <div className="space-y-4 pt-4 border-t border-zinc-800/60">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Download size={16} className="text-red-500" />
                    JSON File Database Backup
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Export your database to a local JSON file or import a previous backup. This allows you to retain database changes across ephemeral hosting environments like Vercel.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Export Box */}
                  <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 text-center space-y-3">
                    <Download className="mx-auto text-zinc-500" size={24} />
                    <div>
                      <h4 className="text-xs font-bold text-white">Export Database</h4>
                      <p className="text-[10px] text-zinc-500 mt-0.5">Download current state of movies, keys, and blogs as database.json</p>
                    </div>
                    <a
                      href={`/api/database/export?token=${adminToken}`}
                      download="database.json"
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      <Download size={13} />
                      Download Backup
                    </a>
                  </div>

                  {/* Import Box */}
                  <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 text-center space-y-3">
                    <Upload className="mx-auto text-zinc-500" size={24} />
                    <div>
                      <h4 className="text-xs font-bold text-white">Import Database</h4>
                      <p className="text-[10px] text-zinc-500 mt-0.5">Restore prior settings from a backed-up database.json file</p>
                    </div>
                    <label className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-950/40 hover:bg-red-900/30 border border-red-900/30 text-red-400 hover:text-red-300 text-xs font-bold rounded-lg transition-colors cursor-pointer">
                      <Upload size={13} />
                      Upload Backup File
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleDatabaseImport}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {importSuccess && (
                  <div className="flex items-center gap-2 p-2.5 bg-green-950/20 border border-green-900/30 text-green-400 rounded-lg text-xs">
                    <Check size={14} />
                    <span>{importSuccess}</span>
                  </div>
                )}
                {importError && (
                  <div className="flex items-center gap-2 p-2.5 bg-red-950/20 border border-red-900/30 text-red-400 rounded-lg text-xs">
                    <AlertCircle size={14} />
                    <span>{importError}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* EDIT VIDEO MODAL */}
      <AnimatePresence>
        {editingVideo && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditingVideo(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl rounded-2xl bg-[#1c1c1e] border border-zinc-800 p-6 md:p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <h3 className="text-lg font-bold text-white border-b border-zinc-800 pb-3 mb-5">
                Edit Stream Details: {editingVideo.title}
              </h3>

              <form onSubmit={handleEditVideoSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                      Video Title
                    </label>
                    <input
                      type="text"
                      required
                      value={editingVideo.title}
                      onChange={(e) => setEditingVideo({ ...editingVideo, title: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                      Video Source URL / Embed
                    </label>
                    <input
                      type="text"
                      required
                      value={editingVideo.videoUrl}
                      onChange={(e) => setEditingVideo({ ...editingVideo, videoUrl: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                      Thumbnail Cover URL
                    </label>
                    <input
                      type="text"
                      value={editingVideo.thumbnailUrl}
                      onChange={(e) => setEditingVideo({ ...editingVideo, thumbnailUrl: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                      Duration / Length
                    </label>
                    <input
                      type="text"
                      value={editingVideo.duration}
                      onChange={(e) => setEditingVideo({ ...editingVideo, duration: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                      Director / Creator
                    </label>
                    <input
                      type="text"
                      value={editingVideo.creator}
                      onChange={(e) => setEditingVideo({ ...editingVideo, creator: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                      Category
                    </label>
                    <select
                      value={editingVideo.category}
                      onChange={(e) => setEditingVideo({ ...editingVideo, category: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                    >
                      <option value="Trending">Trending</option>
                      <option value="Popular">Popular</option>
                      <option value="Following">Following</option>
                      <option value="Playlist">Playlist</option>
                      <option value="Action">Action</option>
                      <option value="Thriller">Thriller</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                      Description Summary
                    </label>
                    <textarea
                      value={editingVideo.description}
                      onChange={(e) => setEditingVideo({ ...editingVideo, description: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white resize-none"
                    ></textarea>
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setEditingVideo(null)}
                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {editingBlog && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditingBlog(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl rounded-2xl bg-[#1c1c1e] border border-zinc-800 p-6 md:p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <h3 className="text-lg font-bold text-white border-b border-zinc-800 pb-3 mb-5">
                Edit Article Details: {editingBlog.title}
              </h3>

              <form onSubmit={handleEditBlogSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                      Article Title
                    </label>
                    <input
                      type="text"
                      required
                      value={editingBlog.title}
                      onChange={(e) => setEditingBlog({ ...editingBlog, title: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                      Cover Image URL
                    </label>
                    <input
                      type="text"
                      value={editingBlog.coverUrl}
                      onChange={(e) => setEditingBlog({ ...editingBlog, coverUrl: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                      Author Name
                    </label>
                    <input
                      type="text"
                      value={editingBlog.author}
                      onChange={(e) => setEditingBlog({ ...editingBlog, author: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                      Content Body
                    </label>
                    <textarea
                      required
                      value={editingBlog.content}
                      onChange={(e) => setEditingBlog({ ...editingBlog, content: e.target.value })}
                      rows={6}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white resize-none animate-none"
                    ></textarea>
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setEditingBlog(null)}
                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
