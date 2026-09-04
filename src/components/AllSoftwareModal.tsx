import React, { useState } from 'react';
import { WebApp } from '../types';
import { sound } from '../utils/sound';
import { X, Search, Grid, Star, Clock, Plus, ExternalLink, Smartphone, Cloud } from 'lucide-react';

interface AllSoftwareModalProps {
  isOpen: boolean;
  onClose: () => void;
  apps: WebApp[];
  onLaunchApp: (app: WebApp) => void;
  onOpenAddModal: () => void;
  onOpenApkModal?: () => void;
}

export const AllSoftwareModal: React.FC<AllSoftwareModalProps> = ({
  isOpen,
  onClose,
  apps,
  onLaunchApp,
  onOpenAddModal,
  onOpenApkModal,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (!isOpen) return null;

  const categories = ['All', ...Array.from(new Set(apps.map((a) => a.category || 'Web App')))];

  const filteredApps = apps.filter((app) => {
    const matchesSearch =
      app.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.url.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'All' || app.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-5xl max-h-[90vh] bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-neutral-800">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-gray-200 dark:border-neutral-800 bg-indigo-600 text-white">
          <div className="flex items-center gap-3">
            <Grid className="w-8 h-8" />
            <div>
              <h2 className="text-xl font-black">すべてのソフト ({apps.length})</h2>
              <p className="text-xs text-indigo-100">登録済みWebアプリの一覧検索と起動</p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playBack();
              onClose();
            }}
            className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search Bar & Category Filter */}
        <div className="p-6 border-b border-gray-200 dark:border-neutral-800 flex flex-col sm:flex-row gap-4 items-center justify-between bg-gray-50/50 dark:bg-neutral-900/50">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="タイトルやURLで検索..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-900 dark:text-white text-xs outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-gray-300 hover:bg-gray-300'
                }`}
              >
                {cat}
              </button>
            ))}

            {onOpenApkModal && (
              <button
                onClick={() => {
                  sound.playSelect();
                  onOpenApkModal();
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-lime-500 text-black text-xs font-black hover:bg-lime-400 whitespace-nowrap shadow-sm transition-transform hover:scale-105"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>APK/XAPK登録</span>
              </button>
            )}

            <button
              onClick={() => {
                sound.playSelect();
                onOpenAddModal();
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-500 text-white text-xs font-bold hover:bg-sky-400 whitespace-nowrap shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>URL追加</span>
            </button>
          </div>
        </div>

        {/* Software Grid */}
        <div className="flex-1 p-6 overflow-y-auto">
          {filteredApps.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {filteredApps.map((app) => (
                <div
                  key={app.id}
                  onClick={() => {
                    sound.playSelect();
                    onLaunchApp(app);
                  }}
                  className="group flex flex-col items-center gap-2 cursor-pointer p-2 rounded-2xl hover:bg-gray-100 dark:hover:bg-neutral-800 transition-all hover:scale-105"
                >
                  <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-2xl overflow-hidden bg-gray-200 dark:bg-neutral-800 shadow-md border border-gray-200 dark:border-neutral-700 group-hover:ring-4 group-hover:ring-indigo-500">
                    <img src={app.iconUrl} alt={app.title} className="w-full h-full object-cover" />
                    {app.favorite && (
                      <div className="absolute top-2 right-2 bg-amber-500 text-white p-1 rounded-full shadow-sm">
                        <Star className="w-3.5 h-3.5 fill-white" />
                      </div>
                    )}
                    {app.type === 'apk' ? (
                      <div className="absolute bottom-2 left-2 bg-lime-500 text-black font-black text-[9px] px-1.5 py-0.5 rounded shadow flex items-center gap-1">
                        <Cloud className="w-2.5 h-2.5" />
                        <span>クラウド</span>
                      </div>
                    ) : app.type === 'html' || Boolean(app.htmlCode) ? (
                      <div className="absolute bottom-2 left-2 bg-emerald-500 text-white font-black text-[9px] px-1.5 py-0.5 rounded shadow">
                        HTML5
                      </div>
                    ) : null}
                  </div>
                  <span className="font-extrabold text-xs text-gray-900 dark:text-white text-center truncate max-w-[140px]">
                    {app.title}
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium">
                    {app.type === 'apk'
                      ? 'Android APK'
                      : app.playTimeMinutes > 0
                      ? `${app.playTimeMinutes}分 プレイ`
                      : '未プレイ'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-gray-400">
              該当するソフトが見つかりません。
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
