import React from 'react';
import { AppSettings, JoyConColorScheme } from '../types';
import { sound } from '../utils/sound';
import { X, Gamepad2, CheckCircle2, Sparkles, Tv, Smartphone } from 'lucide-react';

interface ControllersModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
}

export const ControllersModal: React.FC<ControllersModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const colorOptions: { id: JoyConColorScheme; label: string; leftColor: string; rightColor: string }[] = [
    { id: 'neon', label: 'ネオンレッド / ネオンブルー', leftColor: 'bg-[#ff4554]', rightColor: 'bg-[#00c3e3]' },
    { id: 'oled', label: 'OLED マリオ・ホワイト', leftColor: 'bg-slate-200 border border-slate-400', rightColor: 'bg-slate-200 border border-slate-400' },
    { id: 'mario', label: 'マリオ・レッド', leftColor: 'bg-red-600', rightColor: 'bg-red-600' },
    { id: 'zelda', label: 'ゼルダ・ゴールド', leftColor: 'bg-amber-600', rightColor: 'bg-amber-500' },
    { id: 'splatoon', label: 'スプラ・ネオンピンク / グリーン', leftColor: 'bg-pink-600', rightColor: 'bg-emerald-500' },
    { id: 'purple_green', label: 'パステルパープル / グリーン', leftColor: 'bg-purple-600', rightColor: 'bg-green-500' },
  ];

  const handleTestVibrate = () => {
    sound.playSelect();
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 100]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-2xl bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-neutral-800">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-gray-200 dark:border-neutral-800 bg-emerald-600 text-white">
          <div className="flex items-center gap-3">
            <Gamepad2 className="w-8 h-8" />
            <div>
              <h2 className="text-xl font-black">コントローラーと持ちかた/色設定</h2>
              <p className="text-xs text-emerald-100">Joy-Con の見た目・操作モードの設定</p>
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

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Display Mode Selection: TV Mode vs Handheld Switch Frame Mode */}
          <div>
            <h4 className="font-bold text-xs text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <span>画面表示モード (本体フレーム)</span>
            </h4>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => {
                  sound.playSelect();
                  onUpdateSettings({ ...settings, showConsoleFrame: true });
                }}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
                  settings.showConsoleFrame
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 ring-2 ring-emerald-500/20'
                    : 'border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700'
                }`}
              >
                <Smartphone className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-bold text-gray-800 dark:text-gray-100">携帯 Switch 本体モード</span>
                <span className="text-[10px] text-gray-500">画面左右に物理 Joy-Con フレームを表示</span>
              </button>

              <button
                onClick={() => {
                  sound.playSelect();
                  onUpdateSettings({ ...settings, showConsoleFrame: false });
                }}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
                  !settings.showConsoleFrame
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 ring-2 ring-emerald-500/20'
                    : 'border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700'
                }`}
              >
                <Tv className="w-8 h-8 text-sky-600 dark:text-sky-400" />
                <span className="text-xs font-bold text-gray-800 dark:text-gray-100">TV 全画面モード</span>
                <span className="text-[10px] text-gray-500">画面全体をスッキリ広々使う</span>
              </button>
            </div>
          </div>

          {/* Joy-Con Color Theme Selector */}
          <div>
            <h4 className="font-bold text-xs text-gray-700 dark:text-gray-300 mb-3">Joy-Con カラーバリエーション</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {colorOptions.map((opt) => {
                const isSelected = (settings.joyConColor || 'neon') === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => {
                      sound.playSelect();
                      onUpdateSettings({ ...settings, joyConColor: opt.id });
                    }}
                    className={`flex items-center justify-between p-3 rounded-2xl border-2 transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
                        : 'border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1">
                        <div className={`w-4 h-9 rounded-md ${opt.leftColor}`} />
                        <div className={`w-4 h-9 rounded-md ${opt.rightColor}`} />
                      </div>
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{opt.label}</span>
                    </div>
                    {isSelected && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controllers Joy-Con Graphic Preview */}
          <div className="flex items-center justify-center gap-8 py-4 bg-gray-50 dark:bg-neutral-800/60 rounded-2xl border border-gray-200 dark:border-neutral-700">
            {/* Left Joy-Con */}
            <div className="w-16 h-36 bg-[#ff4554] rounded-3xl p-3 flex flex-col justify-between items-center shadow-lg text-white">
              <div className="w-6 h-6 rounded-full bg-neutral-900 border-2 border-neutral-700 shadow-inner" />
              <div className="grid grid-cols-2 gap-1">
                <div className="w-3 h-3 rounded-full bg-neutral-900" />
                <div className="w-3 h-3 rounded-full bg-neutral-900" />
                <div className="w-3 h-3 rounded-full bg-neutral-900" />
                <div className="w-3 h-3 rounded-full bg-neutral-900" />
              </div>
              <div className="w-4 h-4 rounded bg-neutral-800" />
            </div>

            {/* Status */}
            <div className="text-center">
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>Joy-Con L/R 接続完了</span>
              </div>
              <p className="text-[11px] text-gray-500 mt-1">キーボード (← → Enter Space) でも操作OK</p>
            </div>

            {/* Right Joy-Con */}
            <div className="w-16 h-36 bg-[#00c3e3] rounded-3xl p-3 flex flex-col justify-between items-center shadow-lg text-white">
              <div className="w-4 h-4 rounded-full bg-neutral-800" />
              <div className="grid grid-cols-2 gap-1">
                <div className="w-3 h-3 rounded-full bg-neutral-900 text-[8px] font-bold flex items-center justify-center">X</div>
                <div className="w-3 h-3 rounded-full bg-neutral-900 text-[8px] font-bold flex items-center justify-center">A</div>
                <div className="w-3 h-3 rounded-full bg-neutral-900 text-[8px] font-bold flex items-center justify-center">Y</div>
                <div className="w-3 h-3 rounded-full bg-neutral-900 text-[8px] font-bold flex items-center justify-center">B</div>
              </div>
              <div className="w-6 h-6 rounded-full bg-neutral-900 border-2 border-neutral-700 shadow-inner" />
            </div>
          </div>

          {/* Sound & Vibration Test Effects */}
          <div>
            <h4 className="font-bold text-xs text-gray-700 dark:text-gray-300 mb-3">効果音・振動テスト</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={() => sound.playClick()}
                className="p-3 rounded-xl bg-gray-100 dark:bg-neutral-800 text-xs font-bold hover:bg-sky-500 hover:text-white transition-colors"
              >
                カーソル音 🎵
              </button>
              <button
                onClick={() => sound.playSelect()}
                className="p-3 rounded-xl bg-gray-100 dark:bg-neutral-800 text-xs font-bold hover:bg-sky-500 hover:text-white transition-colors"
              >
                決定チャイム ✨
              </button>
              <button
                onClick={() => sound.playShutter()}
                className="p-3 rounded-xl bg-gray-100 dark:bg-neutral-800 text-xs font-bold hover:bg-sky-500 hover:text-white transition-colors"
              >
                シャッター音 📸
              </button>
              <button
                onClick={handleTestVibrate}
                className="p-3 rounded-xl bg-gray-100 dark:bg-neutral-800 text-xs font-bold hover:bg-emerald-500 hover:text-white transition-colors"
              >
                HD振動テスト 📳
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
