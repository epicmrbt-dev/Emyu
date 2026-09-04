import React, { useState, useEffect } from 'react';
import { UserProfile, AppSettings } from '../types';
import { sound } from '../utils/sound';
import { Wifi, Battery, BatteryCharging, Gamepad2, Moon, Sliders, Sparkles, Smartphone } from 'lucide-react';

interface HeaderProps {
  profile: UserProfile;
  settings: AppSettings;
  onOpenProfile: () => void;
  onOpenSleep: () => void;
  onOpenSettings: () => void;
  onOpenControllers: () => void;
  onToggleConsoleFrame: () => void;
  onOpenQuickSettings?: () => void;
  onOpenApkModal?: () => void;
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
  onOpenQuickSettings,
  onOpenApkModal,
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
    <header className="w-full flex items-center justify-between px-5 sm:px-8 py-3.5 border-b border-gray-200 dark:border-neutral-800 select-none transition-colors">
      {/* Left: User Profile Icon with Online Glow & Friend Status */}
      <div className="flex items-center gap-3">
        <button
          id="user-profile-btn"
          onClick={() => {
            sound.playSelect();
            onOpenProfile();
          }}
          className="group flex items-center gap-3 p-1 pr-4 rounded-full bg-gray-100 dark:bg-neutral-800/80 hover:bg-gray-200 dark:hover:bg-neutral-700 transition-all duration-150 ring-2 ring-transparent hover:ring-[#00d2be] focus:ring-[#00d2be] hover:scale-105 active:scale-95 border border-gray-200 dark:border-neutral-700"
          title="マイページ / プロフィール"
        >
          <div className="relative">
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-10 h-10 rounded-full object-cover border-2 border-white dark:border-neutral-900 shadow-sm"
            />
            <span
              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-neutral-900 ${
                profile.onlineStatus === 'online'
                  ? 'bg-emerald-500 ring-1 ring-emerald-400'
                  : profile.onlineStatus === 'busy'
                  ? 'bg-amber-500'
                  : 'bg-gray-400'
              }`}
            />
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-bold text-gray-900 dark:text-gray-100 group-hover:text-sky-600 dark:group-hover:text-[#00d2be]">
              {profile.name}
            </div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
              オンライン • {profile.friendCode}
            </div>
          </div>
        </button>

        {/* Current Active Title indication */}
        {selectedAppTitle && (
          <div className="hidden xl:flex items-center gap-2 pl-4 border-l border-gray-300 dark:border-neutral-700 text-xs font-bold text-gray-500 dark:text-gray-400">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            <span className="truncate max-w-[200px] text-gray-800 dark:text-gray-200">{selectedAppTitle}</span>
          </div>
        )}
      </div>

      {/* Right: Mode Toggle, Quick Settings, Wi-Fi, Battery, Clock, Sleep */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* APK / XAPK Register Button */}
        {onOpenApkModal && (
          <button
            onClick={() => {
              sound.playSelect();
              onOpenApkModal();
            }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-lime-500 hover:bg-lime-400 text-black shadow-sm transition-all hover:scale-105 active:scale-95"
            title="Android APK / XAPK を登録済みソフトに追加"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[11px]">APK/XAPK登録</span>
          </button>
        )}

        {/* Switch Console Frame Mode Toggle */}
        <button
          onClick={() => {
            sound.playClick();
            onToggleConsoleFrame();
          }}
          className={`px-3 py-1 rounded-full text-xs font-bold transition-all border active:scale-95 ${
            settings.showConsoleFrame
              ? 'bg-sky-500 text-white border-sky-600 shadow-md ring-2 ring-sky-400/30'
              : 'bg-gray-100 dark:bg-neutral-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-neutral-700'
          }`}
          title="Switch携帯モード / TVモード切替"
        >
          {settings.showConsoleFrame ? '🎮 携帯モード' : '🖥️ TVモード'}
        </button>

        {/* Quick Settings Button */}
        {onOpenQuickSettings && (
          <button
            onClick={() => {
              sound.playSelect();
              onOpenQuickSettings();
            }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-neutral-700 transition-all hover:scale-105 active:scale-95 shadow-sm"
            title="クイック設定 (HOME長押し)"
          >
            <Sliders className="w-3.5 h-3.5 text-sky-500" />
            <span className="hidden sm:inline text-[11px]">クイック設定</span>
          </button>
        )}

        {/* Wi-Fi Status */}
        <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300" title="Wi-Fi 接続中 (Online)">
          <Wifi className="w-4 h-4 text-emerald-500" />
        </div>

        {/* Battery Status */}
        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-gray-200" title={`バッテリー: ${batteryLevel}%`}>
          {isCharging ? (
            <BatteryCharging className="w-4 h-4 text-amber-500 animate-pulse" />
          ) : (
            <Battery className={`w-4 h-4 ${batteryLevel < 20 ? 'text-red-500' : 'text-emerald-500'}`} />
          )}
          <span className="font-mono text-[11px]">{batteryLevel}%</span>
        </div>

        {/* Live Clock */}
        <div className="text-sm font-black tracking-wider text-gray-900 dark:text-gray-100 font-sans">
          {timeStr || '12:00'}
        </div>

        {/* Sleep Button */}
        <button
          id="sleep-btn"
          onClick={() => {
            sound.playSleep();
            onOpenSleep();
          }}
          className="p-1.5 rounded-full text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
          title="スリープモード (Sleep)"
        >
          <Moon className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

