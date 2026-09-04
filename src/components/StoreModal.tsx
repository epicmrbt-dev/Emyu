import React from 'react';
import { WebApp } from '../types';
import { sound } from '../utils/sound';
import { APK_PRESETS } from '../utils/apkParser';
import { X, ShoppingBag, Plus, Check, Smartphone, Sparkles } from 'lucide-react';

interface StoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  installedApps: WebApp[];
  onAddApp: (app: WebApp) => void;
}

const STORE_RECOMMENDATIONS = [
  {
    title: 'Wordle Unlimited',
    url: 'https://wordlegame.org/',
    iconUrl: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
        <rect width="400" height="400" fill="#10b981" rx="24"/>
        <text x="200" y="240" text-anchor="middle" fill="#ffffff" font-size="120" font-weight="extrabold">W</text>
      </svg>
    `)}`,
    category: 'Word Game',
    publisher: 'Wordle Dev',
    summary: '人気の単語推測パズルゲーム！毎日新しい単語にチャレンジ。',
  },
  {
    title: 'CodePen Creative',
    url: 'https://codepen.io/',
    iconUrl: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
        <rect width="400" height="400" fill="#000000" rx="24"/>
        <text x="200" y="240" text-anchor="middle" fill="#38bdf8" font-size="100" font-weight="extrabold">JS</text>
      </svg>
    `)}`,
    category: 'Creative Playground',
    publisher: 'CodePen Inc.',
    summary: '世界中のクリエイターが作成したインタラクティブアニメーションを体験。',
  },
  {
    title: 'Snake HTML5 Game',
    url: 'https://playsnake.org/',
    iconUrl: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
        <rect width="400" height="400" fill="#84cc16" rx="24"/>
        <text x="200" y="240" text-anchor="middle" fill="#ffffff" font-size="120" font-weight="extrabold">🐍</text>
      </svg>
    `)}`,
    category: 'Classic Arcade',
    publisher: 'Retro Games',
    summary: 'クラシックなスネークゲーム。リンゴを食べて身体を伸ばそう！',
  },
  {
    title: 'Google Earth Web',
    url: 'https://earth.google.com/',
    iconUrl: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
        <rect width="400" height="400" fill="#2563eb" rx="24"/>
        <text x="200" y="240" text-anchor="middle" fill="#ffffff" font-size="120" font-weight="extrabold">🌍</text>
      </svg>
    `)}`,
    category: '3D Exploration',
    publisher: 'Google LLC',
    summary: '3Dで地球全体を冒険できるバーチャル地球儀アプリ。',
  },
];

export const StoreModal: React.FC<StoreModalProps> = ({
  isOpen,
  onClose,
  installedApps,
  onAddApp,
}) => {
  if (!isOpen) return null;

  const isInstalled = (url: string) => installedApps.some((a) => a.url === url);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-4xl max-h-[90vh] bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-neutral-800">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-gray-200 dark:border-neutral-800 bg-amber-500 text-white">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-8 h-8" />
            <div>
              <h2 className="text-xl font-black">Nintendo Web eShop (ストア)</h2>
              <p className="text-xs text-amber-100">人気のWebアプリ・HTML5ゲームを1クリック追加</p>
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

        {/* Catalog */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {/* Featured Android APK Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-lime-500" />
                <span>Android APK 注目アプリ (Switch仮想実行)</span>
              </h3>
              <span className="text-[11px] font-bold text-lime-600 dark:text-lime-400 bg-lime-500/10 px-2 py-0.5 rounded-full border border-lime-500/20">
                APKエミュレータ対応
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {APK_PRESETS.map((apkPreset) => {
                const installed = installedApps.some(
                  (a) => a.type === 'apk' && a.apkInfo?.packageName === apkPreset.metadata.packageName
                );
                return (
                  <div
                    key={apkPreset.id}
                    className="flex flex-col justify-between p-3.5 rounded-2xl bg-neutral-900/50 dark:bg-neutral-800/80 border border-lime-500/30 hover:border-lime-400 transition-all group"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={apkPreset.iconUrl}
                        alt={apkPreset.metadata.appName}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 border border-neutral-700 shadow"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-lime-500 text-black">
                            APK
                          </span>
                          <span className="text-[10px] text-neutral-400 font-mono">
                            API {apkPreset.metadata.targetSdkVersion}
                          </span>
                        </div>
                        <h4 className="font-extrabold text-xs text-white mt-1 truncate">
                          {apkPreset.metadata.appName}
                        </h4>
                        <p className="text-[10px] text-neutral-400 font-mono truncate">
                          {apkPreset.metadata.packageName}
                        </p>
                      </div>
                    </div>

                    <p className="text-[11px] text-neutral-300 mt-2 line-clamp-2 leading-tight">
                      {apkPreset.description}
                    </p>

                    <div className="mt-3 pt-2 border-t border-neutral-700/60 flex items-center justify-between">
                      <span className="text-[10px] text-neutral-400">
                        {apkPreset.metadata.dexClassCount} classes
                      </span>
                      {installed ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-lime-400">
                          <Check className="w-3.5 h-3.5" />
                          <span>インストール済</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            sound.playSelect();
                            const newApp: WebApp = {
                              id: `apk-app-${Date.now()}-${apkPreset.id}`,
                              title: apkPreset.metadata.appName,
                              url: `apk://${apkPreset.metadata.packageName}`,
                              iconUrl: apkPreset.iconUrl,
                              category: apkPreset.category,
                              publisher: apkPreset.publisher,
                              addedAt: new Date().toISOString(),
                              playTimeMinutes: 0,
                              favorite: false,
                              type: 'apk',
                              apkInfo: apkPreset.metadata,
                            };
                            onAddApp(newApp);
                          }}
                          className="flex items-center gap-1 px-3 py-1 rounded-full bg-lime-500 hover:bg-lime-400 text-black text-[11px] font-bold shadow hover:scale-105 active:scale-95 transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>インストール</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Web Apps Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-gray-900 dark:text-white uppercase tracking-wider">
              おすすめのフリーWebソフト
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {STORE_RECOMMENDATIONS.map((item, idx) => {
              const installed = isInstalled(item.url);
              return (
                <div
                  key={idx}
                  className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 hover:shadow-lg transition-all"
                >
                  <img src={item.iconUrl} alt={item.title} className="w-20 h-20 rounded-2xl object-cover shadow-sm flex-shrink-0" />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                        {item.category}
                      </span>
                      <span className="text-[10px] text-gray-400 font-bold">FREE</span>
                    </div>

                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white mt-1 truncate">{item.title}</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{item.summary}</p>

                    <div className="mt-3 flex items-center justify-between">
                      {installed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          <Check className="w-4 h-4" />
                          <span>入手済み (Installed)</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            sound.playSelect();
                            const newApp: WebApp = {
                              id: `app-store-${Date.now()}-${idx}`,
                              title: item.title,
                              url: item.url,
                              iconUrl: item.iconUrl,
                              category: item.category,
                              publisher: item.publisher,
                              addedAt: new Date().toISOString(),
                              playTimeMinutes: 0,
                              favorite: false,
                            };
                            onAddApp(newApp);
                          }}
                          className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
                        >
                          <Plus className="w-4 h-4" />
                          <span>無料ダウンロード</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
