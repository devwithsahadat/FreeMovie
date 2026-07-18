import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { DatabaseState, Video, Blog, ApiKey } from "./src/types";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "database.json");

// Middleware to parse JSON bodies
app.use(express.json());

// Helper to write database
function saveDatabase(data: DatabaseState) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing database.json:", err);
  }
}

// Initial default database setup
const defaultDatabase: DatabaseState = {
  videos: [
    {
      id: "1",
      title: "The Pale Blue Eye",
      description: "A world-weary detective is hired to investigate the murder of a West Point cadet. Stymied by the cadets' code of silence, he enlists one of their own to help unravel the case — a young man the world would come to know as Edgar Allan Poe.",
      videoUrl: "https://www.youtube.com/embed/S_T1gU8_M-A",
      thumbnailUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1000&auto=format&fit=crop&q=80",
      duration: "2h 10m",
      category: "Trending",
      creator: "Scott Cooper",
      views: 124500,
      createdAt: new Date().toISOString()
    },
    {
      id: "2",
      title: "Avatar: The Way of Water",
      description: "Jake Sully lives with his newfound family formed on the extrasolar moon Pandora. Once a familiar threat returns to finish what was previously started, Jake must work with Neytiri and the army of the Na'vi race to protect their home.",
      videoUrl: "https://www.youtube.com/embed/d9MyW72ELq0",
      thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80",
      duration: "3h 12m",
      category: "Popular",
      creator: "James Cameron",
      views: 310200,
      createdAt: new Date().toISOString()
    },
    {
      id: "3",
      title: "Guardians of the Galaxy Vol. 3",
      description: "Still reeling from the loss of Gamora, Peter Quill rallies his team around him to defend the universe along with protecting one of their own. A mission that, if not completed successfully, could quite possibly lead to the end of the Guardians.",
      videoUrl: "https://www.youtube.com/embed/u3V5KDHRQvk",
      thumbnailUrl: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=800&auto=format&fit=crop&q=80",
      duration: "2h 30m",
      category: "Popular",
      creator: "James Gunn",
      views: 185400,
      createdAt: new Date().toISOString()
    },
    {
      id: "4",
      title: "Lord of the Rings: The Rings of Power",
      description: "Epic drama set thousands of years before the events of J.R.R. Tolkien's The Hobbit and The Lord of the Rings follows an ensemble cast of characters as they confront the re-emergence of evil in Middle-earth.",
      videoUrl: "https://www.youtube.com/embed/f2Cs-u4b6hI",
      thumbnailUrl: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=800&auto=format&fit=crop&q=80",
      duration: "1h 15m",
      category: "Trending",
      creator: "J.D. Payne",
      views: 94100,
      createdAt: new Date().toISOString()
    },
    {
      id: "5",
      title: "Black Panther: Wakanda Forever",
      description: "The people of Wakanda fight to protect their home from intervening world powers as they mourn the death of King T'Challa.",
      videoUrl: "https://www.youtube.com/embed/_Z3QKkl1WyM",
      thumbnailUrl: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=80",
      duration: "2h 41m",
      category: "Trending",
      creator: "Ryan Coogler",
      views: 220000,
      createdAt: new Date().toISOString()
    }
  ],
  blogs: [
    {
      id: "b1",
      title: "The Future of Automated Publishing with n8n and Adzo Stream",
      content: "Integrating workflow automation engines like n8n directly into your content delivery pipeline allows creators to automate video uploads, synchronize metadata, and instantly update streaming web-apps. By defining webhooks, you can automate ingestion from platforms like YouTube, Vimeo, or S3 buckets without writing manual code.",
      coverUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
      author: "Adzo Engineering",
      createdAt: new Date().toISOString()
    },
    {
      id: "b2",
      title: "Streamlining Cinematic Streaming Dashboards",
      content: "Modern user interfaces require cinematic imagery, smooth layout transitions, and high readability. When designing media player experiences, a dark canvas styled with bold crimson accents guides attention immediately to video content, mimicking the high-contrast aesthetic of theater halls.",
      coverUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&auto=format&fit=crop&q=80",
      author: "Design Lead",
      createdAt: new Date().toISOString()
    }
  ],
  apiKeys: [
    {
      id: "k1",
      name: "Default n8n Key",
      key: "n8n_sec_adzo_stream_default_key_99",
      createdAt: new Date().toISOString()
    }
  ],
  adminPasswordHash: "admin123" // Default password
};

// Helper to read database
function getDatabase(): DatabaseState {
  try {
    if (!fs.existsSync(DB_FILE)) {
      saveDatabase(defaultDatabase);
      return defaultDatabase;
    }
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    const data = JSON.parse(raw);
    // Ensure all arrays are present
    return {
      videos: data.videos || [],
      blogs: data.blogs || [],
      apiKeys: data.apiKeys || [],
      adminPasswordHash: data.adminPasswordHash || "admin123"
    };
  } catch (err) {
    console.error("Error reading database.json, using defaults:", err);
    return defaultDatabase;
  }
}

