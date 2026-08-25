import React from 'react';
import { sound } from '../utils/sound';
import { AppSettings, JoyConColorScheme } from '../types';
import {
  Sun,
  Volume2,
  VolumeX,
  Plane,
  Moon,
  Tv,
  Gamepad2,
  X,
  Palette,
  Battery,
  Sparkles,
} from 'lucide-react';

interface QuickSettingsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  onOpenSleep: () => void;
  brightness: number;
  onUpdateBrightness: (val: number) => void;
  airplaneMode: boolean;
  onToggleAirplaneMode: () => void;
}

export const QuickSettingsOverlay: React.FC<QuickSettingsOverlayProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onOpenSleep,
  brightness,
  onUpdateBrightness,
  airplaneMode,
  onToggleAirplaneMode,
}) => {
  if (!isOpen) return null;

  const joyConColors: { id: JoyConColorScheme; name: string; left: string; right: string }[] = [
    { id: 'neon', name: 'ネオンレッド/ブルー', left: 'bg-[#ff4554]', right: 'bg-[#00c3e3]' },
    { id: 'oled', name: 'OLED ホワイト', left: 'bg-slate-200', right: 'bg-slate-200' },
    { id: 'mario', name: 'マリオレッド', left: 'bg-red-600', right: 'bg-red-600' },
    { id: 'zelda', name: 'ゼルダゴールド', left: 'bg-amber-600', right: 'bg-amber-500' },
    { id: 'splatoon', name: 'スプラトゥーン', left: 'bg-pink-600', right: 'bg-emerald-500' },
    { id: 'purple_green', name: 'パープル/グリーン', left: 'bg-purple-600', right: 'bg-green-500' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in select-none"
      onClick={onClose}
    >
      {/* Right Slide-in Quick Menu Panel */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm h-full bg-neutral-900 text-white border-l border-neutral-800 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto animate-slide-left"
      >
        {/* Top Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <div className="flex items-center gap-2 font-black text-sm tracking-wide text-neutral-200 font-mono">
              <div className="w-4 h-4 rounded-sm border-2 border-white flex items-center justify-center p-0.5">
                <div className="w-1.5 h-2.5 bg-white rounded-l-sm mr-0.5" />
                <div className="w-1.5 h-2.5 bg-neutral-600 rounded-r-sm" />
              </div>
              <span>クイック設定 (Quick Menu)</span>
            </div>
            <button
              onClick={() => {
                sound.playBack();
                onClose();
              }}
              className="p-1.5 rounded-full hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sleep Mode Button */}
          <button
            onClick={() => {
              sound.playSleep();
              onClose();
              onOpenSleep();
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-indigo-900/60 hover:bg-indigo-800/80 border border-indigo-700/50 text-white font-bold text-sm transition-all active:scale-95 shadow-md group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Moon className="w-5 h-5 fill-white" />
              </div>
              <div className="text-left">
                <div className="font-bold">スリープモード</div>
                <div className="text-[11px] text-indigo-300">本体をスリープ状態にする</div>
              </div>
            </div>
            <span className="text-xs font-mono bg-indigo-950 px-2.5 py-1 rounded-full border border-indigo-700">
              SLEEP
            </span>
          </button>

          {/* Airplane Mode Toggle */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-neutral-800/80 border border-neutral-700/60 text-sm">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${airplaneMode ? 'bg-sky-500 text-white' : 'bg-neutral-700 text-neutral-400'}`}>
                <Plane className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold">機内モード</div>
                <div className="text-[11px] text-neutral-400">通信機能を制限する</div>
              </div>
            </div>
            <button
              onClick={() => {
                sound.playClick();
                onToggleAirplaneMode();
              }}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                airplaneMode ? 'bg-sky-500' : 'bg-neutral-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  airplaneMode ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Screen Brightness Slider */}
          <div className="p-4 rounded-2xl bg-neutral-800/80 border border-neutral-700/60 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-neutral-300">
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-amber-400" />
                <span>画面の明るさ</span>
              </div>
              <span className="font-mono text-amber-400">{Math.round(brightness * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="1.2"
              step="0.05"
              value={brightness}
              onChange={(e) => {
                sound.playClick();
                onUpdateBrightness(parseFloat(e.target.value));
              }}
              className="w-full accent-amber-400 cursor-pointer h-2 bg-neutral-700 rounded-lg"
            />
          </div>

          {/* Sound Volume Slider */}
          <div className="p-4 rounded-2xl bg-neutral-800/80 border border-neutral-700/60 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-neutral-300">
              <div className="flex items-center gap-2">
                {settings.soundVolume > 0 && settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-sky-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-rose-400" />
                )}
                <span>本体の音量</span>
              </div>
              <span className="font-mono text-sky-400">
                {settings.soundEnabled ? `${Math.round(settings.soundVolume * 100)}%` : 'OFF'}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.soundEnabled ? settings.soundVolume : 0}
              onChange={(e) => {
                sound.playClick();
                onUpdateSettings({
                  ...settings,
                  soundEnabled: true,
                  soundVolume: parseFloat(e.target.value),
                });
              }}
              className="w-full accent-sky-400 cursor-pointer h-2 bg-neutral-700 rounded-lg"
            />
          </div>

          {/* Switch Console Frame Toggle */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-neutral-800/80 border border-neutral-700/60 text-sm">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${settings.showConsoleFrame ? 'bg-sky-500 text-white' : 'bg-neutral-700 text-neutral-400'}`}>
                <Tv className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold">Switch本体フレーム</div>
                <div className="text-[11px] text-neutral-400">携帯モード / TVモード切替</div>
              </div>
            </div>
            <button
              onClick={() => {
                sound.playClick();
                onUpdateSettings({
                  ...settings,
                  showConsoleFrame: !settings.showConsoleFrame,
                });
              }}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                settings.showConsoleFrame ? 'bg-sky-500' : 'bg-neutral-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.showConsoleFrame ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Joy-Con Color Selector */}
          {settings.showConsoleFrame && (
            <div className="p-3.5 rounded-2xl bg-neutral-800/80 border border-neutral-700/60 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-300">
                <Palette className="w-4 h-4 text-emerald-400" />
                <span>Joy-Con カラー選択</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {joyConColors.map((color) => {
                  const isSelected = (settings.joyConColor || 'neon') === color.id;
                  return (
                    <button
                      key={color.id}
                      onClick={() => {
                        sound.playSelect();
                        onUpdateSettings({
                          ...settings,
                          joyConColor: color.id,
                        });
                      }}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-[10px] font-bold ${
                        isSelected
                          ? 'border-sky-400 bg-neutral-700/90 shadow-md ring-2 ring-sky-400/40'
                          : 'border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-neutral-400'
                      }`}
                    >
                      <div className="flex gap-1">
                        <span className={`w-3.5 h-6 rounded-l-md ${color.left}`} />
                        <span className={`w-3.5 h-6 rounded-r-md ${color.right}`} />
                      </div>
                      <span className="truncate max-w-[75px]">{color.name.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Joy-Con Connection Status */}
        <div className="pt-4 border-t border-neutral-800 space-y-2 text-xs text-neutral-400">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <div className="flex items-center gap-1.5">
              <Gamepad2 className="w-3.5 h-3.5 text-sky-400" />
              <span>Joy-Con (L) バッテリー</span>
            </div>
            <div className="flex items-center gap-1 text-emerald-400 font-bold">
              <Battery className="w-3.5 h-3.5" />
              <span>95%</span>
            </div>
          </div>
          <div className="flex items-center justify-between font-mono text-[11px]">
            <div className="flex items-center gap-1.5">
              <Gamepad2 className="w-3.5 h-3.5 text-[#ff4554]" />
              <span>Joy-Con (R) バッテリー</span>
            </div>
            <div className="flex items-center gap-1 text-emerald-400 font-bold">
              <Battery className="w-3.5 h-3.5" />
              <span>98%</span>
            </div>
          </div>
          <div className="text-center pt-2 text-[10px] text-neutral-500">
            HOMEボタンを長押し / タップでクイック設定を表示
          </div>
        </div>
      </div>
    </div>
  );
};
