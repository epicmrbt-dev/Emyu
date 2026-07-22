import React from 'react';
import { AppSettings } from '../types';
import { sound } from '../utils/sound';
import { X, Gamepad2, Volume2, VolumeX, Radio, CheckCircle2 } from 'lucide-react';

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

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-2xl bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-neutral-800">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-gray-200 dark:border-neutral-800 bg-emerald-600 text-white">
          <div className="flex items-center gap-3">
            <Gamepad2 className="w-8 h-8" />
            <div>
              <h2 className="text-xl font-black">コントローラーと操作設定</h2>
              <p className="text-xs text-emerald-100">Joy-Con接続状態とサウンドテスト</p>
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

        <div className="p-6 space-y-6">
          {/* Controllers Joy-Con Graphic */}
          <div className="flex items-center justify-center gap-8 py-4 bg-gray-50 dark:bg-neutral-800/60 rounded-2xl border border-gray-200 dark:border-neutral-700">
            {/* Left Joy-Con (Neon Blue) */}
            <div className="w-16 h-36 bg-sky-500 rounded-3xl p-3 flex flex-col justify-between items-center shadow-lg text-white">
              <div className="w-6 h-6 rounded-full bg-neutral-900 border-2 border-neutral-700 shadow-inner" />
              <div className="grid grid-cols-2 gap-1">
                <div className="w-3 h-3 rounded-full bg-neutral-900" />
                <div className="w-3 h-3 rounded-full bg-neutral-900" />
                <div className="w-3 h-3 rounded-full bg-neutral-900" />
                <div className="w-3 h-3 rounded-full bg-neutral-900" />
              </div>
              <div className="w-4 h-4 rounded bg-neutral-800" />
            </div>

            {/* Screen Divider */}
            <div className="text-center">
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>Joy-Con L/R 通信正常</span>
              </div>
              <p className="text-[11px] text-gray-500 mt-1">キーボード (← → Enter Space) 操作可能</p>
            </div>

            {/* Right Joy-Con (Neon Red) */}
            <div className="w-16 h-36 bg-rose-500 rounded-3xl p-3 flex flex-col justify-between items-center shadow-lg text-white">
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

          {/* Sound Test Effects */}
          <div>
            <h4 className="font-bold text-xs text-gray-700 dark:text-gray-300 mb-3">効果音の動作テスト</h4>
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
                onClick={() => sound.playWake()}
                className="p-3 rounded-xl bg-gray-100 dark:bg-neutral-800 text-xs font-bold hover:bg-sky-500 hover:text-white transition-colors"
              >
                起動チャイム 🔔
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
