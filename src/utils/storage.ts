import { WebApp, AlbumItem, UserProfile, Friend, AppSettings, NewsArticle } from '../types';

const STORAGE_KEYS = {
  APPS: 'switch_launcher_apps_v2',
  ALBUM: 'switch_launcher_album_v2',
  PROFILE: 'switch_launcher_profile_v2',
  FRIENDS: 'switch_launcher_friends_v2',
  SETTINGS: 'switch_launcher_settings_v2',
  NEWS: 'switch_launcher_news_v2',
};

// SVG Icon Data Generators for default tiles
const generateTileIconSvg = (title: string, bgGradient: [string, string], symbolSvg: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgGradient[0]}" />
        <stop offset="100%" stop-color="${bgGradient[1]}" />
      </linearGradient>
      <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#000000" flood-opacity="0.3"/>
      </filter>
    </defs>
    <rect width="400" height="400" fill="url(#grad)" rx="24"/>
    <circle cx="200" cy="180" r="110" fill="white" fill-opacity="0.12" />
    <g transform="translate(110, 90) scale(1.5)" filter="url(#shadow)">
      ${symbolSvg}
    </g>
    <text x="200" y="340" text-anchor="middle" fill="#ffffff" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-weight="800" font-size="28" letter-spacing="1">
      ${title.toUpperCase()}
    </text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const DEFAULT_APPS: WebApp[] = [];

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Switch User',
  friendCode: 'SW-4819-2094-8173',
  avatarUrl: `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#3b82f6" rx="100"/>
      <circle cx="100" cy="75" r="40" fill="#ffffff"/>
      <path d="M 30 170 C 30 120, 170 120, 170 170 Z" fill="#ffffff"/>
    </svg>
  `)}`,
  statusMessage: 'Playing Web Games on Switch Launcher! 🎮',
  onlineStatus: 'online',
  level: 12,
};

export const DEFAULT_FRIENDS: Friend[] = [
  {
    id: 'friend-1',
    name: 'Mario_Fan',
    friendCode: 'SW-1122-3344-5566',
    avatarUrl: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
        <rect width="200" height="200" fill="#ef4444" rx="100"/>
        <text x="100" y="125" text-anchor="middle" fill="#ffffff" font-size="80" font-weight="bold">M</text>
      </svg>
    `)}`,
    status: 'online',
  },
  {
    id: 'friend-2',
    name: 'Link_Zelda',
    friendCode: 'SW-9988-7766-5544',
    avatarUrl: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
        <rect width="200" height="200" fill="#10b981" rx="100"/>
        <text x="100" y="125" text-anchor="middle" fill="#ffffff" font-size="80" font-weight="bold">L</text>
      </svg>
    `)}`,
    status: 'online',
  },
  {
    id: 'friend-3',
    name: 'Peach_Gamer',
    friendCode: 'SW-5544-3322-1100',
    avatarUrl: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
        <rect width="200" height="200" fill="#ec4899" rx="100"/>
        <text x="100" y="125" text-anchor="middle" fill="#ffffff" font-size="80" font-weight="bold">P</text>
      </svg>
    `)}`,
    status: 'offline',
    lastOnline: '2 hours ago',
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  soundEnabled: true,
  soundVolume: 0.6,
  autoPlayTimer: true,
  gridColumns: 4,
  timeFormat: '24h',
};

export const DEFAULT_ALBUM: AlbumItem[] = [];

export const DEFAULT_NEWS: NewsArticle[] = [
  {
    id: 'news-1',
    title: '新しいWeb App URLを追加しよう！',
    category: 'システムニュース',
    date: '2026-07-21',
    imageUrl: generateTileIconSvg('NEW URL', ['#ef4444', '#b91c1c'], `<path fill="#fff" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>`),
    summary: '設定メニューから好きなWebサイトやHTML5ゲームのURLを簡単に追加して、Nintendo Switch風ランチャーで起動できるようになりました！',
    content: `URLランチャーへようこそ！

「設定」メニューから、お気に入りのWebサイトやゲームのURLを追加できます。

【主な特徴】
・アイコン画像のカスタムアップロード対応
・キーボード矢印キー/コントローラー操作対応
・起動中のスクリーンショットをアルバムに自動保存
・スリープモード＆スイッチ効果音搭載

さっそく「設定」→「URLの追加」から新しいWebアプリを追加してみましょう！`,
  },
  {
    id: 'news-2',
    title: 'アルバム機能で思い出のショットをチェック！',
    category: '機能紹介',
    date: '2026-07-20',
    imageUrl: generateTileIconSvg('ALBUM', ['#10b981', '#047857'], `<path fill="#fff" d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>`),
    summary: 'Webアプリの起動中に撮影したスクリーンショットは、下部の「アルバム」アイコンからいつでも確認・拡大表示ができます。',
    content: `Webアプリを起動中に右下のカメラアイコンを押すと、現在の画面やプレイ記録をアルバムにキャプチャ保存できます。

