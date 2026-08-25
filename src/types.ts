export interface WebApp {
  id: string;
  title: string;
  url: string;
  type?: 'url' | 'html'; // 'url' for external sites, 'html' for raw pasted HTML code
  htmlCode?: string; // Direct HTML/CSS/JS code content
  iconUrl: string; // Base64 or image URL
  category?: string;
  publisher?: string;
  addedAt: string;
  lastPlayedAt?: string;
  playTimeMinutes: number;
  favorite?: boolean;
}

export interface AlbumItem {
  id: string;
  appId: string;
  appTitle: string;
  type: 'image' | 'video';
  dataUrl: string; // Base64 image/video or image URL
  timestamp: string;
  caption?: string;
  favorite?: boolean;
}

export interface UserProfile {
  name: string;
  friendCode: string;
  avatarUrl: string;
  statusMessage: string;
  onlineStatus: 'online' | 'busy' | 'offline';
  level: number;
}

export interface Friend {
  id: string;
  name: string;
  friendCode: string;
  avatarUrl: string;
  status: 'online' | 'offline' | 'busy';
  currentApp?: string;
  lastOnline?: string;
}

export type ThemeMode = 'light' | 'dark' | 'neon' | 'oled' | 'cyber';
export type JoyConColorScheme = 'neon' | 'oled' | 'mario' | 'zelda' | 'splatoon' | 'purple_green';

export interface AppSettings {
  theme: ThemeMode;
  soundEnabled: boolean;
  soundVolume: number; // 0.0 to 1.0
  autoPlayTimer: boolean;
  gridColumns: number;
  timeFormat: '12h' | '24h';
  showConsoleFrame?: boolean;
  joyConColor?: JoyConColorScheme;
  customWallpaperUrl?: string;
  wallpaperOpacity?: number;
  wallpaperBlur?: number;
}

export interface NewsArticle {
  id: string;
  title: string;
  category: string;
  date: string;
  imageUrl: string;
  summary: string;
  content: string;
  linkUrl?: string;
}
