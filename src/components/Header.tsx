import React, { useState, useEffect } from 'react';
import { UserProfile, AppSettings } from '../types';
import { sound } from '../utils/sound';
import { Wifi, Battery, BatteryCharging, Gamepad2, Moon, Sparkles } from 'lucide-react';

interface HeaderProps {
  profile: UserProfile;
  settings: AppSettings;
  onOpenProfile: () => void;
  onOpenSleep: () => void;
  onOpenSettings: () => void;
  onOpenControllers: () => void;
  onToggleConsoleFrame: () => void;
  selectedAppTitle?: string;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  settings,
  onOpenProfile,
  onOpenSleep,
  onOpenSettings,
  onOpenControllers,
  onToggleConsoleFrame,
  selectedAppTitle,
}) => {
  const [timeStr, setTimeStr] = useState<string>('');
  const [batteryLevel, setBatteryLevel] = useState<number>(94);
  const [isCharging, setIsCharging] = useState<boolean>(false);

  // Clock update
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      if (settings.timeFormat === '12h') {
        setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }));
      } else {
        setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
      }
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, [settings.timeFormat]);

  // Battery API if supported in browser
  useEffect(() => {
    if ('getBattery' in navigator) {
      (navigator as unknown as { getBattery: () => Promise<{ level: number; charging: boolean; addEventListener: (type: string, listener: () => void) => void }> })
        .getBattery()
        .then((battery) => {
          setBatteryLevel(Math.round(battery.level * 100));
          setIsCharging(battery.charging);

          battery.addEventListener('levelchange', () => setBatteryLevel(Math.round(battery.level * 100)));
          battery.addEventListener('chargingchange', () => setIsCharging(battery.charging));
        })
        .catch(() => {});
    }
  }, []);

  return (
    <header className="w-full flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-neutral-800 select-none transition-colors">
      {/* Left: User Profile Icon */}
      <div className="flex items-center gap-3">
        <button
          id="user-profile-btn"
          onClick={() => {
            sound.playSelect();
            onOpenProfile();
          }}
          className="group flex items-center gap-3 p-1.5 pr-4 rounded-full bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 transition-all duration-150 ring-2 ring-transparent focus:ring-sky-500 hover:scale-105 active:scale-95"
          title="ユーザープロフィールとフレンド"
        >
          <div className="relative">
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-11 h-11 rounded-full object-cover border-2 border-white dark:border-neutral-900 shadow-sm"
            />
            <span
              className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-neutral-900 ${
                profile.onlineStatus === 'online'
                  ? 'bg-emerald-500'
                  : profile.onlineStatus === 'busy'
                  ? 'bg-amber-500'
                  : 'bg-gray-400'
              }`}
            />
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-sm font-bold text-gray-900 dark:text-gray-100 group-hover:text-sky-600 dark:group-hover:text-sky-400">
              {profile.name}
            </div>
            <div className="text-[11px] text-gray-500 dark:text-gray-400">Lv.{profile.level} • {profile.friendCode}</div>
          </div>
        </button>

        {/* Current Active Title indication */}
        {selectedAppTitle && (
          <div className="hidden lg:flex items-center gap-2 pl-4 border-l border-gray-300 dark:border-neutral-700 text-xs font-semibold text-gray-500 dark:text-gray-400">
            <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
            <span className="truncate max-w-[200px] text-gray-800 dark:text-gray-200">{selectedAppTitle}</span>
          </div>
        )}
      </div>

      {/* Right: Controllers, Wi-Fi, Battery, Clock, Sleep Button */}
      <div className="flex items-center gap-5">
        {/* Joy-Con Controller Indicator & Frame Toggle */}
        <button
          onClick={() => {
            sound.playSelect();
            onOpenControllers();
          }}
          className="flex items-center gap-1.5 text-gray-700 dark:text-gray-200 bg-gray-100 hover:bg-gray-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 px-3 py-1 rounded-full text-xs font-bold transition-all active:scale-95 border border-gray-200 dark:border-neutral-700 shadow-sm"
          title="コントローラー設定 & Joy-Conモード"
        >
          <Gamepad2 className="w-4 h-4 text-sky-500 animate-pulse" />
          <span className="hidden sm:inline text-[11px]">Joy-Con L/R</span>
        </button>

        {/* Console Frame Mode Toggle */}
        <button
          onClick={() => {
            sound.playClick();
            onToggleConsoleFrame();
          }}
          className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all border active:scale-95 ${
            settings.showConsoleFrame
              ? 'bg-sky-500 text-white border-sky-600 shadow-md'
              : 'bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-neutral-700'
          }`}
          title="スイッチ本体フレーム表示切替"
        >
          {settings.showConsoleFrame ? '🎮 Switch本体' : '🖥️ TVモード'}
        </button>

        {/* Wi-Fi Status */}
        <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300" title="Wi-Fi 接続中 (Online)">
          <Wifi className="w-4 h-4 text-emerald-500" />
        </div>

        {/* Battery Status */}
        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-gray-200" title={`バッテリー: ${batteryLevel}%`}>
          {isCharging ? (
            <BatteryCharging className="w-4 h-4 text-amber-500" />
          ) : (
            <Battery className={`w-4 h-4 ${batteryLevel < 20 ? 'text-red-500' : 'text-emerald-500'}`} />
          )}
          <span>{batteryLevel}%</span>
        </div>

        {/* Live Clock */}
        <div className="text-sm font-extrabold tracking-wider text-gray-900 dark:text-gray-100 font-mono">
          {timeStr || '12:00'}
        </div>

        {/* Sleep Button */}
        <button
          id="sleep-btn"
          onClick={() => {
            sound.playSleep();
            onOpenSleep();
          }}
          className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
          title="スリープモード (Sleep)"
        >
          <Moon className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
