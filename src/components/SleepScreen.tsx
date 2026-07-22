import React, { useState, useEffect } from 'react';
import { sound } from '../utils/sound';
import { Moon, Sparkles, Power } from 'lucide-react';

interface SleepScreenProps {
  isOpen: boolean;
  onWake: () => void;
}

export const SleepScreen: React.FC<SleepScreenProps> = ({ isOpen, onWake }) => {
  const [clickCount, setClickCount] = useState<number>(0);
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setClickCount(0);
      const updateTime = () => {
        const now = new Date();
        setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      };
      updateTime();
      const interval = setInterval(updateTime, 1000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClickToWake = () => {
    sound.playClick();
    const nextCount = clickCount + 1;
    setClickCount(nextCount);

    if (nextCount >= 3) {
      sound.playWake();
      onWake();
    }
  };

  return (
    <div
      onClick={handleClickToWake}
      className="fixed inset-0 z-50 bg-black text-white flex flex-col items-center justify-between p-8 select-none cursor-pointer animate-fade-in"
    >
      {/* Top Status */}
      <div className="w-full flex items-center justify-between text-neutral-500 font-mono text-xs">
        <div className="flex items-center gap-2">
          <Moon className="w-4 h-4 text-indigo-400 animate-pulse" />
          <span>SLEEP MODE</span>
        </div>
        <div>NINTENDO SWITCH WEB</div>
      </div>

      {/* Center Clock & Unlock Hint */}
      <div className="flex flex-col items-center gap-6">
        <div className="text-7xl sm:text-9xl font-black tracking-widest text-neutral-200 font-mono drop-shadow-2xl">
          {timeStr || '12:00'}
        </div>

        {/* Unlock Button Counter */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-3">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={`w-6 h-6 rounded-full border-2 border-sky-400 flex items-center justify-center transition-all ${
                  clickCount >= step ? 'bg-sky-400 scale-110 shadow-lg shadow-sky-400/50' : 'bg-transparent'
                }`}
              >
                {clickCount >= step && <span className="w-2 h-2 rounded-full bg-white" />}
              </div>
            ))}
          </div>

          <div className="text-sm font-bold text-sky-400 tracking-wider animate-pulse flex items-center gap-2">
            <Power className="w-4 h-4" />
            <span>画面を3回タップしてスリープ解除 ({3 - clickCount}回)</span>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="text-xs text-neutral-600 font-medium">
        Click / Tap anywhere 3 times to return to HOME
      </div>
    </div>
  );
};
