import React, { useState, useEffect } from "react";
import { 
  Play, TrendingUp, Users, Tv, BookOpen, Server, Lock, Search, 
  Bell, ChevronLeft, ChevronRight, User, Eye, Clock, Plus, Star, Info, Menu, X
} from "lucide-react";
import { Video, Blog, ApiKey, DatabaseState } from "./types";
import VideoPlayerModal from "./components/VideoPlayerModal";
import BlogSection from "./components/BlogSection";
import N8nSection from "./components/N8nSection";
import AdminPanel from "./components/AdminPanel";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Navigation & UI state
  const [activeTab, setActiveTab] = useState<string>("browse");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  
  // Data State
  const [videos, setVideos] = useState<Video[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [isDefaultPassword, setIsDefaultPassword] = useState(true);
  
  // Admin Authorization Session State
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    return localStorage.getItem("adzo_admin_token");
  });

  // Selected Video Player State
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  // Initial Fetch Database State
  const fetchDatabase = async () => {
    try {
      const res = await fetch("/api/database");
      const data = await res.json();
      setVideos(data.videos || []);
      setBlogs(data.blogs || []);
      setIsDefaultPassword(data.isDefaultPassword);
    } catch (err) {
      console.error("Error fetching database:", err);
    }
  };

  // Fetch API keys only if admin is authorized
  const fetchApiKeys = async (token: string) => {
    try {
      const res = await fetch("/api/admin/keys", {
        headers: {
          Authorization: token
        }
      });
      if (res.ok) {
        const data = await res.json();
        setApiKeys(data || []);
      }
    } catch (err) {
      console.error("Error fetching keys:", err);
    }
  };

  useEffect(() => {
    fetchDatabase();
  }, []);

  useEffect(() => {
    if (adminToken) {
      fetchApiKeys(adminToken);
    } else {
      setApiKeys([]);
    }
  }, [adminToken]);

  // --- ACTIONS ---

  // Admin Logins
  const handleLogin = async (password: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (data.success && data.token) {
        setAdminToken(data.token);
        localStorage.setItem("adzo_admin_token", data.token);
        fetchApiKeys(data.token);
        fetchDatabase(); // reload password status
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Admin Logouts
  const handleLogout = () => {
    setAdminToken(null);
    localStorage.removeItem("adzo_admin_token");
    setApiKeys([]);
    fetchDatabase();
  };

  // Admin Password Altering
  const handleChangePassword = async (newPassword: string): Promise<boolean> => {
    if (!adminToken) return false;
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: adminToken
        },
        body: JSON.stringify({ newPassword })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.token) {
          setAdminToken(data.token);
          localStorage.setItem("adzo_admin_token", data.token);
          fetchDatabase();
          return true;
        }
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Admin Video Actions
  const handleAddVideo = async (newVideoData: Omit<Video, "id" | "views" | "createdAt">) => {
    if (!adminToken) return;
    try {
      const res = await fetch("/api/videos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: adminToken
        },
        body: JSON.stringify(newVideoData)
      });
      if (res.ok) {
        fetchDatabase();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateVideo = async (id: string, updatedFields: Partial<Video>) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/videos/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: adminToken
        },
        body: JSON.stringify(updatedFields)
      });
      if (res.ok) {
        fetchDatabase();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/videos/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: adminToken
        }
      });
      if (res.ok) {
        fetchDatabase();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin Blog Actions
  const handleAddBlog = async (newBlogData: Omit<Blog, "id" | "createdAt">) => {
    if (!adminToken) return;
    try {
      const res = await fetch("/api/blogs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: adminToken
        },
        body: JSON.stringify(newBlogData)
      });
      if (res.ok) {
        fetchDatabase();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBlog = async (id: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/blogs/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: adminToken
        }
      });
      if (res.ok) {
        fetchDatabase();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateBlog = async (id: string, updatedFields: Partial<Blog>) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/blogs/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: adminToken
        },
        body: JSON.stringify(updatedFields)
      });
      if (res.ok) {
        fetchDatabase();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin n8n Keys Generation
  const handleGenerateKey = async (name: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch("/api/apikeys", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: adminToken
        },
        body: JSON.stringify({ name })
      });
      if (res.ok) {
        fetchApiKeys(adminToken);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteKey = async (id: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/apikeys/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: adminToken
        }
      });
      if (res.ok) {
        fetchApiKeys(adminToken);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Database Backup Import
  const handleImportDatabase = async (fullDb: DatabaseState): Promise<boolean> => {
    if (!adminToken) return false;
    try {
      const res = await fetch("/api/database/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: adminToken
        },
        body: JSON.stringify(fullDb)
      });
      if (res.ok) {
        fetchDatabase();
        fetchApiKeys(adminToken);
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // --- FILTERED DATA ---
  const filteredVideos = videos.filter((video) => {
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          video.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          video.creator.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === "browse") return matchesSearch;
    if (activeTab === "trending") return matchesSearch && video.category === "Trending";
    if (activeTab === "following") return matchesSearch && video.category === "Following";
    if (activeTab === "playlist") return matchesSearch && video.category === "Playlist";
    if (activeTab === "your-videos") return matchesSearch && video.creator.toLowerCase().includes("admin") || video.id.startsWith("v_n8n");
    return matchesSearch;
  });

  // Featured video for the hero banner (the absolute first video or video matching a criterion)
  const featuredVideo = videos.find(v => v.title === "The Pale Blue Eye") || videos[0];

  return (
    <div className="min-h-screen bg-[#141414] text-zinc-100 font-sans flex overflow-hidden selection:bg-red-600 selection:text-white" id="main-app-shell">
      
      {/* LEFT SIDEBAR (Desktop) */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#0c0c0d] border-r border-zinc-900 flex-shrink-0" id="desktop-sidebar">
        {/* Brand Header */}
        <div className="p-6 pb-2" id="sidebar-brand">
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-red-600 text-white font-black text-lg tracking-wider shadow-[0_0_12px_rgba(229,9,20,0.4)]">
              S
            </span>
            <div className="leading-tight">
              <span className="font-extrabold text-lg text-white">Adzo</span>
              <span className="text-red-500 font-black text-xs block -mt-1 tracking-widest uppercase">STREAM</span>
            </div>
          </div>
        </div>

        {/* Navigation Categories */}
        <div className="flex-1 px-4 py-6 space-y-7 overflow-y-auto custom-scrollbar" id="sidebar-nav">
          <div className="space-y-1.5">
            <h4 className="px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">News Feed</h4>
            <nav className="space-y-1">
              <button
                onClick={() => { setActiveTab("browse"); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left ${
                  activeTab === "browse" 
                    ? "bg-red-600 text-white shadow-lg shadow-red-600/10" 
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                }`}
              >
                <Play size={15} />
                Browse
              </button>

              <button
                onClick={() => { setActiveTab("trending"); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left ${
                  activeTab === "trending" 
                    ? "bg-red-600 text-white shadow-lg shadow-red-600/10" 
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                }`}
              >
                <TrendingUp size={15} />
                Trending
              </button>

              <button
                onClick={() => { setActiveTab("following"); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left ${
                  activeTab === "following" 
                    ? "bg-red-600 text-white shadow-lg shadow-red-600/10" 
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                }`}
              >
                <Users size={15} />
                Following
              </button>

              <button
                onClick={() => { setActiveTab("your-videos"); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left ${
                  activeTab === "your-videos" 
                    ? "bg-red-600 text-white shadow-lg shadow-red-600/10" 
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                }`}
              >
                <Tv size={15} />
                Your Videos
              </button>

              <button
                onClick={() => { setActiveTab("playlist"); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left ${
                  activeTab === "playlist" 
                    ? "bg-red-600 text-white shadow-lg shadow-red-600/10" 
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                }`}
              >
                <Plus size={15} />
                Playlist
              </button>
            </nav>
          </div>

          {/* Core Content Streams */}
          <div className="space-y-1.5">
            <h4 className="px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Integrations</h4>
            <nav className="space-y-1">
              <button
                onClick={() => { setActiveTab("blogs"); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left ${
                  activeTab === "blogs" 
                    ? "bg-red-600 text-white shadow-lg" 
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                }`}
              >
                <BookOpen size={15} />
                Publications & Blogs
              </button>

              <button
                onClick={() => { setActiveTab("n8n"); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left ${
                  activeTab === "n8n" 
                    ? "bg-red-600 text-white shadow-lg" 
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                }`}
              >
                <Server size={15} />
                n8n Automation
              </button>
            </nav>
          </div>

          {/* Social Following List matching image precisely */}
          <div className="space-y-2.5">
            <h4 className="px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Following</h4>
            <div className="space-y-2" id="sidebar-creators">
              {[
                { name: "Robert", active: true, image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100" },
                { name: "Mark_B", active: false, image: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100" },
                { name: "Vikus_J", active: true, image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100" },
                { name: "Alessandra_B", active: true, image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100" },
                { name: "Janelle_R", active: false, image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100" }
              ].map((creator, idx) => (
                <div key={idx} className="flex items-center justify-between px-3 py-1 group cursor-pointer hover:bg-zinc-900/40 rounded-lg transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative flex-shrink-0">
                      <img 
                        src={creator.image} 
                        alt={creator.name} 
                        className="w-6 h-6 rounded-full object-cover border border-zinc-800"
                        referrerPolicy="no-referrer"
                      />
                      {creator.active && (
                        <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-green-500 border border-[#0c0c0d]" />
                      )}
                    </div>
                    <span className="text-xs text-zinc-400 group-hover:text-white font-medium truncate">{creator.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Admin Portal Gateway at bottom of sidebar */}
        <div className="p-4 border-t border-zinc-900 bg-zinc-950/40" id="sidebar-footer">
          <button
            onClick={() => { setActiveTab("admin"); setMobileMenuOpen(false); }}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all border ${
              activeTab === "admin"
                ? "bg-red-950/40 border-red-900/60 text-red-500"
                : "bg-zinc-900 border-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-850"
            }`}
          >
            <Lock size={13} />
            Admin Panel
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER & MOBILE SIDEBAR NAVIGATION */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 bg-black/90 backdrop-blur-sm lg:hidden flex" id="mobile-menu-overlay">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              className="w-72 bg-[#0c0c0d] h-full flex flex-col p-6 border-r border-zinc-900"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close and Brand */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-red-600 text-white font-black text-lg shadow-[0_0_12px_rgba(229,9,20,0.4)]">
                    S
                  </span>
                  <span className="font-extrabold text-lg text-white">Adzo Stream</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="text-zinc-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              {/* Navigation lists */}
              <div className="flex-1 space-y-6 overflow-y-auto pr-2">
                <div className="space-y-1">
                  <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 px-1">News Feed</h4>
                  {["browse", "trending", "following", "your-videos", "playlist"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => { setActiveTab(tab); setMobileMenuOpen(false); }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold capitalize text-left ${
                        activeTab === tab ? "bg-red-600 text-white" : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                      }`}
                    >
                      {tab === "browse" && <Play size={14} />}
                      {tab === "trending" && <TrendingUp size={14} />}
                      {tab === "following" && <Users size={14} />}
                      {tab === "your-videos" && <Tv size={14} />}
                      {tab === "playlist" && <Plus size={14} />}
                      {tab.replace("-", " ")}
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 px-1">Integrations</h4>
                  <button
                    onClick={() => { setActiveTab("blogs"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold text-left ${
                      activeTab === "blogs" ? "bg-red-600 text-white" : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                    }`}
                  >
                    <BookOpen size={14} />
                    Publications & Blogs
                  </button>
                  <button
                    onClick={() => { setActiveTab("n8n"); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold text-left ${
                      activeTab === "n8n" ? "bg-red-600 text-white" : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                    }`}
                  >
                    <Server size={14} />
                    n8n Automation
                  </button>
                </div>
              </div>

              {/* Admin Panel Button */}
              <div className="mt-auto pt-4 border-t border-zinc-900">
                <button
                  onClick={() => { setActiveTab("admin"); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all border ${
                    activeTab === "admin"
                      ? "bg-red-950/40 border-red-900/60 text-red-500"
                      : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                  }`}
                >
                  <Lock size={13} />
                  Admin Panel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* RIGHT MAIN CONTENT SECTION */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-[#141414]" id="main-content-scroll">
        
        {/* TOP BAR / NAVIGATION HEADER */}
        <header className="sticky top-0 z-30 h-16 bg-[#141414]/90 backdrop-blur-md border-b border-zinc-900/40 px-6 flex items-center justify-between gap-4" id="main-header">
          {/* Mobile hamburger button */}
          <div className="flex items-center gap-3 lg:hidden">
            <button onClick={() => setMobileMenuOpen(true)} className="p-1.5 text-zinc-400 hover:text-white cursor-pointer">
              <Menu size={22} />
            </button>
            <div className="flex items-center gap-1.5">
              <span className="w-6 h-6 rounded bg-red-600 text-white font-black text-center text-sm leading-6">S</span>
              <span className="font-extrabold text-sm text-white">Adzo</span>
            </div>
          </div>

          {/* Simple back / forward history indicators (decorative, styled like the image) */}
          <div className="hidden lg:flex items-center gap-2">
            <button className="p-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-500 cursor-not-allowed">
              <ChevronLeft size={16} />
            </button>
            <button className="p-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-500 cursor-not-allowed">
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Right actions: Search, notification, avatar */}
          <div className="flex items-center gap-4 ml-auto" id="header-right-actions">
            
            {/* Search Input Box */}
            <div className="relative max-w-xs md:w-64" id="search-container">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={15} />
              <input
                type="text"
                placeholder="Search everything..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 bg-zinc-900/60 border border-zinc-800 rounded-full text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500 focus:bg-zinc-900 transition-all"
              />
            </div>

            {/* Notifications Alert Bell */}
            <div className="relative">
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-full bg-zinc-900/40 border border-zinc-800/80 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <Bell size={16} />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-xl bg-[#1c1c1e] border border-zinc-800 shadow-2xl p-4 space-y-3 z-50 text-xs">
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                      <span className="font-bold text-white">Notifications</span>
                      <button onClick={() => setNotificationsOpen(false)} className="text-zinc-500 hover:text-white">Close</button>
                    </div>
                    <div className="space-y-2.5 max-h-[200px] overflow-y-auto">
                      <div className="p-2 bg-zinc-900 rounded-lg">
                        <p className="font-bold text-white">n8n system connected</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">Webhook is listening for incoming video updates.</p>
                      </div>
                      <div className="p-2 bg-zinc-900 rounded-lg">
                        <p className="font-bold text-white">Default password check</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">Ensure you change the database password in admin portal.</p>
                      </div>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* User Profile Avatar */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-zinc-800 overflow-hidden border border-zinc-700/60 flex items-center justify-center text-zinc-300">
                <img 
                  src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100" 
                  alt="Avatar" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </header>

        {/* INNER CONTENT SCROLL CONTAINER */}
        <div className="p-6 md:p-8 space-y-8 flex-1" id="inner-view-container">
          
          {/* VIEW: BROWSE (DEFAULT NETFLIX HOME SCREEN DESIGN) */}
          {activeTab === "browse" && (
            <div className="space-y-8" id="browse-viewport">
              
              {/* HERO FEATURED BANNER */}
              {featuredVideo && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative aspect-[21/9] md:aspect-[24/10] rounded-2xl overflow-hidden border border-zinc-900 shadow-2xl bg-zinc-950 group"
                  id="hero-featured-banner"
                >
                  {/* Background Cover Poster */}
                  <img
                    src={featuredVideo.thumbnailUrl}
                    alt={featuredVideo.title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-101 transition-transform duration-[4000ms]"
                  />
                  {/* Backdrop Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-black via-black/50 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />

                  {/* Text Details Overlay */}
                  <div className="absolute inset-y-0 left-0 flex flex-col justify-center p-6 md:p-12 max-w-lg md:max-w-xl z-10 space-y-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2.5 py-0.5 bg-red-600 text-white font-bold rounded text-[10px] tracking-wider uppercase flex items-center gap-1">
                        <Star size={10} fill="white" />
                        Live
                      </span>
                      <span className="text-zinc-300 text-xs font-semibold flex items-center gap-1">
                        ⭐ 7.8 Rating
                      </span>
                      <span className="text-zinc-400 text-xs font-semibold">•</span>
                      <span className="text-zinc-300 text-xs font-semibold">English</span>
                    </div>

                    <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight" id="hero-title">
                      {featuredVideo.title}
                    </h1>

                    <p className="text-xs md:text-sm text-zinc-300 leading-relaxed line-clamp-3 select-none">
                      {featuredVideo.description || "No movie description has been provided for this title. Explore directors, cast, and trailers inside the platform."}
                    </p>

                    <div className="flex items-center gap-3 pt-2">
                      <button
                        onClick={() => setSelectedVideo(featuredVideo)}
                        className="flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-xs tracking-wider transition-all cursor-pointer shadow-[0_4px_12px_rgba(229,9,20,0.3)] transform hover:-translate-y-0.5"
                        id="watch-hero-btn"
                      >
                        <Play size={13} fill="currentColor" />
                        Watch Now
                      </button>
                      <button
                        onClick={() => setSelectedVideo(featuredVideo)}
                        className="flex items-center gap-1.5 px-4 py-2.5 bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white font-bold rounded-lg text-xs tracking-wider transition-all cursor-pointer"
                      >
                        <Info size={13} />
                        Details
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* HORIZONTAL CONTINUOUS CAROUSEL SLIDER (CONTINUE WATCHING) */}
              <div className="space-y-4" id="carousel-section">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      Continue Watching
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block animate-ping" />
                    </h3>
                    <p className="text-xs text-zinc-500">Pick up exactly where you left off on top cinematic pieces.</p>
                  </div>
                  
                  {/* Decorative Slider controls similar to image */}
                  <div className="flex items-center gap-1">
                    <span className="w-6 h-0.5 bg-red-600 rounded" />
                    <span className="w-4 h-0.5 bg-zinc-800 rounded" />
                    <span className="w-2 h-0.5 bg-zinc-800 rounded" />
                  </div>
                </div>

                {/* Grid layout for slider */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="continue-watching-grid">
                  {videos.slice(0, 4).map((video) => (
                    <motion.div
                      key={video.id}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => setSelectedVideo(video)}
                      className="group cursor-pointer space-y-2 bg-[#1c1c1e] rounded-xl overflow-hidden border border-zinc-900 hover:border-zinc-800 hover:shadow-lg transition-all"
                      id={`slider-item-${video.id}`}
                    >
                      {/* Image Box */}
                      <div className="relative aspect-video overflow-hidden bg-zinc-900">
                        <img 
                          src={video.thumbnailUrl} 
                          alt={video.title} 
                          referrerPolicy="no-referrer"
                          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" 
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <span className="p-2 rounded-full bg-red-600 text-white shadow-lg">
                            <Play size={14} fill="white" />
                          </span>
                        </div>
                        {/* Play progress bar mock to reflect "continue watching" */}
                        <div className="absolute bottom-0 left-0 w-full h-1 bg-zinc-800">
                          <div className="h-full bg-red-600" style={{ width: `${Math.floor(Math.random() * 60) + 20}%` }} />
                        </div>
                      </div>

                      {/* Info details */}
                      <div className="p-3">
                        <h4 className="text-xs font-bold text-white group-hover:text-red-500 transition-colors truncate">{video.title}</h4>
                        <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-1">
                          <span className="truncate max-w-[70%]">{video.creator}</span>
                          <span className="font-mono text-[9px] text-zinc-400 bg-zinc-800 px-1 py-0.2 rounded">{video.duration}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* CORE BROWSE GRID */}
              <div className="space-y-4 pt-4 border-t border-zinc-900">
                <div>
                  <h3 className="text-lg font-bold text-white">Explore All Releases</h3>
                  <p className="text-xs text-zinc-500">Discover all streams including custom entries and n8n automated feeds.</p>
                </div>

                {filteredVideos.length === 0 ? (
                  <div className="text-center py-16 text-zinc-500 text-xs border border-dashed border-zinc-800 rounded-xl">
                    No matching videos found. Modify your search query.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4" id="main-video-grid">
                    {filteredVideos.map((video) => (
                      <motion.div
                        key={video.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileHover={{ y: -3 }}
                        onClick={() => setSelectedVideo(video)}
                        className="group cursor-pointer bg-[#1c1c1e] rounded-xl overflow-hidden border border-zinc-900/80 hover:border-zinc-800/80 transition-all flex flex-col h-full"
                        id={`explore-card-${video.id}`}
                      >
                        {/* Thumbnail image with tag overlay */}
                        <div className="relative aspect-video bg-zinc-900 overflow-hidden">
                          <img
                            src={video.thumbnailUrl}
                            alt={video.title}
                            referrerPolicy="no-referrer"
                            className="object-cover w-full h-full group-hover:scale-103 transition-transform"
                          />
                          <span className="absolute top-2 left-2 text-[8px] font-bold tracking-wider uppercase bg-black/65 text-red-500 px-2 py-0.5 rounded-full border border-red-900/30">
                            {video.category}
                          </span>
                        </div>

                        {/* Text summary info */}
                        <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
                          <div>
                            <h4 className="text-xs font-bold text-white group-hover:text-red-500 transition-colors line-clamp-1">
                              {video.title}
                            </h4>
                            <p className="text-[10px] text-zinc-500 mt-1 line-clamp-2 leading-relaxed">
                              {video.description || "No description provided."}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-zinc-800/50 flex items-center justify-between text-[9px] text-zinc-500">
                            <span className="truncate max-w-[65%]">{video.creator}</span>
                            <span className="flex items-center gap-0.5 flex-shrink-0 font-mono text-zinc-400">
                              <Eye size={8} />
                              {video.views ? video.views.toLocaleString() : 0}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW: TRENDING / FOLLOWING / PLAYLIST / YOUR VIDEOS */}
          {(activeTab === "trending" || activeTab === "following" || activeTab === "playlist" || activeTab === "your-videos") && (
            <div className="space-y-6" id="filtered-viewport">
              <div className="border-b border-zinc-900 pb-4">
                <h2 className="text-2xl font-extrabold text-white capitalize flex items-center gap-2">
                  {activeTab === "trending" && <TrendingUp className="text-red-500" />}
                  {activeTab === "following" && <Users className="text-red-500" />}
                  {activeTab === "playlist" && <Plus className="text-red-500" />}
                  {activeTab === "your-videos" && <Tv className="text-red-500" />}
                  {activeTab.replace("-", " ")}
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Viewing filtered results matching category criteria.
                </p>
              </div>

              {filteredVideos.length === 0 ? (
                <div className="text-center py-24 text-zinc-500 text-sm border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/20">
                  <Play size={36} className="mx-auto text-zinc-700 mb-3" />
                  <p className="font-bold text-white">No active streams in this category</p>
                  <p className="text-xs text-zinc-500 mt-1">Add items or post automation triggers to populate this stream list.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {filteredVideos.map((video) => (
                    <motion.div
                      key={video.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      whileHover={{ scale: 1.01 }}
                      onClick={() => setSelectedVideo(video)}
                      className="group cursor-pointer bg-[#1c1c1e] rounded-xl overflow-hidden border border-zinc-900 hover:border-zinc-800 transition-all"
                    >
                      <div className="relative aspect-video bg-zinc-900">
                        <img src={video.thumbnailUrl} alt={video.title} className="object-cover w-full h-full" referrerPolicy="no-referrer" />
                        <span className="absolute bottom-2 right-2 text-[9px] font-mono text-zinc-300 bg-black/70 px-1 py-0.2 rounded">
                          {video.duration}
                        </span>
                      </div>
                      <div className="p-3">
                        <h4 className="text-xs font-bold text-white group-hover:text-red-500 truncate">{video.title}</h4>
                        <p className="text-[10px] text-zinc-400 truncate mt-0.5">{video.creator}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: BLOGS SECTION */}
          {activeTab === "blogs" && (
            <BlogSection blogs={blogs} />
          )}

          {/* VIEW: N8N INTEGRATION MANUAL */}
          {activeTab === "n8n" && (
            <N8nSection
              apiKeys={apiKeys}
              adminToken={adminToken}
              onGenerateKey={handleGenerateKey}
              onDeleteKey={handleDeleteKey}
              isDefaultPassword={isDefaultPassword}
            />
          )}

          {/* VIEW: ADMIN PANEL */}
          {activeTab === "admin" && (
            <AdminPanel
              videos={videos}
              blogs={blogs}
              adminToken={adminToken}
              onLogin={handleLogin}
              onLogout={handleLogout}
              onChangePassword={handleChangePassword}
              onAddVideo={handleAddVideo}
              onUpdateVideo={handleUpdateVideo}
              onDeleteVideo={handleDeleteVideo}
              onAddBlog={handleAddBlog}
              onUpdateBlog={handleUpdateBlog}
              onDeleteBlog={handleDeleteBlog}
              onImportDatabase={handleImportDatabase}
              isDefaultPassword={isDefaultPassword}
              apiKeys={apiKeys}
              onGenerateKey={handleGenerateKey}
              onDeleteKey={handleDeleteKey}
            />
          )}
        </div>
      </main>

      {/* FLOATING DETAILED CINEMATIC VIDEO PLAYER MODAL */}
      <VideoPlayerModal
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />
    </div>
  );
}
