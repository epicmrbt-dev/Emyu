import React, { useState } from 'react';
import { WebApp, AppSettings, ThemeMode } from '../types';
import { sound } from '../utils/sound';
import { normalizeUrl } from '../utils/url';
import { generateSaveCode, restoreFromSaveCode } from '../utils/storage';
import { X, Plus, Trash2, Edit3, Image, Volume2, VolumeX, Sun, Moon, Palette, Check, RefreshCw, Upload, Download, Globe, Key, Copy, CheckCircle2, AlertCircle, FileText, Smartphone } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  apps: WebApp[];
  onAddApp: (app: WebApp) => void;
  onUpdateApp: (app: WebApp) => void;
  onDeleteApp: (appId: string) => void;
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  onResetData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  apps,
  onAddApp,
  onUpdateApp,
  onDeleteApp,
  settings,
  onUpdateSettings,
  onResetData,
}) => {
  const [activeTab, setActiveTab] = useState<'urls' | 'theme' | 'sound' | 'data'>('urls');
  const [editingApp, setEditingApp] = useState<WebApp | null>(null);
  const [isAddMode, setIsAddMode] = useState<boolean>(false);

  // Form states for Add/Edit
  const [formTitle, setFormTitle] = useState<string>('');
  const [formUrl, setFormUrl] = useState<string>('');
  const [formIconUrl, setFormIconUrl] = useState<string>('');
  const [formCategory, setFormCategory] = useState<string>('Game');
  const [formPublisher, setFormPublisher] = useState<string>('');

  // Save code state
  const [issuedSaveCode, setIssuedSaveCode] = useState<string>('');
  const [inputSaveCode, setInputSaveCode] = useState<string>('');
  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  const [restoreMessage, setRestoreMessage] = useState<{ text: string; isError: boolean } | null>(null);

  if (!isOpen) return null;

  const handleGenerateCode = () => {
    sound.playSelect();
    const code = generateSaveCode();
    setIssuedSaveCode(code);
    setCopySuccess(false);
  };

  const handleCopyCode = async () => {
    if (!issuedSaveCode) return;
    try {
      await navigator.clipboard.writeText(issuedSaveCode);
      sound.playClick();
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    } catch (e) {
      console.error('Failed to copy save code:', e);
    }
  };

  const handleDownloadBackupFile = () => {
    if (!issuedSaveCode) return;
    sound.playSelect();
    const element = document.createElement('a');
    const file = new Blob([issuedSaveCode], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `switch-launcher-save-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleRestoreSaveCode = () => {
    if (!inputSaveCode.trim()) {
      setRestoreMessage({ text: 'セーブコードを入力してください。', isError: true });
      return;
    }

    sound.playSelect();
    const result = restoreFromSaveCode(inputSaveCode);
    if (result.success) {
      setRestoreMessage({ text: result.message, isError: false });
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    } else {
      setRestoreMessage({ text: result.message, isError: true });
    }
  };

  const handleWallpaperFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          sound.playSelect();
          onUpdateSettings({
            ...settings,
            customWallpaperUrl: event.target.result as string,
            wallpaperOpacity: settings.wallpaperOpacity ?? 0.85,
            wallpaperBlur: settings.wallpaperBlur ?? 0,
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveWallpaper = () => {
    sound.playClick();
    onUpdateSettings({
      ...settings,
      customWallpaperUrl: undefined,
    });
  };

  const WALLPAPER_PRESETS = [
    { id: 'zelda', name: 'ゼルダ風 (Zelda)', url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80' },
    { id: 'cyber', name: 'ネオン街 (Cyber)', url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1600&q=80' },
    { id: 'mario', name: 'マリオレッド (Mario)', url: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=1600&q=80' },
    { id: 'aurora', name: 'オーロラ (Aurora)', url: 'https://images.unsplash.com/photo-1531306728370-e2ebd9d7bb99?auto=format&fit=crop&w=1600&q=80' },
  ];

  const handleOpenAddForm = () => {
    sound.playSelect();
    setEditingApp(null);
    setFormTitle('');
    setFormUrl('https://');
    setFormIconUrl('');
    setFormCategory('Game');
    setFormPublisher('');
    setIsAddMode(true);
  };

  const handleOpenEditForm = (app: WebApp) => {
    sound.playSelect();
    setEditingApp(app);
    setFormTitle(app.title);
    setFormUrl(app.url);
    setFormIconUrl(app.iconUrl);
    setFormCategory(app.category || 'Game');
    setFormPublisher(app.publisher || '');
    setIsAddMode(true);
  };

  // Icon file upload reader
  const handleIconFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setFormIconUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Generate fallback SVG icon
  const handleGenerateFallbackIcon = () => {
    const title = formTitle || 'WEB APP';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#3b82f6" />
          <stop offset="100%" stop-color="#1d4ed8" />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#grad)" rx="24"/>
      <circle cx="200" cy="180" r="100" fill="#ffffff" fill-opacity="0.15" />
      <text x="200" y="210" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="72">
        ${title.charAt(0).toUpperCase()}
      </text>
      <text x="200" y="330" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="28">
        ${title.substring(0, 14).toUpperCase()}
      </text>
    </svg>`;
    setFormIconUrl(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formUrl.trim()) return;

    sound.playSelect();

    const normalizedUrl = normalizeUrl(formUrl);

    const finalIcon = formIconUrl.trim() || `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
        <rect width="400" height="400" fill="#3b82f6" rx="24"/>
        <text x="200" y="220" text-anchor="middle" fill="#ffffff" font-size="72" font-weight="bold">${formTitle.charAt(0).toUpperCase()}</text>
      </svg>
    `)}`;

    if (editingApp) {
      // Update existing
      onUpdateApp({
        ...editingApp,
        title: formTitle,
        url: normalizedUrl,
        iconUrl: finalIcon,
        category: formCategory,
        publisher: formPublisher,
      });
    } else {
      // Add new
      const newApp: WebApp = {
        id: `app-${Date.now()}`,
        title: formTitle,
        url: normalizedUrl,
        iconUrl: finalIcon,
        category: formCategory,
        publisher: formPublisher,
        addedAt: new Date().toISOString(),
        playTimeMinutes: 0,
        favorite: false,
      };
      onAddApp(newApp);
    }

    setIsAddMode(false);
    setEditingApp(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-4xl max-h-[90vh] bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-neutral-800">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-gray-200 dark:border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gray-800 text-white flex items-center justify-center font-bold text-lg">
              ⚙️
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">本体設定 (Settings)</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">URLの追加・削除、テーマ、機能の設定</p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playBack();
              onClose();
            }}
            className="p-2 rounded-full text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Main Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-48 sm:w-56 border-r border-gray-200 dark:border-neutral-800 p-4 space-y-2 bg-gray-50/50 dark:bg-neutral-900/50">
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('urls');
                setIsAddMode(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                activeTab === 'urls'
                  ? 'bg-sky-500 text-white shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-neutral-800'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>URL・アプリ管理</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('theme');
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                activeTab === 'theme'
                  ? 'bg-sky-500 text-white shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-neutral-800'
              }`}
            >
              <Palette className="w-4 h-4" />
              <span>テーマ設定</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('sound');
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                activeTab === 'sound'
                  ? 'bg-sky-500 text-white shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-neutral-800'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>サウンド・効果音</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('data');
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                activeTab === 'data'
                  ? 'bg-sky-500 text-white shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-neutral-800'
              }`}
            >
              <RefreshCw className="w-4 h-4" />
              <span>データ管理・リセット</span>
            </button>
          </div>

          {/* Right Content Area */}
          <div className="flex-1 p-6 overflow-y-auto">
            {/* TAB 1: URL Management */}
            {activeTab === 'urls' && (
              <div>
                {!isAddMode ? (
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-base font-bold text-gray-900 dark:text-white">登録済みURL一覧 ({apps.length})</h3>
                      <button
                        onClick={handleOpenAddForm}
                        className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
                      >
                        <Plus className="w-4 h-4" />
                        <span>新規URLを追加</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {apps.map((app) => (
                        <div
                          key={app.id}
                          className="flex items-center justify-between p-3.5 rounded-2xl border border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-800/50 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
                        >
                          <div className="flex items-center gap-3.5 overflow-hidden">
                            <img src={app.iconUrl} alt={app.title} className="w-12 h-12 rounded-xl object-cover border border-gray-300 dark:border-neutral-700" />
                            <div className="truncate">
                              <div className="font-bold text-sm text-gray-900 dark:text-white truncate">{app.title}</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400 font-mono truncate">{app.url}</div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                              onClick={() => handleOpenEditForm(app)}
                              className="p-2 rounded-xl bg-gray-200 dark:bg-neutral-700 text-gray-700 dark:text-gray-200 hover:bg-sky-500 hover:text-white transition-colors"
                              title="編集"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => {
                                if (confirm(`「${app.title}」を削除してもよろしいですか？`)) {
                                  sound.playBack();
                                  onDeleteApp(app.id);
                                }
                              }}
                              className="p-2 rounded-xl bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white transition-colors"
                              title="URLを削除"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Add / Edit Form */
                  <form onSubmit={handleSaveForm} className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-neutral-800">
                      <h3 className="text-base font-bold text-gray-900 dark:text-white">
                        {editingApp ? 'URLアプリの編集' : '新しいWeb URLの追加'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setIsAddMode(false)}
                        className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white"
                      >
                        キャンセル
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                        タイトル (Title) *
                      </label>
                      <input
                        type="text"
                        required
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder="例: 2048 Game, Google, My Web App"
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                        Web URL *
                      </label>
                      <input
                        type="url"
                        required
                        value={formUrl}
                        onChange={(e) => setFormUrl(e.target.value)}
                        placeholder="https://example.com"
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-900 dark:text-white text-sm font-mono focus:ring-2 focus:ring-sky-500 outline-none"
                      />
                    </div>

                    {/* Icon Selection */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                        アイコン画像 (Icon Image)
                      </label>
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-neutral-800 border border-gray-300 dark:border-neutral-700 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {formIconUrl ? (
                            <img src={formIconUrl} alt="Preview" className="w-full h-full object-cover" />
                          ) : (
                            <Image className="w-6 h-6 text-gray-400" />
                          )}
                        </div>

                        <div className="space-y-2 flex-1">
                          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-200 dark:bg-neutral-700 text-gray-800 dark:text-gray-200 text-xs font-bold cursor-pointer hover:bg-gray-300 dark:hover:bg-neutral-600 transition-colors">
                            <Upload className="w-4 h-4" />
                            <span>画像をアップロード</span>
                            <input type="file" accept="image/*" onChange={handleIconFileUpload} className="hidden" />
                          </label>

                          <button
                            type="button"
                            onClick={handleGenerateFallbackIcon}
                            className="ml-2 text-xs text-sky-600 dark:text-sky-400 hover:underline font-semibold"
                          >
                            自動デザインアイコンを作成
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                          カテゴリ (Category)
                        </label>
                        <select
                          value={formCategory}
                          onChange={(e) => setFormCategory(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-900 dark:text-white text-xs outline-none"
                        >
                          <option value="Game">Game (ゲーム)</option>
                          <option value="Tool">Tool (ツール)</option>
                          <option value="Information">Information (情報)</option>
                          <option value="Utility">Utility (ユーティリティ)</option>
                          <option value="Other">Other (その他)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                          配信元 / パブリッシャー
                        </label>
                        <input
                          type="text"
                          value={formPublisher}
                          onChange={(e) => setFormPublisher(e.target.value)}
                          placeholder="例: Web Dev"
                          className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-900 dark:text-white text-xs outline-none"
                        />
                      </div>
                    </div>

                    <div className="pt-4 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setIsAddMode(false)}
                        className="px-5 py-2.5 rounded-xl border border-gray-300 dark:border-neutral-700 text-gray-700 dark:text-gray-300 text-xs font-bold hover:bg-gray-100 dark:hover:bg-neutral-800"
                      >
                        キャンセル
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
                      >
                        保存する
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* TAB 2: Theme Settings */}
            {activeTab === 'theme' && (
              <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-1">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">テーマカラー設定 (Basic Theme)</h3>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { id: 'light', name: 'ベーシックホワイト (Basic White)', bg: 'bg-white text-gray-900 border-gray-300' },
                    { id: 'dark', name: 'ベーシックブラック (Basic Black)', bg: 'bg-neutral-900 text-white border-neutral-700' },
                    { id: 'neon', name: 'ネオンレッド＆ブルー (Neon Joy-Con)', bg: 'bg-gradient-to-r from-red-500 to-blue-500 text-white border-white' },
                    { id: 'oled', name: 'OLEDサイバー (Cyber OLED)', bg: 'bg-black text-amber-400 border-amber-500' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        sound.playSelect();
                        onUpdateSettings({ ...settings, theme: t.id as ThemeMode });
                      }}
                      className={`p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${t.bg} ${
                        settings.theme === t.id ? 'ring-4 ring-sky-500 scale-102' : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span className="font-bold text-xs">{t.name}</span>
                      {settings.theme === t.id && <Check className="w-5 h-5 text-sky-400" />}
                    </button>
                  ))}
                </div>

                {/* Section: Custom Wallpaper Upload & Management */}
                <div className="pt-5 border-t border-gray-200 dark:border-neutral-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Image className="w-5 h-5 text-sky-500" />
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white">カスタム壁紙のアップロード (Custom Wallpaper)</h4>
                    </div>
                    {settings.customWallpaperUrl && (
                      <button
                        onClick={handleRemoveWallpaper}
                        className="text-xs font-bold text-rose-500 hover:text-rose-600 flex items-center gap-1 bg-rose-50 dark:bg-rose-950/40 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>壁紙を解除</span>
                      </button>
                    )}
                  </div>

                  {/* Upload Box / Drag area */}
                  <div className="p-4 rounded-2xl border-2 border-dashed border-gray-300 dark:border-neutral-700 bg-gray-50/50 dark:bg-neutral-800/50 flex flex-col items-center justify-center gap-3">
                    {settings.customWallpaperUrl ? (
                      <div className="w-full space-y-3">
                        <div className="relative w-full h-32 rounded-xl overflow-hidden border border-gray-200 dark:border-neutral-700 shadow-md">
                          <div
                            className="absolute inset-0 bg-cover bg-center"
                            style={{
                              backgroundImage: `url(${settings.customWallpaperUrl})`,
                              opacity: settings.wallpaperOpacity ?? 0.85,
                              filter: settings.wallpaperBlur ? `blur(${settings.wallpaperBlur}px)` : 'none',
                            }}
                          />
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center text-white text-xs font-extrabold shadow-sm">
                            プレビュー (Current Wallpaper)
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-2">
                        <Upload className="w-8 h-8 text-sky-500 mx-auto mb-1 animate-bounce" />
                        <p className="text-xs font-bold text-gray-700 dark:text-gray-300">画像をアップロードして壁紙に設定</p>
                        <p className="text-[10px] text-gray-500">JPG, PNG, WebP, GIF (推奨: 1920x1080以上)</p>
                      </div>
                    )}

                    <label className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold cursor-pointer shadow-md transition-all active:scale-95 flex items-center gap-2">
                      <Upload className="w-4 h-4" />
                      <span>{settings.customWallpaperUrl ? '別の画像をアップロード' : '画像ファイルを選択'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleWallpaperFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Preset Wallpapers */}
                  <div>
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-2">おすすめプリセット壁紙</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {WALLPAPER_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          onClick={() => {
                            sound.playSelect();
                            onUpdateSettings({
                              ...settings,
                              customWallpaperUrl: preset.url,
                              wallpaperOpacity: settings.wallpaperOpacity ?? 0.85,
                              wallpaperBlur: settings.wallpaperBlur ?? 0,
                            });
                          }}
                          className={`relative h-16 rounded-xl overflow-hidden border-2 transition-all ${
                            settings.customWallpaperUrl === preset.url
                              ? 'border-sky-500 ring-2 ring-sky-400/50 scale-102'
                              : 'border-gray-200 dark:border-neutral-700 hover:opacity-90'
                          }`}
                        >
                          <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-1 text-center">
                            <span className="text-[10px] font-extrabold text-white">{preset.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Controls for Wallpaper Opacity & Blur */}
                  {settings.customWallpaperUrl && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-gray-100 dark:bg-neutral-800/70 border border-gray-200 dark:border-neutral-700">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                          壁紙の不透明度 ({Math.round((settings.wallpaperOpacity ?? 0.85) * 100)}%)
                        </label>
                        <input
                          type="range"
                          min="0.1"
                          max="1.0"
                          step="0.05"
                          value={settings.wallpaperOpacity ?? 0.85}
                          onChange={(e) => {
                            onUpdateSettings({
                              ...settings,
                              wallpaperOpacity: parseFloat(e.target.value),
                            });
                          }}
                          className="w-full accent-sky-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                          ぼかし効果 ({settings.wallpaperBlur ?? 0}px)
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="20"
                          step="1"
                          value={settings.wallpaperBlur ?? 0}
                          onChange={(e) => {
                            onUpdateSettings({
                              ...settings,
                              wallpaperBlur: parseInt(e.target.value, 10),
                            });
                          }}
                          className="w-full accent-sky-500"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-gray-200 dark:border-neutral-800">
                  <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">時刻表示形式</h4>
                  <div className="flex gap-4">
                    <button
                      onClick={() => onUpdateSettings({ ...settings, timeFormat: '24h' })}
                      className={`px-4 py-2 rounded-xl text-xs font-bold ${
                        settings.timeFormat === '24h'
                          ? 'bg-sky-500 text-white'
                          : 'bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      24時間表記 (14:30)
                    </button>
                    <button
                      onClick={() => onUpdateSettings({ ...settings, timeFormat: '12h' })}
                      className={`px-4 py-2 rounded-xl text-xs font-bold ${
                        settings.timeFormat === '12h'
                          ? 'bg-sky-500 text-white'
                          : 'bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      12時間表記 (2:30 PM)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Sound */}
            {activeTab === 'sound' && (
              <div className="space-y-6">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">操作効果音 (UI Sound Effects)</h3>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-100 dark:bg-neutral-800">
                  <div className="flex items-center gap-3">
                    {settings.soundEnabled ? <Volume2 className="w-6 h-6 text-sky-500" /> : <VolumeX className="w-6 h-6 text-gray-400" />}
                    <div>
                      <div className="font-bold text-sm text-gray-900 dark:text-white">スイッチ風効果音</div>
                      <div className="text-xs text-gray-500">カーソル移動、決定、撮影時のサウンド効果</div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      const enabled = !settings.soundEnabled;
                      sound.setEnabled(enabled);
                      onUpdateSettings({ ...settings, soundEnabled: enabled });
                    }}
                    className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${
                      settings.soundEnabled ? 'bg-sky-500 justify-end' : 'bg-gray-300 dark:bg-neutral-700 justify-start'
                    }`}
                  >
                    <div className="w-6 h-6 rounded-full bg-white shadow-md" />
                  </button>
                </div>

                {settings.soundEnabled && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">
                      効果音の音量 ({Math.round(settings.soundVolume * 100)}%)
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={settings.soundVolume}
                      onChange={(e) => {
                        const vol = parseFloat(e.target.value);
                        sound.setVolume(vol);
                        sound.playClick();
                        onUpdateSettings({ ...settings, soundVolume: vol });
                      }}
                      className="w-full accent-sky-500"
                    />
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Data */}
            {activeTab === 'data' && (
              <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-1">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">セーブデータ管理・引継ぎ</h3>

                {/* Section 0: PWA Home Screen Icon Guide */}
                <div className="p-5 rounded-2xl border border-sky-200 dark:border-sky-900/50 bg-sky-50/60 dark:bg-sky-950/20 space-y-3">
                  <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-bold text-sm">
                    <Smartphone className="w-5 h-5 shrink-0" />
                    <h4>ホーム画面に追加（Switchアイコンの適用）</h4>
                  </div>
                  <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                    スマホやPCのホーム画面に追加すると、Nintendo Switchロゴアイコン付きでアプリのように起動できます！
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="p-3 rounded-xl bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-xs space-y-1">
                      <span className="font-bold text-sky-600 dark:text-sky-400 block">📱 iPhone (iOS / Safari)</span>
                      <ol className="list-decimal list-inside text-gray-600 dark:text-gray-300 text-[11px] space-y-0.5">
                        <li>画面下の <span className="font-bold">「共有ボタン (□↑)」</span> をタップ</li>
                        <li>メニューから <span className="font-bold">「ホーム画面に追加」</span> を選択</li>
                        <li>Joy-Conアイコン付きでホーム画面に登録されます</li>
                      </ol>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-xs space-y-1">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 block">🤖 Android (Chrome)</span>
                      <ol className="list-decimal list-inside text-gray-600 dark:text-gray-300 text-[11px] space-y-0.5">
                        <li>右上メニュー <span className="font-bold">「⋮」</span> をタップ</li>
                        <li><span className="font-bold">「アプリをインストール」</span> または <span className="font-bold">「ホーム画面に追加」</span> をタップ</li>
                        <li>高画質アイコン付きでインストールされます</li>
                      </ol>
                    </div>
                  </div>
                </div>

                {/* Section 1: Save Code Export */}
                <div className="p-5 rounded-2xl border border-gray-200 dark:border-neutral-800 bg-gray-50/70 dark:bg-neutral-800/50 space-y-4">
                  <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-bold text-sm">
                    <Key className="w-5 h-5" />
                    <h4>セーブコードの発行 (データのバックアップ)</h4>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    登録したWEBアプリ、アルバム画像、設定、プロフィールを文字列形式の「セーブコード」として出力します。別の端末やブラウザへ移行する際にお使いください。
                  </p>

                  {!issuedSaveCode ? (
                    <button
                      onClick={handleGenerateCode}
                      className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                    >
                      <Key className="w-4 h-4" />
                      <span>セーブコードを発行する</span>
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <div className="relative">
                        <textarea
                          readOnly
                          rows={3}
                          value={issuedSaveCode}
                          className="w-full p-3 rounded-xl border border-sky-300 dark:border-sky-800 bg-white dark:bg-neutral-900 text-gray-800 dark:text-gray-200 text-xs font-mono break-all focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={handleCopyCode}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm ${
                            copySuccess
                              ? 'bg-emerald-600 text-white'
                              : 'bg-sky-600 hover:bg-sky-500 text-white'
                          }`}
                        >
                          {copySuccess ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>コピーしました！</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>コードをコピー</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={handleDownloadBackupFile}
                          className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 dark:bg-neutral-700 dark:hover:bg-neutral-600 text-gray-800 dark:text-gray-200 text-xs font-bold transition-all flex items-center gap-1.5"
                        >
                          <Download className="w-4 h-4" />
                          <span>テキストファイル保存</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Section 2: Save Code Import */}
                <div className="p-5 rounded-2xl border border-gray-200 dark:border-neutral-800 bg-gray-50/70 dark:bg-neutral-800/50 space-y-4">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                    <FileText className="w-5 h-5" />
                    <h4>セーブコードの入力・復元 (データの引継ぎ)</h4>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    発行された「セーブコード」をここに貼り付けて復元ボタンを押すと、すべてのアプリや設定をこの端末に引き継ぎます。
                  </p>

                  <div className="space-y-3">
                    <textarea
                      rows={3}
                      placeholder="ここにセーブコード (SWITCH-...) を貼り付けてください"
                      value={inputSaveCode}
                      onChange={(e) => {
                        setInputSaveCode(e.target.value);
                        setRestoreMessage(null);
                      }}
                      className="w-full p-3 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white text-xs font-mono outline-none focus:ring-2 focus:ring-emerald-500"
                    />

                    {restoreMessage && (
                      <div
                        className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                          restoreMessage.isError
                            ? 'bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
                            : 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
                        }`}
                      >
                        {restoreMessage.isError ? (
                          <AlertCircle className="w-4 h-4 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        )}
                        <span>{restoreMessage.text}</span>
                      </div>
                    )}

                    <button
                      onClick={handleRestoreSaveCode}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      <span>コードから復元する</span>
                    </button>
                  </div>
                </div>

                {/* Section 3: Reset Data */}
                <div className="p-4 rounded-2xl border border-rose-200 dark:border-rose-900/40 bg-rose-50/50 dark:bg-rose-950/20 space-y-3">
                  <h4 className="font-bold text-sm text-rose-800 dark:text-rose-400">初期状態に戻す (Reset Data)</h4>
                  <p className="text-xs text-rose-600 dark:text-rose-300">
                    追加したすべてのURLアプリ、アルバム写真、設定を初期状態にリセットします。
                  </p>
                  <button
                    onClick={() => {
                      if (confirm('すべてのデータ（登録URL、アルバム写真など）を初期化しますか？')) {
                        sound.playBack();
                        onResetData();
                        onClose();
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md"
                  >
                    データをすべて初期化する
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