// Ensure database file is generated on startup
getDatabase();

// --- REST API ENDPOINTS ---

// GET /api/database -> Full db (without exposing full password hash, we return status of password)
app.get("/api/database", (req, res) => {
  const db = getDatabase();
  res.json({
    videos: db.videos,
    blogs: db.blogs,
    apiKeys: db.apiKeys.map(k => ({ id: k.id, name: k.name, createdAt: k.createdAt, key: k.key.substring(0, 8) + "..." })), // partially masked for safety on public fetch
    isDefaultPassword: db.adminPasswordHash === "admin123"
  });
});

// GET /api/admin/keys -> Return full API keys for authorized panel
app.get("/api/admin/keys", (req, res) => {
  const authHeader = req.headers.authorization;
  const db = getDatabase();
  
  if (!authHeader || authHeader !== db.adminPasswordHash) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  res.json(db.apiKeys);
});

// POST /api/auth/login
app.post("/api/auth/login", (req, res) => {
  const { password } = req.body;
  const db = getDatabase();
  if (password === db.adminPasswordHash) {
    res.json({ success: true, token: db.adminPasswordHash });
  } else {
    res.status(401).json({ success: false, error: "Incorrect password" });
  }
});

// POST /api/auth/change-password
app.post("/api/auth/change-password", (req, res) => {
  const authHeader = req.headers.authorization;
  const { newPassword } = req.body;
  const db = getDatabase();

  if (!authHeader || authHeader !== db.adminPasswordHash) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (!newPassword || newPassword.trim().length < 4) {
    return res.status(400).json({ error: "Password must be at least 4 characters long" });
  }

  db.adminPasswordHash = newPassword.trim();
  saveDatabase(db);
  res.json({ success: true, token: db.adminPasswordHash });
});

// --- VIDEO MANAGEMENT ---

// POST /api/videos
app.post("/api/videos", (req, res) => {
  const authHeader = req.headers.authorization;
  const db = getDatabase();

  if (!authHeader || authHeader !== db.adminPasswordHash) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { title, description, videoUrl, thumbnailUrl, duration, category, creator } = req.body;
  if (!title || !videoUrl) {
    return res.status(400).json({ error: "Title and Video URL are required" });
  }

  const newVideo: Video = {
    id: "v_" + Math.random().toString(36).substring(2, 11),
    title,
    description: description || "",
    videoUrl,
    thumbnailUrl: thumbnailUrl || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&auto=format&fit=crop&q=80",
    duration: duration || "10m",
    category: category || "Trending",
    creator: creator || "Creator",
    views: 0,
    createdAt: new Date().toISOString()
  };

  db.videos.unshift(newVideo);
  saveDatabase(db);
  res.json(newVideo);
});

// PUT /api/videos/:id
app.put("/api/videos/:id", (req, res) => {
  const authHeader = req.headers.authorization;
  const db = getDatabase();

  if (!authHeader || authHeader !== db.adminPasswordHash) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { id } = req.params;
  const index = db.videos.findIndex(v => v.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Video not found" });
  }

  const { title, description, videoUrl, thumbnailUrl, duration, category, creator } = req.body;
  
  db.videos[index] = {
    ...db.videos[index],
    title: title || db.videos[index].title,
    description: description !== undefined ? description : db.videos[index].description,
    videoUrl: videoUrl || db.videos[index].videoUrl,
    thumbnailUrl: thumbnailUrl || db.videos[index].thumbnailUrl,
    duration: duration || db.videos[index].duration,
    category: category || db.videos[index].category,
    creator: creator || db.videos[index].creator
  };

  saveDatabase(db);
  res.json(db.videos[index]);
});

// DELETE /api/videos/:id
app.delete("/api/videos/:id", (req, res) => {
  const authHeader = req.headers.authorization;
  const db = getDatabase();

  if (!authHeader || authHeader !== db.adminPasswordHash) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { id } = req.params;
  db.videos = db.videos.filter(v => v.id !== id);
  saveDatabase(db);
  res.json({ success: true });
});

// --- BLOG MANAGEMENT ---

// POST /api/blogs
app.post("/api/blogs", (req, res) => {
  const authHeader = req.headers.authorization;
  const db = getDatabase();

  if (!authHeader || authHeader !== db.adminPasswordHash) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { title, content, coverUrl, author } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "Title and Content are required" });
  }

  const newBlog: Blog = {
    id: "b_" + Math.random().toString(36).substring(2, 11),
    title,
    content,
    coverUrl: coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    author: author || "Admin",
    createdAt: new Date().toISOString()
  };

  db.blogs.unshift(newBlog);
  saveDatabase(db);
  res.json(newBlog);
});

// DELETE /api/blogs/:id
app.delete("/api/blogs/:id", (req, res) => {
  const authHeader = req.headers.authorization;
  const db = getDatabase();

  if (!authHeader || authHeader !== db.adminPasswordHash) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { id } = req.params;
  db.blogs = db.blogs.filter(b => b.id !== id);
  saveDatabase(db);
  res.json({ success: true });
});

