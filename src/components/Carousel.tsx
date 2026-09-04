import React, { useRef, useEffect, useState } from 'react';
import { WebApp } from '../types';
import { sound } from '../utils/sound';
import {
  Play,
  Plus,
  Grid,
  Clock,
  Star,
  ExternalLink,
  MoreHorizontal,
  Trash2,
  Edit3,
  Sparkles,
  Disc,
  X,
  Share2,
  Smartphone,
  Cloud,
} from 'lucide-react';

interface CarouselProps {
  apps: WebApp[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  onLaunchApp: (app: WebApp) => void;
  onOpenAddModal: () => void;
  onOpenApkModal: () => void;
  onOpenAllSoftware: () => void;
  onToggleFavorite: (appId: string) => void;
  onDeleteApp?: (appId: string) => void;
  onUpdateApp?: (app: WebApp) => void;
}

export const Carousel: React.FC<CarouselProps> = ({
  apps,
  selectedIndex,
  onSelectIndex,
  onLaunchApp,
  onOpenAddModal,
  onOpenApkModal,
  onOpenAllSoftware,
  onToggleFavorite,
  onDeleteApp,
  onUpdateApp,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [optionsApp, setOptionsApp] = useState<WebApp | null>(null);
  const [isEditingTitle, setIsEditingTitle] = useState<boolean>(false);
  const [editTitleVal, setEditTitleVal] = useState<string>('');
  const [hasCartridge, setHasCartridge] = useState<boolean>(true);

  const selectedApp = apps[selectedIndex] || apps[0];

  // Auto-scroll selected item into center
  useEffect(() => {
    if (containerRef.current) {
      const selectedEl = containerRef.current.children[selectedIndex] as HTMLElement;
      if (selectedEl) {
        selectedEl.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        });
      }
    }
  }, [selectedIndex]);

