import React from 'react';
import { JoyConColorScheme } from '../types';
import { sound } from '../utils/sound';
import { Camera, Home, Minus, Plus, Settings } from 'lucide-react';

interface JoyConFrameProps {
  children: React.ReactNode;
  enabled: boolean;
  colorScheme?: JoyConColorScheme;
  onNavigateLeft: () => void;
  onNavigateRight: () => void;
  onPressA: () => void;
  onPressB: () => void;
  onPressX: () => void;
  onPressY: () => void;
  onPressHome: () => void;
  onPressCapture: () => void;
  onPressPlus: () => void;
  onPressMinus: () => void;
}

export const JoyConFrame: React.FC<JoyConFrameProps> = ({
  children,
  enabled,
  colorScheme = 'neon',
  onNavigateLeft,
  onNavigateRight,
  onPressA,
  onPressB,
  onPressX,
  onPressY,
  onPressHome,
  onPressCapture,
  onPressPlus,
  onPressMinus,
}) => {
  if (!enabled) {
    return <div className="min-h-screen w-full flex flex-col">{children}</div>;
  }

  // Get color styles for Left and Right Joy-Cons
  const getJoyConColors = () => {
    switch (colorScheme) {
      case 'oled':
        return {
          leftBg: 'bg-slate-100 border-slate-300 text-slate-800',
          rightBg: 'bg-slate-100 border-slate-300 text-slate-800',
          accentLeft: '#64748b',
          accentRight: '#64748b',
        };
      case 'mario':
        return {
          leftBg: 'bg-red-600 border-red-700 text-white',
          rightBg: 'bg-red-600 border-red-700 text-white',
          accentLeft: '#b91c1c',
          accentRight: '#b91c1c',
        };
      case 'zelda':
        return {
          leftBg: 'bg-amber-600 border-amber-700 text-white',
          rightBg: 'bg-amber-500 border-amber-600 text-white',
          accentLeft: '#b45309',
          accentRight: '#b45309',
        };
      case 'splatoon':
        return {
          leftBg: 'bg-pink-600 border-pink-700 text-white',
          rightBg: 'bg-emerald-500 border-emerald-600 text-white',
          accentLeft: '#be185d',
          accentRight: '#047857',
        };
      case 'purple_green':
        return {
          leftBg: 'bg-purple-600 border-purple-700 text-white',
          rightBg: 'bg-green-500 border-green-600 text-white',
          accentLeft: '#7e22ce',
          accentRight: '#15803d',
        };
      case 'neon':
      default:
        return {
          leftBg: 'bg-[#ff4554] border-[#d93846] text-white',
          rightBg: 'bg-[#00c3e3] border-[#00a3bd] text-white',
          accentLeft: '#d93846',
          accentRight: '#00a3bd',
        };
    }
  };

  const colors = getJoyConColors();

  return (
    <div className="min-h-screen w-full bg-neutral-950 flex items-center justify-center p-2 sm:p-4 md:p-6 select-none overflow-x-auto">
      {/* Outer Console Housing (Black Frame) */}
      <div className="relative flex items-center justify-center w-full max-w-7xl bg-neutral-900 p-2 sm:p-4 rounded-[40px] border-4 border-neutral-800 shadow-2xl">
        
        {/* Left Joy-Con */}
        <div
          className={`hidden md:flex flex-col items-center justify-between w-24 lg:w-28 py-6 px-2 rounded-l-[36px] ${colors.leftBg} shadow-inner border-r-4 border-neutral-950 relative z-10 shrink-0 self-stretch`}
        >
          {/* Top L / ZL Shoulder Button Representation */}
          <div className="absolute -top-3 left-4 right-4 h-3 bg-neutral-800 rounded-t-md border-b border-neutral-900 shadow-md" />

          {/* Minus Button */}
          <div className="w-full flex justify-end pr-2">
            <button
              onClick={() => {
                sound.playClick();
                onPressMinus();
              }}
              className="w-7 h-2.5 bg-neutral-800 hover:bg-neutral-700 rounded-sm shadow active:scale-95 transition-transform flex items-center justify-center"
              title="[-] ボタン (設定)"
            >
              <Minus className="w-3 h-3 text-gray-300" />
            </button>
          </div>

          {/* Left Analog Stick */}
          <div className="my-4">
            <button
              onClick={() => {
                sound.playClick();
              }}
              className="w-14 h-14 rounded-full bg-neutral-800 border-4 border-neutral-900 shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform group"
              title="Lスティック"
            >
              <div className="w-8 h-8 rounded-full bg-neutral-700 group-hover:bg-neutral-600 border-2 border-neutral-800 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-neutral-900" />
              </div>
            </button>
          </div>

          {/* Left D-Pad Arrow Buttons */}
          <div className="relative w-20 h-20 my-2 flex items-center justify-center">
            {/* Top Arrow */}
            <button
              onClick={() => {
                sound.playClick();
              }}
              className="absolute top-0 w-6 h-6 rounded-full bg-neutral-800 hover:bg-neutral-700 border-2 border-neutral-900 shadow text-white flex items-center justify-center text-[10px] font-black active:scale-90"
              title="▲"
            >
              ▲
            </button>
            {/* Left Arrow (Navigate Carousel Left) */}
            <button
              onClick={() => {
                sound.playClick();
                onNavigateLeft();
              }}
              className="absolute left-0 w-6 h-6 rounded-full bg-neutral-800 hover:bg-neutral-700 border-2 border-neutral-900 shadow text-white flex items-center justify-center text-[10px] font-black active:scale-90"
              title="◄ 左へ移動"
            >
              ◄
            </button>
            {/* Right Arrow (Navigate Carousel Right) */}
            <button
              onClick={() => {
                sound.playClick();
                onNavigateRight();
              }}
              className="absolute right-0 w-6 h-6 rounded-full bg-neutral-800 hover:bg-neutral-700 border-2 border-neutral-900 shadow text-white flex items-center justify-center text-[10px] font-black active:scale-90"
              title="► 右へ移動"
            >
              ►
            </button>
            {/* Bottom Arrow */}
            <button
              onClick={() => {
                sound.playClick();
              }}
              className="absolute bottom-0 w-6 h-6 rounded-full bg-neutral-800 hover:bg-neutral-700 border-2 border-neutral-900 shadow text-white flex items-center justify-center text-[10px] font-black active:scale-90"
              title="▼"
            >
              ▼
            </button>
          </div>

          {/* Capture Screenshot Button */}
          <div className="mt-4">
            <button
              onClick={() => {
                sound.playShutter();
                onPressCapture();
              }}
              className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 border-2 border-neutral-900 rounded-md shadow flex items-center justify-center active:scale-90 transition-transform"
              title="キャプチャボタン (画面撮影)"
            >
              <div className="w-3.5 h-3.5 rounded-full border border-gray-300 flex items-center justify-center">
                <Camera className="w-2.5 h-2.5 text-gray-200" />
              </div>
            </button>
          </div>

          {/* Player LED Lights */}
          <div className="flex gap-1 mt-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400 animate-pulse" />
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
          </div>
        </div>

        {/* Central Console Display Screen Screen Bezel */}
        <div className="flex-1 min-w-0 bg-neutral-950 p-1 sm:p-2 rounded-2xl border-4 border-neutral-900 shadow-inner relative z-0 min-h-[600px] flex flex-col justify-between overflow-hidden">
          {children}
        </div>

        {/* Right Joy-Con */}
        <div
          className={`hidden md:flex flex-col items-center justify-between w-24 lg:w-28 py-6 px-2 rounded-r-[36px] ${colors.rightBg} shadow-inner border-l-4 border-neutral-950 relative z-10 shrink-0 self-stretch`}
        >
          {/* Top R / ZR Shoulder Button Representation */}
          <div className="absolute -top-3 left-4 right-4 h-3 bg-neutral-800 rounded-t-md border-b border-neutral-900 shadow-md" />

          {/* Plus Button */}
          <div className="w-full flex justify-start pl-2">
            <button
              onClick={() => {
                sound.playClick();
                onPressPlus();
              }}
              className="w-6 h-6 bg-neutral-800 hover:bg-neutral-700 rounded-full shadow active:scale-95 transition-transform flex items-center justify-center"
              title="[+] ボタン (設定)"
            >
              <Plus className="w-3.5 h-3.5 text-gray-300" />
            </button>
          </div>

          {/* Right Action Buttons (X, Y, A, B) */}
          <div className="relative w-20 h-20 my-2 flex items-center justify-center">
            {/* X Button (Top) */}
            <button
              onClick={() => {
                sound.playClick();
                onPressX();
              }}
              className="absolute top-0 w-6 h-6 rounded-full bg-neutral-800 hover:bg-neutral-700 border-2 border-neutral-900 shadow text-amber-400 flex items-center justify-center text-[11px] font-black active:scale-90"
              title="X ボタン (お気に入り/拡張)"
            >
              X
            </button>
            {/* Y Button (Left) */}
            <button
              onClick={() => {
                sound.playClick();
                onPressY();
              }}
              className="absolute left-0 w-6 h-6 rounded-full bg-neutral-800 hover:bg-neutral-700 border-2 border-neutral-900 shadow text-emerald-400 flex items-center justify-center text-[11px] font-black active:scale-90"
              title="Y ボタン (ニュース/Web Store)"
            >
              Y
            </button>
            {/* A Button (Right - Confirm / Start) */}
            <button
              onClick={() => {
                sound.playSelect();
                onPressA();
              }}
              className="absolute right-0 w-6 h-6 rounded-full bg-neutral-800 hover:bg-neutral-700 border-2 border-neutral-900 shadow text-sky-400 flex items-center justify-center text-[11px] font-black active:scale-90 ring-2 ring-sky-400/50"
              title="A ボタン (決定/起動)"
            >
              A
            </button>
            {/* B Button (Bottom - Back / Cancel) */}
            <button
              onClick={() => {
                sound.playBack();
                onPressB();
              }}
              className="absolute bottom-0 w-6 h-6 rounded-full bg-neutral-800 hover:bg-neutral-700 border-2 border-neutral-900 shadow text-rose-400 flex items-center justify-center text-[11px] font-black active:scale-90"
              title="B ボタン (戻る)"
            >
              B
            </button>
          </div>

          {/* Right Analog Stick */}
          <div className="my-4">
            <button
              onClick={() => {
                sound.playClick();
              }}
              className="w-14 h-14 rounded-full bg-neutral-800 border-4 border-neutral-900 shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform group"
              title="Rスティック"
            >
              <div className="w-8 h-8 rounded-full bg-neutral-700 group-hover:bg-neutral-600 border-2 border-neutral-800 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-neutral-900" />
              </div>
            </button>
          </div>

          {/* HOME Button */}
          <div className="mt-2">
            <button
              onClick={() => {
                sound.playSelect();
                onPressHome();
              }}
              className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 border-2 border-neutral-900 rounded-full shadow flex items-center justify-center active:scale-90 transition-transform ring-1 ring-neutral-700"
              title="HOMEボタン"
            >
              <Home className="w-3.5 h-3.5 text-gray-200" />
            </button>
          </div>

          {/* Player LED Lights */}
          <div className="flex gap-1 mt-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400 animate-pulse" />
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
          </div>
        </div>
      </div>
    </div>
  );
};
