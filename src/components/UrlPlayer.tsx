import React, { useState, useEffect, useRef } from 'react';
import { WebApp, AlbumItem } from '../types';
import { sound } from '../utils/sound';
import { Home, Camera, RefreshCw, ExternalLink, Minimize2, Maximize2, ShieldAlert, CheckCircle } from 'lucide-react';

interface UrlPlayerProps {
  app: WebApp;
  onClose: (playedMinutes: number) => void;
  onAddScreenshot: (item: AlbumItem) => void;
}

export const UrlPlayer: React.FC<UrlPlayerProps> = ({ app, onClose, onAddScreenshot }) => {
  const [sessionSeconds, setSessionSeconds] = useState<number>(0);
  const [isOverlayMinimized, setIsOverlayMinimized] = useState<boolean>(false);
  const [showCapturedToast, setShowCapturedToast] = useState<boolean>(false);
  const [iframeKey, setIframeKey] = useState<number>(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Playtime timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatSessionTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleHomeClick = () => {
    sound.playBack();
    const totalMinutes = Math.max(1, Math.round(sessionSeconds / 60));
    onClose(totalMinutes);
  };

  // Screenshot capture feature
  const handleTakeScreenshot = () => {
    sound.playShutter();

    // Create a canvas snapshot or representative image
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      // Draw backdrop gradient
      const grad = ctx.createLinearGradient(0, 0, 1280, 720);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);

      // Draw stylized app snapshot header
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 48px sans-serif';
      ctx.fillText(app.title, 80, 120);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '24px sans-serif';
      ctx.fillText(`URL: ${app.url}`, 80, 170);
      ctx.fillText(`Captured: ${new Date().toLocaleString()}`, 80, 210);

      // Draw game card box preview
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.roundRect(80, 260, 1120, 380, 24);
      ctx.fill();

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText('🎮 Screenshot Capture Session', 140, 340);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '28px sans-serif';
      ctx.fillText(`Active Play Time: ${formatSessionTime(sessionSeconds)}`, 140, 420);
      ctx.fillText(`Category: ${app.category || 'Web App'}`, 140, 480);
    }

    const dataUrl = canvas.toDataURL('image/png');

    const newScreenshot: AlbumItem = {
      id: `screenshot-${Date.now()}`,
      appId: app.id,
      appTitle: app.title,
      type: 'image',
      dataUrl: dataUrl,
      timestamp: new Date().toISOString(),
      caption: `${app.title} のスクリーンショット (${formatSessionTime(sessionSeconds)})`,
      favorite: false,
    };

    onAddScreenshot(newScreenshot);
    setShowCapturedToast(true);
    setTimeout(() => setShowCapturedToast(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col select-none overflow-hidden">
      {/* Top Floating Control Bar */}
      <div
        className={`absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 py-3 bg-neutral-900/90 text-white backdrop-blur-md border-b border-neutral-800 transition-transform duration-300 ${
          isOverlayMinimized ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        {/* Left: App title & Session Timer */}
        <div className="flex items-center gap-4">
          <div className="w-9 h-9 rounded-xl overflow-hidden bg-neutral-800 border border-neutral-700">
            <img src={app.iconUrl} alt={app.title} className="w-full h-full object-cover" />
          </div>
          <div>
            <h3 className="text-sm font-bold truncate max-w-[200px] sm:max-w-xs">{app.title}</h3>
            <div className="text-[11px] text-sky-400 font-mono">プレイ時間: {formatSessionTime(sessionSeconds)}</div>
          </div>
        </div>

        {/* Center/Right Action Buttons */}
        <div className="flex items-center gap-3">
          {/* Screenshot Button */}
          <button
            id="screenshot-btn"
            onClick={handleTakeScreenshot}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-md"
            title="スクリーンショットを撮影 (Take Screenshot)"
          >
            <Camera className="w-4 h-4" />
            <span className="hidden sm:inline">キャプチャ</span>
          </button>

          {/* Reload Page */}
          <button
            onClick={() => {
              sound.playClick();
              setIframeKey((prev) => prev + 1);
            }}
            className="p-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-gray-200 transition-colors"
            title="再読み込み (Reload)"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Open in New Tab */}
          <a
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-gray-200 transition-colors"
            title="新しいタブで開く (New Tab)"
          >
            <ExternalLink className="w-4 h-4" />
          </a>

          {/* Home Button */}
          <button
            id="url-player-home-btn"
            onClick={handleHomeClick}
            className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-md ml-2"
            title="HOME画面に戻る"
          >
            <Home className="w-4 h-4" />
            <span>HOME</span>
          </button>
        </div>
      </div>

      {/* Overlay Toggle Tab when minimized */}
      <button
        onClick={() => setIsOverlayMinimized(!isOverlayMinimized)}
        className="absolute top-2 right-6 z-30 p-2 rounded-full bg-neutral-900/80 text-white border border-neutral-700 hover:bg-neutral-800 backdrop-blur-sm"
        title={isOverlayMinimized ? 'コントロールバーを表示' : 'コントロールバーを隠す'}
      >
        {isOverlayMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
      </button>

      {/* Toast Notification for Screenshot */}
      {showCapturedToast && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 text-white text-xs font-bold shadow-2xl animate-bounce">
          <CheckCircle className="w-4 h-4" />
          <span>スクリーンショットをアルバムに保存しました！ 📸</span>
        </div>
      )}

      {/* Embedded App iFrame */}
      <div className="flex-1 w-full h-full relative pt-12">
        <iframe
          key={iframeKey}
          ref={iframeRef}
          src={app.url}
          title={app.title}
          className="w-full h-full border-0 bg-white"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
        />
      </div>
    </div>
  );
};