  // Keyboard navigation (+ key, ArrowLeft, ArrowRight, Enter, Space, X)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        if (selectedIndex > 0) {
          sound.playClick();
          onSelectIndex(selectedIndex - 1);
        }
      } else if (e.key === 'ArrowRight') {
        if (selectedIndex < apps.length - 1) {
          sound.playClick();
          onSelectIndex(selectedIndex + 1);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (selectedApp) {
          sound.playSelect();
          onLaunchApp(selectedApp);
        }
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        if (selectedApp) {
          sound.playOption();
          setOptionsApp(selectedApp);
        }
      } else if (e.key.toLowerCase() === 'x') {
        if (selectedApp) {
          sound.playSelect();
          onToggleFavorite(selectedApp.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, apps, selectedApp, onSelectIndex, onLaunchApp, onToggleFavorite]);

  const handleToggleCartridge = () => {
    sound.playCartridge();
    setHasCartridge(!hasCartridge);
  };

  return (
    <div className="flex flex-col items-center justify-center flex-1 w-full my-auto px-4 select-none">
      {/* Top Cartridge Slot & Active Game Title Header */}
      <div className="text-center mb-4 flex flex-col justify-center items-center min-h-[80px]">
        {/* Cartridge status banner */}
        <div className="flex items-center gap-2 mb-1">
          <button
            onClick={handleToggleCartridge}
            className={`flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold border transition-all active:scale-95 ${
              hasCartridge
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400'
                : 'bg-neutral-200 dark:bg-neutral-800 border-neutral-300 dark:border-neutral-700 text-neutral-400'
            }`}
            title="ゲームカードスロットの抜き差し"
          >
            <Disc className={`w-3.5 h-3.5 ${hasCartridge ? 'text-amber-500 animate-spin-slow' : 'text-neutral-400'}`} />
            <span>{hasCartridge ? 'ゲームカードスロット: 挿入中' : 'スロット: 未挿入'}</span>
          </button>
        </div>

        {selectedApp ? (
          <>
            <div className="flex items-center justify-center gap-3">
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-wide drop-shadow-sm font-sans">
                {selectedApp.title}
              </h2>
              <button
                onClick={() => onToggleFavorite(selectedApp.id)}
                className="p-1 rounded-full text-amber-400 hover:text-amber-500 hover:bg-amber-100/50 dark:hover:bg-neutral-800 transition-transform active:scale-90"
                title="お気に入りに追加"
              >
                <Star
                  className={`w-6 h-6 ${
                    selectedApp.favorite ? 'fill-amber-400 text-amber-400' : 'text-gray-300 dark:text-neutral-600'
                  }`}
                />
              </button>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">
              <span className="px-2 py-0.5 rounded bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-gray-300 font-bold">
                {selectedApp.category || 'Web App'}
              </span>
              {selectedApp.publisher && <span>{selectedApp.publisher}</span>}
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {selectedApp.playTimeMinutes > 0 ? `プレイ時間: ${selectedApp.playTimeMinutes}分` : 'はじめてプレイ'}
              </span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <h2 className="text-lg sm:text-2xl font-black text-gray-800 dark:text-gray-200">
              登録されているソフトがありません
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md">
              APK / XAPK ファイルを直接画面にドラッグ＆ドロップするか、ボタンから登録できます
            </p>
            <div className="flex items-center gap-2 mt-1">
              <button
                onClick={() => {
                  sound.playSelect();
                  onOpenApkModal();
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-lime-500 hover:bg-lime-400 text-black font-black text-xs shadow-md transition-all hover:scale-105 active:scale-95"
              >
                <Smartphone className="w-4 h-4" />
                <span>APK / XAPK を登録する</span>
              </button>
              <button
                onClick={() => {
                  sound.playSelect();
                  onOpenAddModal();
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs shadow-md transition-all hover:scale-105 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>URLを追加</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tiles Horizontal Carousel Shelf */}
      <div className="w-full max-w-6xl overflow-hidden py-4">
        <div
          ref={containerRef}
          className="flex items-center gap-6 overflow-x-auto no-scrollbar px-[calc(50%-100px)] sm:px-[calc(50%-120px)] py-6 scroll-smooth"
        >
          {apps.map((app, index) => {
            const isSelected = index === selectedIndex;
            return (
              <div
                key={app.id}
                id={`app-tile-${app.id}`}
                onClick={() => {
                  if (isSelected) {
                    sound.playSelect();
                    onLaunchApp(app);
                  } else {
                    sound.playClick();
                    onSelectIndex(index);
                  }
                }}
                className={`relative flex-shrink-0 cursor-pointer transition-all duration-200 ease-out group rounded-2xl ${
                  isSelected
                    ? 'scale-110 z-20 -translate-y-4'
                    : 'scale-90 opacity-70 hover:opacity-100 hover:scale-95'
                }`}
              >
                {/* Nintendo Switch Focus Frame with Cyan Glow & Corner Cut Accents */}
                <div
                  className={`w-44 h-44 sm:w-52 sm:h-52 rounded-2xl overflow-hidden bg-gray-200 dark:bg-neutral-800 shadow-2xl transition-all relative ${
                    isSelected
                      ? 'border-4 border-white dark:border-white ring-4 ring-[#00d2be] shadow-[0_0_30px_rgba(0,210,190,0.45)]'
                      : 'border border-gray-300 dark:border-neutral-700'
                  }`}
                >
                  <img
                    src={app.iconUrl}
                    alt={app.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="eager"
                  />

                  {/* Favorite Badge */}
                  {app.favorite && (
                    <div className="absolute top-2 right-2 bg-amber-500 text-white p-1.5 rounded-full shadow-md backdrop-blur-sm ring-1 ring-white/50">
                      <Star className="w-3.5 h-3.5 fill-white" />
                    </div>
                  )}

                  {/* Category Pill on Tile */}
                  <div className="absolute bottom-2 left-2 flex items-center gap-1.5">
                    {app.type === 'apk' ? (
                      <span className="bg-lime-500 text-black text-[10px] font-black px-2 py-0.5 rounded-md shadow flex items-center gap-1">
                        <span>APK</span>
                      </span>
                    ) : app.type === 'html' || Boolean(app.htmlCode) ? (
                      <span className="bg-emerald-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow">
                        HTML5
                      </span>
                    ) : null}
                    <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-md border border-white/20">
                      {app.category || (app.type === 'apk' ? 'Android' : 'Web App')}
                    </span>
                  </div>
                </div>

                {/* Subtitle / Domain Label for Selected Tile */}
                {isSelected && (
                  <div className="absolute -bottom-7 left-0 right-0 text-center">
                    <span className="text-[11px] font-mono text-gray-600 dark:text-gray-300 bg-white/90 dark:bg-neutral-900/90 px-2.5 py-0.5 rounded-full border border-gray-200 dark:border-neutral-700 backdrop-blur-sm shadow-sm truncate max-w-[200px] inline-block">
                      {app.type === 'apk'
                        ? app.apkInfo?.packageName || 'Android APK'
                        : app.type === 'html' || Boolean(app.htmlCode)
                        ? 'HTML5 Inline App'
                        : (() => {
                            try {
                              return new URL(app.url).hostname;
                            } catch {
                              return app.url;
                            }
                          })()}
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          {/* Add New APK / XAPK Tile */}
          <div
            id="add-apk-tile"
            onClick={() => {
              sound.playSelect();
              onOpenApkModal();
            }}
            className="flex-shrink-0 cursor-pointer transition-all duration-200 scale-90 opacity-85 hover:opacity-100 hover:scale-95 rounded-2xl"
            title="Android APK / XAPK を登録する"
          >
            <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-2xl bg-lime-500/10 dark:bg-lime-950/40 border-2 border-dashed border-lime-500/50 hover:border-lime-400 flex flex-col items-center justify-center gap-3 transition-colors shadow-sm group">
              <div className="w-14 h-14 rounded-full bg-lime-500 text-black flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                <Smartphone className="w-7 h-7" />
              </div>
              <div className="text-center px-2">
                <span className="text-xs font-black text-lime-700 dark:text-lime-300 block group-hover:text-lime-500">
                  APK / XAPK登録
                </span>
                <span className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                  Androidソフト
                </span>
              </div>
            </div>
          </div>

          {/* Add New URL Tile */}
          <div
            id="add-url-tile"
            onClick={() => {
              sound.playSelect();
              onOpenAddModal();
            }}
            className="flex-shrink-0 cursor-pointer transition-all duration-200 scale-90 opacity-80 hover:opacity-100 hover:scale-95 rounded-2xl"
            title="新しいURLを追加"
          >
            <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-2xl bg-gray-100 dark:bg-neutral-800/80 border-2 border-dashed border-gray-300 dark:border-neutral-600 hover:border-sky-500 dark:hover:border-sky-400 flex flex-col items-center justify-center gap-3 transition-colors shadow-sm group">
              <div className="w-14 h-14 rounded-full bg-sky-100 dark:bg-sky-900/40 text-sky-600 dark:text-sky-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Plus className="w-8 h-8" />
              </div>
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300 group-hover:text-sky-600 dark:group-hover:text-sky-400">
                URLを追加
              </span>
            </div>
          </div>

          {/* All Software Grid Button */}
          <div
            id="all-software-tile"
            onClick={() => {
              sound.playSelect();
              onOpenAllSoftware();
            }}
            className="flex-shrink-0 cursor-pointer transition-all duration-200 scale-90 opacity-80 hover:opacity-100 hover:scale-95 rounded-2xl"
            title="すべてのソフト"
          >
            <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-2xl bg-gray-100 dark:bg-neutral-800/80 border border-gray-200 dark:border-neutral-700 hover:border-sky-500 dark:hover:border-sky-400 flex flex-col items-center justify-center gap-3 transition-colors shadow-sm group">
              <div className="w-14 h-14 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Grid className="w-7 h-7" />
              </div>
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                すべてのソフト
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Nintendo Switch Bottom Action Bar Prompt */}
      {selectedApp && (
        <div className="mt-4 flex items-center justify-center gap-4 flex-wrap">
          {/* A Button - Start / Launch */}
          <button
            id="launch-app-btn"
            onClick={() => {
              sound.playSelect();
              onLaunchApp(selectedApp);
            }}
            className={`group relative inline-flex items-center gap-3 px-8 py-3.5 rounded-full text-white font-extrabold text-base shadow-lg hover:scale-105 active:scale-95 transition-all duration-150 ring-2 ring-white/20 ${
              selectedApp.type === 'apk'
                ? 'bg-gradient-to-r from-lime-500 to-emerald-600 shadow-lime-500/25 hover:shadow-lime-500/40 text-black'
                : 'bg-gradient-to-r from-sky-500 to-blue-600 shadow-sky-500/25 hover:shadow-sky-500/40 text-white'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shadow-inner ${
                selectedApp.type === 'apk' ? 'bg-black text-lime-400' : 'bg-white text-sky-600'
              }`}
            >
              A
            </div>
            <span>
              {selectedApp.type === 'apk' ? 'クラウドではじめる (Cloud Start)' : 'はじめる (Start)'}
            </span>
            {selectedApp.type === 'apk' ? (
              <Cloud className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-white" />
            )}
          </button>

          {/* + Button - Software Options */}
          <button
            onClick={() => {
              sound.playOption();
              setOptionsApp(selectedApp);
            }}
            className="flex items-center gap-2 px-5 py-3 rounded-full bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 text-gray-700 dark:text-gray-200 font-bold text-xs transition-all hover:scale-105 active:scale-95 border border-gray-200 dark:border-neutral-700 shadow-sm"
            title="ソフトのオプション (+)"
          >
            <div className="w-5 h-5 rounded-full bg-neutral-300 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-200 flex items-center justify-center text-[10px] font-black">
              +
            </div>
            <span>オプション</span>
          </button>

          {/* APK Cloud Badge or Web Direct Tab Button */}
          {selectedApp.type === 'apk' ? (
            <div
              className="px-4 py-2.5 rounded-full bg-lime-500/15 border border-lime-500/30 text-lime-600 dark:text-lime-400 font-bold text-xs flex items-center gap-2 shadow-sm"
              title="クラウド仮想Androidマシンで直接実行（新しいタブは開きません）"
            >
              <span className="w-2 h-2 rounded-full bg-lime-500 animate-ping" />
              <Cloud className="w-4 h-4 text-lime-500" />
              <span>クラウド仮想Android対応</span>
            </div>
          ) : selectedApp.url ? (
            <a
              href={selectedApp.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-full bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 text-gray-600 dark:text-gray-300 transition-all hover:scale-105"
              title="別タブで開く (Open in new tab)"
            >
              <ExternalLink className="w-5 h-5" />
            </a>
          ) : null}
        </div>
      )}

      {/* Switch Style Software Options Modal (+) */}
      {optionsApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => {
            sound.playBack();
            setOptionsApp(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-neutral-900 rounded-3xl border border-gray-200 dark:border-neutral-800 p-6 shadow-2xl space-y-6 text-gray-900 dark:text-white"
          >
            {/* Header with Game Icon & Title */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-neutral-800">
              <div className="flex items-center gap-4">
                <img
                  src={optionsApp.iconUrl}
                  alt={optionsApp.title}
                  className="w-14 h-14 rounded-2xl object-cover border border-gray-200 dark:border-neutral-700 shadow-md"
                />
                <div>
                  <h3 className="font-bold text-lg">{optionsApp.title}</h3>
                  <p className="text-xs text-gray-500 font-mono truncate max-w-xs">{optionsApp.url}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  sound.playBack();
                  setOptionsApp(null);
                }}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-800 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Actions List */}
            <div className="space-y-3">
              {/* Launch */}
              <button
                onClick={() => {
                  sound.playSelect();
                  onLaunchApp(optionsApp);
                  setOptionsApp(null);
                }}
                className={`w-full flex items-center justify-between p-3.5 rounded-2xl font-bold text-sm transition-all border ${
                  optionsApp.type === 'apk'
                    ? 'bg-lime-50 dark:bg-lime-950/40 hover:bg-lime-100 dark:hover:bg-lime-900/60 text-lime-800 dark:text-lime-300 border-lime-200 dark:border-lime-800/50'
                    : 'bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  {optionsApp.type === 'apk' ? (
                    <Cloud className="w-4 h-4 text-lime-500" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  <span>
                    {optionsApp.type === 'apk'
                      ? 'クラウド仮想Androidで起動する'
                      : 'ソフトを起動する'}
                  </span>
                </div>
                <span className="text-xs font-mono">Ⓑ / Ⓐ</span>
              </button>

              {/* Toggle Favorite */}
              <button
                onClick={() => {
                  sound.playSelect();
                  onToggleFavorite(optionsApp.id);
                  setOptionsApp({ ...optionsApp, favorite: !optionsApp.favorite });
                }}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 dark:bg-neutral-800/60 hover:bg-gray-100 dark:hover:bg-neutral-800 font-bold text-sm transition-all border border-gray-200 dark:border-neutral-700/60"
              >
                <div className="flex items-center gap-3">
                  <Star className={`w-4 h-4 ${optionsApp.favorite ? 'fill-amber-400 text-amber-400' : 'text-gray-400'}`} />
                  <span>{optionsApp.favorite ? 'お気に入りから外す' : 'お気に入りに追加'}</span>
                </div>
                <span className="text-xs font-mono">Ⓧ</span>
              </button>

              {/* Open in New Tab for Web Apps ONLY */}
              {optionsApp.type !== 'apk' && optionsApp.url && (
                <a
                  href={optionsApp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sound.playClick()}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 dark:bg-neutral-800/60 hover:bg-gray-100 dark:hover:bg-neutral-800 font-bold text-sm transition-all border border-gray-200 dark:border-neutral-700/60"
                >
                  <div className="flex items-center gap-3">
                    <ExternalLink className="w-4 h-4 text-indigo-500" />
                    <span>ブラウザの別タブで直接開く</span>
                  </div>
                  <span className="text-xs text-gray-400">外部</span>
                </a>
              )}

              {/* Delete App */}
              {onDeleteApp && (
                <button
                  onClick={() => {
                    sound.playBack();
                    onDeleteApp(optionsApp.id);
                    setOptionsApp(null);
                  }}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 font-bold text-sm transition-all border border-rose-200 dark:border-rose-900/50"
                >
                  <div className="flex items-center gap-3">
                    <Trash2 className="w-4 h-4" />
                    <span>このソフトの登録を削除</span>
                  </div>
                  <span className="text-xs font-mono">削除</span>
                </button>
              )}
            </div>

            {/* Footer */}
            <div className="text-center text-xs text-gray-400">
              Ⓑ ボタンまたは外側をクリックして閉じる
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

