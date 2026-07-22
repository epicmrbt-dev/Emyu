import React from 'react';
import { sound } from '../utils/sound';
import { Newspaper, ShoppingBag, Image as ImageIcon, Gamepad2, Settings as SettingsIcon, Moon } from 'lucide-react';

interface BottomBarProps {
  onOpenNews: () => void;
  onOpenStore: () => void;
  onOpenAlbum: () => void;
  onOpenControllers: () => void;
  onOpenSettings: () => void;
  onOpenSleep: () => void;
  albumCount?: number;
}

export const BottomBar: React.FC<BottomBarProps> = ({
  onOpenNews,
  onOpenStore,
  onOpenAlbum,
  onOpenControllers,
  onOpenSettings,
  onOpenSleep,
  albumCount = 0,
}) => {
  const navButtons = [
    {
      id: 'news',
      label: 'ゲームニュース',
      icon: Newspaper,
      color: 'bg-red-500 text-white hover:bg-red-600',
      action: onOpenNews,
      badge: null,
    },
    {
      id: 'store',
      label: 'Web Store',
      icon: ShoppingBag,
      color: 'bg-amber-500 text-white hover:bg-amber-600',
      action: onOpenStore,
      badge: 'NEW',
    },
    {
      id: 'album',
      label: 'アルバム',
      icon: ImageIcon,
      color: 'bg-blue-500 text-white hover:bg-blue-600',
      action: onOpenAlbum,
      badge: albumCount > 0 ? albumCount : null,
    },
    {
      id: 'controllers',
      label: 'コントローラー',
      icon: Gamepad2,
      color: 'bg-emerald-500 text-white hover:bg-emerald-600',
      action: onOpenControllers,
      badge: null,
    },
    {
      id: 'settings',
      label: '設定',
      icon: SettingsIcon,
      color: 'bg-gray-700 dark:bg-neutral-700 text-white hover:bg-gray-800 dark:hover:bg-neutral-600',
      action: onOpenSettings,
      badge: null,
    },
    {
      id: 'sleep',
      label: 'スリープ',
      icon: Moon,
      color: 'bg-indigo-600 text-white hover:bg-indigo-700',
      action: onOpenSleep,
      badge: null,
    },
  ];

  return (
    <footer className="w-full flex flex-col items-center gap-4 py-4 px-6 border-t border-gray-200 dark:border-neutral-800 select-none bg-white/50 dark:bg-neutral-900/50 backdrop-blur-md">
      {/* Circle Icon Button Row */}
      <div className="flex items-center justify-center gap-4 sm:gap-6 flex-wrap">
        {navButtons.map((btn) => {
          const IconComp = btn.icon;
          return (
            <button
              key={btn.id}
              id={`bottom-btn-${btn.id}`}
              onClick={() => {
                sound.playSelect();
                btn.action();
              }}
              className="group relative flex flex-col items-center gap-1.5 focus:outline-none"
              title={btn.label}
            >
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full ${btn.color} flex items-center justify-center shadow-md transition-all duration-150 group-hover:scale-110 group-active:scale-95 group-focus:ring-4 group-focus:ring-sky-400`}
              >
                <IconComp className="w-6 h-6 sm:w-7 sm:h-7" />

                {/* Optional Badge */}
                {btn.badge !== null && (
                  <span className="absolute -top-1 -right-1 bg-rose-600 text-white font-extrabold text-[10px] px-1.5 py-0.5 rounded-full ring-2 ring-white dark:ring-neutral-900 shadow-sm animate-pulse">
                    {btn.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-bold text-gray-700 dark:text-gray-300 group-hover:text-sky-600 dark:group-hover:text-sky-400">
                {btn.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Joy-Con Controller Action Hints Bar */}
      <div className="hidden sm:flex items-center justify-center gap-6 text-[11px] font-bold text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-100 dark:border-neutral-800/80 w-full max-w-2xl">
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-full bg-sky-500 text-white flex items-center justify-center text-[10px] font-black">A</span>
          <span>決定・起動</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center text-[10px] font-black">B</span>
          <span>キャンセル</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] font-black">X</span>
          <span>お気に入り</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-black">+</span>
          <span>オプション/設定</span>
        </div>
      </div>
    </footer>
  );
};
