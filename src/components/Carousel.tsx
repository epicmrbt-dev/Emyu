import React, { useRef, useEffect } from 'react';
import { WebApp } from '../types';
import { sound } from '../utils/sound';
import { Play, Plus, Grid, Clock, Star, ExternalLink } from 'lucide-react';

interface CarouselProps {
  apps: WebApp[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  onLaunchApp: (app: WebApp) => void;
  onOpenAddModal: () => void;
  onOpenAllSoftware: () => void;
  onToggleFavorite: (appId: string) => void;
}

export const Carousel: React.FC<CarouselProps> = ({
  apps,
  selectedIndex,
  onSelectIndex,
  onLaunchApp,
  onOpenAddModal,
  onOpenAllSoftware,
  onToggleFavorite,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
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

  // Keyboard navigation (ArrowLeft, ArrowRight, Enter, Space)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or textarea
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
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, apps, selectedApp, onSelectIndex, onLaunchApp]);

  return (
    <div className="flex flex-col items-center justify-center flex-1 w-full my-auto px-4 select-none">
      {/* Selected Title Display Banner (Above tiles) */}
      <div className="text-center mb-6 h-16 flex flex-col justify-center items-center">
        {selectedApp ? (
          <>
            <div className="flex items-center justify-center gap-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-wide drop-shadow-sm">
                {selectedApp.title}
              </h2>
              <button
                onClick={() => onToggleFavorite(selectedApp.id)}
                className="p-1 rounded-full text-amber-400 hover:text-amber-500 hover:bg-amber-100/50 dark:hover:bg-neutral-800 transition-transform active:scale-90"
                title="お気に入りに追加"
              >
                <Star className={`w-6 h-6 ${selectedApp.favorite ? 'fill-amber-400 text-amber-400' : 'text-gray-300 dark:text-neutral-600'}`} />
              </button>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">
              <span className="px-2 py-0.5 rounded bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-gray-300 font-semibold">
                {selectedApp.category || 'Web App'}
              </span>
              {selectedApp.publisher && <span>{selectedApp.publisher}</span>}
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {selectedApp.playTimeMinutes > 0 ? `Play time: ${selectedApp.playTimeMinutes}m` : 'Not played yet'}
              </span>
            </div>
          </>
        ) : (
          <h2 className="text-xl font-bold text-gray-400">Web Appを選択してください</h2>
        )}
      </div>

      {/* Tiles Horizontal Carousel Shelf */}
      <div className="w-full max-w-6xl overflow-hidden py-6">
        <div
          ref={containerRef}
          className="flex items-center gap-6 overflow-x-auto no-scrollbar px-[calc(50%-100px)] sm:px-[calc(50%-120px)] py-4 scroll-smooth"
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
                    ? 'scale-110 z-20 -translate-y-3'
                    : 'scale-90 opacity-70 hover:opacity-100 hover:scale-95'
                }`}
              >
                {/* Tile Outer Frame with Switch White Border Glow */}
                <div
                  className={`w-44 h-44 sm:w-52 sm:h-52 rounded-2xl overflow-hidden bg-gray-200 dark:bg-neutral-800 shadow-xl transition-all ${
                    isSelected
                      ? 'ring-4 ring-sky-400 dark:ring-sky-300 shadow-2xl shadow-sky-500/20'
                      : 'border border-gray-200 dark:border-neutral-700'
                  }`}
                >
                  <img
                    src={app.iconUrl}
                    alt={app.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="eager"
                  />
                  {app.favorite && (
                    <div className="absolute top-2 right-2 bg-amber-500/90 text-white p-1 rounded-full shadow-md backdrop-blur-sm">
                      <Star className="w-4 h-4 fill-white" />
                    </div>
                  )}
                </div>

                {/* Subtitle / Domain Label for Selected Tile */}
                {isSelected && (
                  <div className="absolute -bottom-8 left-0 right-0 text-center">
                    <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400 bg-white/80 dark:bg-neutral-900/80 px-2 py-0.5 rounded-full border border-gray-200 dark:border-neutral-800 backdrop-blur-sm shadow-sm truncate max-w-[180px] inline-block">
                      {new URL(app.url).hostname}
                    </span>
                  </div>
                )}
              </div>
            );
          })}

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

      {/* Primary Action Launch Button (Nintendo Joy-Con A Button) */}
      {selectedApp && (
        <div className="mt-4 flex items-center gap-4">
          <button
            id="launch-app-btn"
            onClick={() => {
              sound.playSelect();
              onLaunchApp(selectedApp);
            }}
            className="group relative inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 text-white font-extrabold text-base shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 hover:scale-105 active:scale-95 transition-all duration-150"
          >
            <div className="w-6 h-6 rounded-full bg-white text-sky-600 flex items-center justify-center text-xs font-black shadow-inner">
              A
            </div>
            <span>はじめる (Start)</span>
            <Play className="w-5 h-5 fill-white" />
          </button>

          <a
            href={selectedApp.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 rounded-full bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 text-gray-600 dark:text-gray-300 transition-all hover:scale-105"
            title="別タブで開く (Open in new tab)"
          >
            <ExternalLink className="w-5 h-5" />
          </a>
        </div>
      )}
    </div>
  );
};
