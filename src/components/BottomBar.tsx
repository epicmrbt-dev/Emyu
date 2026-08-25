import React from 'react';
import { sound } from '../utils/sound';
import { Newspaper, ShoppingBag, Image as ImageIcon, Gamepad2, Settings as SettingsIcon, Moon, Globe2 } from 'lucide-react';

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
      id: 'nso',
      label: 'Nintendo Switch Online',
      shortLabel: 'Online',
      color: 'bg-[#e60012] text-white hover:bg-red-700',
      icon: (
        <div className="flex items-center justify-center font-black text-xs tracking-tighter scale-90 border-2 border-white rounded-md px-1 py-0.5 font-mono">
          NSO
        </div>
      ),
      action: onOpenNews,
      badge: null,
    },
    {
      id: 'news',
      label: 'ゲームニュース',
      shortLabel: 'ニュース',
      color: 'bg-[#e60012] text-white hover:bg-red-700',
      icon: <Newspaper className="w-6 h-6 sm:w-7 sm:h-7" />,
      action: onOpenNews,
      badge: 'NEW',
    },
    {
      id: 'store',
      label: 'ニンテンドーeショップ',
      shortLabel: 'eショップ',
      color: 'bg-[#ff7d00] text-white hover:bg-amber-600',
      icon: <ShoppingBag className="w-6 h-6 sm:w-7 sm:h-7" />,
      action: onOpenStore,
      badge: null,
    },
    {
      id: 'album',
      label: 'アルバム',
      shortLabel: 'アルバム',
      color: 'bg-[#00a0e9] text-white hover:bg-sky-600',
      icon: <ImageIcon className="w-6 h-6 sm:w-7 sm:h-7" />,
      action: onOpenAlbum,
      badge: albumCount > 0 ? albumCount : null,
    },
    {
      id: 'controllers',
      label: 'コントローラー',
      shortLabel: 'コントローラー',
      color: 'bg-[#484848] text-white hover:bg-neutral-600',
      icon: <Gamepad2 className="w-6 h-6 sm:w-7 sm:h-7" />,
      action: onOpenControllers,
      badge: null,
    },
    {
      id: 'settings',
      label: '設定',
      shortLabel: '設定',
      color: 'bg-[#484848] text-white hover:bg-neutral-600',
      icon: <SettingsIcon className="w-6 h-6 sm:w-7 sm:h-7" />,
      action: onOpenSettings,
      badge: null,
    },
    {
      id: 'sleep',
      label: 'スリープ',
      shortLabel: 'スリープ',
      color: 'bg-[#2a2a2a] text-neutral-200 hover:bg-black',
      icon: <Moon className="w-6 h-6 sm:w-7 sm:h-7 fill-neutral-300" />,
      action: onOpenSleep,
      badge: null,
    },
  ];

  return (
    <footer className="w-full flex flex-col items-center gap-3 py-3 px-4 border-t border-gray-200 dark:border-neutral-800 select-none bg-white/40 dark:bg-neutral-900/40 backdrop-blur-md">
      {/* 7 Circle System Buttons Row */}
      <div className="flex items-center justify-center gap-3 sm:gap-5 flex-wrap">
        {navButtons.map((btn) => {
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
                className={`w-11 h-11 sm:w-13 sm:h-13 rounded-full ${btn.color} flex items-center justify-center shadow-md transition-all duration-150 group-hover:scale-115 group-active:scale-95 group-hover:ring-4 group-hover:ring-[#00d2be] group-focus:ring-4 group-focus:ring-[#00d2be] relative`}
              >
                {btn.icon}

                {/* Badge Indicator */}
                {btn.badge !== null && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white font-black text-[9px] px-1.5 py-0.2 rounded-full ring-2 ring-white dark:ring-neutral-900 shadow-sm animate-pulse">
                    {btn.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] sm:text-[11px] font-bold text-gray-700 dark:text-gray-300 group-hover:text-sky-500 dark:group-hover:text-[#00d2be] transition-colors">
                {btn.shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Joy-Con Controller Action Hints HUD */}
      <div className="hidden md:flex items-center justify-between text-[11px] font-bold text-gray-500 dark:text-gray-400 pt-1.5 border-t border-gray-100 dark:border-neutral-800/80 w-full max-w-4xl px-4">
        <div className="flex items-center gap-4">
          <span className="text-gray-400 font-mono text-[10px]">Ver. 18.1.0-WEB</span>
        </div>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-neutral-200 dark:bg-neutral-700 text-gray-800 dark:text-neutral-200 flex items-center justify-center text-[9px] font-black border border-neutral-400">
              Ⓛ Ⓡ
            </span>
            <span>切替</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-sky-500 text-white flex items-center justify-center text-[10px] font-black shadow-sm">
              A
            </span>
            <span>決定 / 起動</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center text-[10px] font-black shadow-sm">
              B
            </span>
            <span>もどる</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] font-black shadow-sm">
              X
            </span>
            <span>お気に入り</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black shadow-sm">
              +
            </span>
            <span>オプション</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

