import React, { useState, useEffect } from 'react';
import { sound } from '../utils/sound';
import { Wifi, Battery, Lock, Sparkles, ChevronRight, Newspaper, Gamepad2 } from 'lucide-react';

interface SleepScreenProps {
  isOpen: boolean;
  onWake: () => void;
  onOpenNews?: () => void;
}

export const SleepScreen: React.FC<SleepScreenProps> = ({ isOpen, onWake, onOpenNews }) => {
  const [clickCount, setClickCount] = useState<number>(0);
  const [lastButton, setLastButton] = useState<string>('Touch');
  const [timeStr, setTimeStr] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');
  const [isUnlocking, setIsUnlocking] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setClickCount(0);
      setIsUnlocking(false);
      const updateClock = () => {
        const now = new Date();
        setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
        
        const days = ['日', '月', '火', '水', '木', '金', '土'];
        const m = now.getMonth() + 1;
        const d = now.getDate();
        const day = days[now.getDay()];
        setDateStr(`${m}月${d}日 (${day})`);
      };
      updateClock();
      const interval = setInterval(updateClock, 1000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  // Keyboard navigation on lock screen
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      const key = e.key.toUpperCase();
      let soundType: 'normal' | 'squeak' | 'boing' | 'thud' | 'horn' = 'normal';

      if (['Z', 'L'].includes(key)) soundType = 'horn';
      else if (['R'].includes(key)) soundType = 'boing';
      else if (['ARROWUP', 'ARROWDOWN', 'ARROWLEFT', 'ARROWRIGHT'].includes(key)) soundType = 'thud';

      triggerTap(key.length === 1 ? key : 'A', soundType);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, clickCount]);

  if (!isOpen) return null;

  const triggerTap = (btnName: string, soundType: 'normal' | 'squeak' | 'boing' | 'thud' | 'horn' = 'normal') => {
    sound.playLockTap(soundType);
    setLastButton(btnName);
    const next = clickCount + 1;
    setClickCount(next);

    if (next >= 3) {
      setIsUnlocking(true);
      setTimeout(() => {
        sound.playSnap();
        onWake();
      }, 150);
    }
  };

  return (
    <div
      onClick={() => triggerTap('Touch', 'normal')}
      className={`fixed inset-0 z-50 bg-[#121212] text-white flex flex-col justify-between p-6 sm:p-10 select-none cursor-pointer transition-all duration-300 ${
        isUnlocking ? 'scale-105 opacity-0' : 'opacity-100'
      }`}
    >
      {/* Top Header Bar */}
      <div className="w-full flex items-center justify-between text-neutral-400 text-xs font-semibold px-2">
        {/* Left: Lock Status & Time */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sky-400">
            <Lock className="w-4 h-4" />
            <span className="tracking-wider uppercase font-bold text-[11px]">Locked</span>
          </div>
          <div className="flex items-center gap-1.5 text-neutral-300">
            <Wifi className="w-4 h-4 text-emerald-400" />
            <Battery className="w-4 h-4 text-emerald-400" />
            <span className="font-mono text-xs">95%</span>
          </div>
        </div>

        {/* Right: Switch Joy-Con Logo */}
        <div className="flex items-center gap-2 text-neutral-300 tracking-wider font-bold text-xs font-mono">
          <div className="w-4 h-4 rounded-sm border-2 border-white flex items-center justify-center p-0.5">
            <div className="w-1.5 h-2.5 bg-white rounded-l-sm mr-0.5" />
            <div className="w-1.5 h-2.5 bg-neutral-600 rounded-r-sm" />
          </div>
          <span>NINTENDO SWITCH</span>
        </div>
      </div>

      {/* Center Digital Clock & Date */}
      <div className="flex flex-col items-center justify-center my-auto gap-4">
        <div className="text-8xl sm:text-9xl font-light tracking-tight text-white font-sans drop-shadow-lg">
          {timeStr || '12:00'}
        </div>
        <div className="text-xl sm:text-2xl text-neutral-400 font-medium tracking-wide">
          {dateStr || '8月25日 (月)'}
        </div>

        {/* 3-Press Unlock Instruction Box */}
        <div className="mt-8 flex flex-col items-center gap-4 bg-neutral-900/80 border border-neutral-800 rounded-3xl px-8 py-5 backdrop-blur-md shadow-2xl">
          <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-neutral-200">
            <Gamepad2 className="w-5 h-5 text-sky-400 animate-pulse" />
            <span>同じボタンを 3回 押してください</span>
          </div>

          {/* 3 Interactive Switch Progress Rings */}
          <div className="flex items-center gap-4">
            {[1, 2, 3].map((step) => {
              const active = clickCount >= step;
              return (
                <div
                  key={step}
                  className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all duration-150 ${
                    active
                      ? 'border-sky-400 bg-sky-500 text-white scale-110 shadow-lg shadow-sky-500/50 ring-4 ring-sky-400/20'
                      : 'border-neutral-600 bg-neutral-800/60 text-neutral-400'
                  }`}
                >
                  {active ? (
                    <span className="text-xs font-black">{lastButton === 'Touch' ? '●' : lastButton}</span>
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-neutral-600" />
                  )}
                </div>
              );
            })}
          </div>

          <div className="text-xs text-neutral-500 font-medium">
            画面タップ または コントローラーのボタン (A / B / X / Y)
          </div>
        </div>

        {/* Quick Easter Egg Buttons Strip for touch / click */}
        <div className="flex items-center gap-2 mt-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => triggerTap('A', 'normal')}
            className="w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 text-sky-400 font-black text-xs border border-neutral-700 active:scale-90"
            title="Aボタン"
          >
            A
          </button>
          <button
            onClick={() => triggerTap('B', 'normal')}
            className="w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 text-rose-400 font-black text-xs border border-neutral-700 active:scale-90"
            title="Bボタン"
          >
            B
          </button>
          <button
            onClick={() => triggerTap('X', 'normal')}
            className="w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 text-amber-400 font-black text-xs border border-neutral-700 active:scale-90"
            title="Xボタン"
          >
            X
          </button>
          <button
            onClick={() => triggerTap('Y', 'normal')}
            className="w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 text-emerald-400 font-black text-xs border border-neutral-700 active:scale-90"
            title="Yボタン"
          >
            Y
          </button>
          <button
            onClick={() => triggerTap('ZL', 'horn')}
            className="px-2.5 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 text-purple-400 font-black text-xs border border-neutral-700 active:scale-90"
            title="ZL (クラクション音)"
          >
            ZL 📯
          </button>
          <button
            onClick={() => triggerTap('ZR', 'boing')}
            className="px-2.5 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 text-cyan-400 font-black text-xs border border-neutral-700 active:scale-90"
            title="ZR (バネ音)"
          >
            ZR 🌀
          </button>
        </div>
      </div>

      {/* Bottom Footer: News Peek Card & Wake Hint */}
      <div className="w-full flex items-end justify-between text-xs text-neutral-500">
        {/* Left: News Peek Card */}
        {onOpenNews && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              sound.playSelect();
              onWake();
              onOpenNews();
            }}
            className="flex items-center gap-3 p-2.5 pr-4 rounded-2xl bg-neutral-900/90 border border-neutral-800 text-neutral-300 hover:bg-neutral-800 transition-all hover:scale-105 active:scale-95 shadow-lg group max-w-xs"
          >
            <div className="w-8 h-8 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
              <Newspaper className="w-4 h-4" />
            </div>
            <div className="text-left min-w-0">
              <div className="text-[10px] text-red-400 font-bold uppercase">ゲームニュース</div>
              <div className="text-xs font-bold text-white truncate">最新トピックスをチェック</div>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-500 group-hover:text-white transition-colors" />
          </div>
        )}

        {/* Right: Hint */}
        <div className="text-right text-[11px] text-neutral-500 font-medium">
          画面またはコントローラーで解除
        </div>
      </div>
    </div>
  );
};

