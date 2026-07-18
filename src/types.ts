export interface Video {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  category: string;
  creator: string;
  views: number;
  createdAt: string;
}

export interface Blog {
  id: string;
  title: string;
  content: string;
  coverUrl: string;
  author: string;
  createdAt: string;
}

export interface ApiKey {
  id: string;
  name: string;
  key: string;
  createdAt: string;
}

export interface DatabaseState {
  videos: Video[];
  blogs: Blog[];
  apiKeys: ApiKey[];
  adminPasswordHash: string; // stored as plain-text or simple base64 for ease of resetting
}