アルバム画面では以下の操作が可能です：
・写真の拡大表示
・お気に入り登録（★）
・画像のダウンロード・削除

思い出のプレイ画面をたくさん保存しましょう！`,
  },
];

// Helper functions for LocalStorage
export const getStoredApps = (): WebApp[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.APPS);
    if (!data) return [];
    const apps: WebApp[] = JSON.parse(data);
    const validApps = apps.filter(
      (a) =>
        a &&
        a.id &&
        a.title &&
        ((a.url && a.url.trim().length > 0) ||
          (a.htmlCode && a.htmlCode.trim().length > 0) ||
          a.type === 'html' ||
          a.type === 'apk')
    );
    const defaultIds = [
      'app-google',
      'app-wikipedia',
      'app-youtube',
      'app-yahoo',
      'app-2048',
      'app-aistudio',
      'app-shadertoy',
      'app-wttr',
    ];
    return validApps.filter((a) => !defaultIds.includes(a.id));
  } catch (e) {
    console.error('Error loading apps:', e);
    return [];
  }
};

export const saveStoredApps = (apps: WebApp[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.APPS, JSON.stringify(apps));
  } catch (e) {
    console.error('Error saving apps:', e);
  }
};

export const getStoredAlbum = (): AlbumItem[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ALBUM);
    if (!data) return DEFAULT_ALBUM;
    const album: AlbumItem[] = JSON.parse(data);
    const defaultAlbumIds = ['album-1', 'album-2'];
    return album.filter((item) => !defaultAlbumIds.includes(item.id) && item.appId !== 'app-2048');
  } catch (e) {
    return DEFAULT_ALBUM;
  }
};

export const saveStoredAlbum = (album: AlbumItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.ALBUM, JSON.stringify(album));
  } catch (e) {
    console.error('Error saving album:', e);
  }
};

export const getStoredProfile = (): UserProfile => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
    return data ? JSON.parse(data) : DEFAULT_PROFILE;
  } catch (e) {
    return DEFAULT_PROFILE;
  }
};

export const saveStoredProfile = (profile: UserProfile) => {
  try {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  } catch (e) {
    console.error('Error saving profile:', e);
  }
};

export const getStoredFriends = (): Friend[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.FRIENDS);
    return data ? JSON.parse(data) : DEFAULT_FRIENDS;
  } catch (e) {
    return DEFAULT_FRIENDS;
  }
};

export const saveStoredFriends = (friends: Friend[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.FRIENDS, JSON.stringify(friends));
  } catch (e) {
    console.error('Error saving friends:', e);
  }
};

export const getStoredSettings = (): AppSettings => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : DEFAULT_SETTINGS;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
};

export const saveStoredSettings = (settings: AppSettings) => {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving settings:', e);
  }
};

// Save Code Export / Import Utilities
export const generateSaveCode = (): string => {
  try {
    const saveData = {
      apps: getStoredApps(),
      profile: getStoredProfile(),
      settings: getStoredSettings(),
      album: getStoredAlbum(),
      friends: getStoredFriends(),
      exportedAt: new Date().toISOString(),
      version: '1.0',
    };
    const jsonStr = JSON.stringify(saveData);
    const code = btoa(
      encodeURIComponent(jsonStr).replace(/%([0-9A-F]{2})/g, (_, p1) =>
        String.fromCharCode(parseInt(p1, 16))
      )
    );
    return `SWITCH-${code}`;
  } catch (e) {
    console.error('Error generating save code:', e);
    return '';
  }
};

export const restoreFromSaveCode = (
  code: string
): { success: boolean; message: string } => {
  try {
    let cleanCode = code.trim();
    if (!cleanCode) {
      return { success: false, message: 'セーブコードが入力されていません。' };
    }

    if (cleanCode.startsWith('SWITCH-')) {
      cleanCode = cleanCode.substring(7);
    }

    let jsonStr = '';
    try {
      jsonStr = decodeURIComponent(
        Array.prototype.map
          .call(atob(cleanCode), (c: string) =>
            '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
          )
          .join('')
      );
    } catch (decodeErr) {
      jsonStr = cleanCode; // Fallback to raw JSON string if direct JSON was provided
    }

    const saveData = JSON.parse(jsonStr);

    if (saveData.apps && Array.isArray(saveData.apps)) {
      saveStoredApps(saveData.apps);
    }
    if (saveData.profile) {
      saveStoredProfile(saveData.profile);
    }
    if (saveData.settings) {
      saveStoredSettings(saveData.settings);
    }
    if (saveData.album && Array.isArray(saveData.album)) {
      saveStoredAlbum(saveData.album);
    }
    if (saveData.friends && Array.isArray(saveData.friends)) {
      saveStoredFriends(saveData.friends);
    }

    return { success: true, message: 'セーブデータが正常に復元されました！' };
  } catch (e: any) {
    console.error('Failed to parse save code:', e);
    return {
      success: false,
      message: '無効なセーブコード形式です。正しいコードを入力してください。',
    };
  }
};