// PUT /api/blogs/:id
app.put("/api/blogs/:id", (req, res) => {
  const authHeader = req.headers.authorization;
  const db = getDatabase();

  if (!authHeader || authHeader !== db.adminPasswordHash) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { id } = req.params;
  const index = db.blogs.findIndex(b => b.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Blog not found" });
  }

  const { title, content, coverUrl, author } = req.body;
  
  db.blogs[index] = {
    ...db.blogs[index],
    title: title || db.blogs[index].title,
    content: content || db.blogs[index].content,
    coverUrl: coverUrl !== undefined ? coverUrl : db.blogs[index].coverUrl,
    author: author || db.blogs[index].author
  };

  saveDatabase(db);
  res.json(db.blogs[index]);
});

// --- API KEY GENERATION FOR N8N ---

// POST /api/apikeys
app.post("/api/apikeys", (req, res) => {
  const authHeader = req.headers.authorization;
  const db = getDatabase();

  if (!authHeader || authHeader !== db.adminPasswordHash) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Key name is required" });
  }

  // Generate clean secure API key prefixing with 'n8n_sec_'
  const randomHex = [...Array(32)].map(() => Math.floor(Math.random() * 16).toString(16)).join("");
  const newKey: ApiKey = {
    id: "key_" + Math.random().toString(36).substring(2, 11),
    name,
    key: `n8n_sec_${randomHex}`,
    createdAt: new Date().toISOString()
  };

  db.apiKeys.push(newKey);
  saveDatabase(db);
  res.json(newKey);
});

// DELETE /api/apikeys/:id
app.delete("/api/apikeys/:id", (req, res) => {
  const authHeader = req.headers.authorization;
  const db = getDatabase();

  if (!authHeader || authHeader !== db.adminPasswordHash) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { id } = req.params;
  db.apiKeys = db.apiKeys.filter(k => k.id !== id);
  saveDatabase(db);
  res.json({ success: true });
});

// --- N8N WEBHOOK INGEST ENDPOINT ---
// Allows posting videos using n8n workflow with dynamic API key authorization
app.post("/api/n8n/video", (req, res) => {
  // Check api key from custom header 'x-api-key' or 'Authorization'
  const apiKeyCandidate = req.headers["x-api-key"] || req.headers["authorization"];
  if (!apiKeyCandidate) {
    return res.status(401).json({ error: "Authentication key is missing. Please provide it in 'x-api-key' or 'Authorization' header." });
  }

  const db = getDatabase();
  const matchedKey = db.apiKeys.find(k => k.key === apiKeyCandidate || `Bearer ${k.key}` === apiKeyCandidate);

  if (!matchedKey) {
    return res.status(403).json({ error: "Invalid n8n API Key" });
  }

  const { title, description, videoUrl, thumbnailUrl, duration, category, creator } = req.body;
  if (!title || !videoUrl) {
    return res.status(400).json({ error: "Required fields missing. 'title' and 'videoUrl' are mandatory." });
  }

  const newVideo: Video = {
    id: "v_n8n_" + Math.random().toString(36).substring(2, 11),
    title,
    description: description || "Published automatically via n8n automation pipeline.",
    videoUrl,
    thumbnailUrl: thumbnailUrl || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&auto=format&fit=crop&q=80",
    duration: duration || "5m 0s",
    category: category || "Trending",
    creator: creator || "n8n Automation Engine",
    views: 0,
    createdAt: new Date().toISOString()
  };

  db.videos.unshift(newVideo);
  saveDatabase(db);
  res.json({
    success: true,
    message: "Video posted successfully via n8n integration!",
    video: newVideo
  });
});

// --- DATABASE EXPORT AND IMPORT ---
// Download raw database.json
app.get("/api/database/export", (req, res) => {
  const authHeader = req.query.token as string;
  const db = getDatabase();
  if (!authHeader || authHeader !== db.adminPasswordHash) {
    return res.status(401).send("Unauthorized");
  }
  res.setHeader("Content-disposition", "attachment; filename=database.json");
  res.setHeader("Content-type", "application/json");
  res.send(JSON.stringify(db, null, 2));
});

// Upload and restore database.json state
app.post("/api/database/import", (req, res) => {
  const authHeader = req.headers.authorization;
  const db = getDatabase();

  if (!authHeader || authHeader !== db.adminPasswordHash) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const importedState = req.body as DatabaseState;
  if (!importedState || !Array.isArray(importedState.videos) || !Array.isArray(importedState.blogs) || !Array.isArray(importedState.apiKeys)) {
    return res.status(400).json({ error: "Invalid backup file structure" });
  }

  saveDatabase(importedState);
  res.json({ success: true, message: "Database state restored successfully!" });
});


// --- INTEGRATING VITE DEV SERVER / PRODUCTION STATIC FILES ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
