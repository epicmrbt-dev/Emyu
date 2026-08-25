import React, { useState, useEffect, useRef } from 'react';
import { WebApp, AlbumItem } from '../types';
import { sound } from '../utils/sound';
import { normalizeUrl } from '../utils/url';
import {
  Home,
  Camera,
  RefreshCw,
  ExternalLink,
  Minimize2,
  Maximize2,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Globe,
  Code,
  Sparkles,
} from 'lucide-react';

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
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadTimeout, setLoadTimeout] = useState<boolean>(false);
  const [useProxy, setUseProxy] = useState<boolean>(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const isHtmlApp = app.type === 'html' || Boolean(app.htmlCode);
  const targetUrl = app.url ? normalizeUrl(app.url) : '';
  const iframeSrc = !isHtmlApp
    ? useProxy
      ? `/api/proxy?url=${encodeURIComponent(targetUrl)}`
      : targetUrl
    : undefined;

  // Playtime timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Reset loading state when key or URL changes
  useEffect(() => {
    if (isHtmlApp) {
      setIsLoading(false);
      setLoadTimeout(false);
      return;
    }

    setIsLoading(true);
    setLoadTimeout(false);

    // If loading takes > 5 seconds, show warning banner about X-Frame-Options / slow loading
    const timeoutTimer = setTimeout(() => {
      setLoadTimeout(true);
    }, 5000);

    return () => clearTimeout(timeoutTimer);
  }, [iframeKey, app.url, isHtmlApp]);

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

  const handleOpenExternal = () => {
    sound.playClick();
    if (isHtmlApp && app.htmlCode) {
      const blob = new Blob([app.htmlCode], { type: 'text/html;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank');
    } else if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleOpenPopupWindow = () => {
    sound.playClick();
    if (isHtmlApp && app.htmlCode) {
      const blob = new Blob([app.htmlCode], { type: 'text/html;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      window.open(
        blobUrl,
        app.title,
        'width=1280,height=800,menubar=no,toolbar=no,location=no,status=no,resizable=yes'
      );
    } else if (targetUrl) {
      window.open(
        targetUrl,
        app.title,
        'width=1280,height=800,menubar=no,toolbar=no,location=no,status=no,resizable=yes'
      );
    }
  };

  // Screenshot capture feature
  const handleTakeScreenshot = () => {
    sound.playShutter();

    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 1280, 720);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 48px sans-serif';
      ctx.fillText(app.title, 80, 120);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '24px sans-serif';
      ctx.fillText(isHtmlApp ? `Type: HTML5 App (Embedded Emulator)` : `URL: ${targetUrl}`, 80, 170);
      ctx.fillText(`Captured: ${new Date().toLocaleString()}`, 80, 210);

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
      ctx.fillText(`Category: ${app.category || (isHtmlApp ? 'HTML5 Game' : 'Web App')}`, 140, 480);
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
    <div className="fixed inset-0 z-50 bg-neutral-950 flex flex-col w-screen h-screen overflow-hidden">
      {/* Top Control Bar - Flex header layout so iframe mouse interactions aren't blocked */}
      <header
        className={`w-full bg-neutral-900 border-b border-neutral-800 text-white flex items-center justify-between px-4 sm:px-6 transition-all duration-300 shrink-0 z-30 select-none ${
          isOverlayMinimized ? 'h-0 py-0 border-b-0 overflow-hidden' : 'h-14 py-2'
        }`}
      >
        {/* Left: App title & Session Timer & Badge */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg overflow-hidden bg-neutral-800 border border-neutral-700 shrink-0">
            <img src={app.iconUrl} alt={app.title} className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-bold truncate max-w-[140px] sm:max-w-xs">{app.title}</h3>
              {isHtmlApp ? (
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-extrabold flex items-center gap-1 border border-emerald-500/30">
                  <Code className="w-3 h-3" />
                  <span>HTML5 エミュレータ直接実行</span>
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-400 font-mono text-[10px] font-extrabold border border-sky-500/30 hidden sm:inline-block">
                  WEB
                </span>
              )}
            </div>
            <div className="text-[10px] text-sky-400 font-mono">時間: {formatSessionTime(sessionSeconds)}</div>
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Proxy Mode Toggle (Only for external URLs) */}
          {!isHtmlApp && (
            <button
              onClick={() => {
                sound.playClick();
                setUseProxy(!useProxy);
                setIframeKey((prev) => prev + 1);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all active:scale-95 shadow-md flex items-center gap-1.5 ${
                useProxy
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-neutral-800 hover:bg-neutral-700 text-gray-300'
              }`}
              title={useProxy ? 'プロキシ制限解除モード（ON）' : '直接読み込みモード'}
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{useProxy ? '制限解除ON' : '直接モード'}</span>
            </button>
          )}

          {/* Screenshot Button */}
          <button
            id="screenshot-btn"
            onClick={handleTakeScreenshot}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all active:scale-95 shadow-md"
            title="スクリーンショットを撮影"
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden md:inline">キャプチャ</span>
          </button>

          {/* Reload Page / Restart HTML Code */}
          <button
            onClick={() => {
              sound.playClick();
              setIframeKey((prev) => prev + 1);
            }}
            className="p-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-gray-200 transition-colors"
            title={isHtmlApp ? 'HTMLコードを再起動' : '再読み込み'}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          {/* Open Direct in New Tab (Optional) */}
          <button
            onClick={handleOpenExternal}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all active:scale-95 shadow-md"
            title="新しいタブで開く"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">別タブ</span>
          </button>

          {/* Minimize Header Toggle */}
          <button
            onClick={() => setIsOverlayMinimized(true)}
            className="p-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-gray-300 transition-colors"
            title="バーを最小化"
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>

          {/* Home Button */}
          <button
            id="url-player-home-btn"
            onClick={handleHomeClick}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold transition-all active:scale-95 shadow-md ml-1"
            title="HOME画面に戻る"
          >
            <Home className="w-3.5 h-3.5" />
            <span>HOME</span>
          </button>
        </div>
      </header>

      {/* Restore Bar Floating Toggle when Minimized */}
      {isOverlayMinimized && (
        <button
          onClick={() => setIsOverlayMinimized(false)}
          className="fixed top-3 right-4 z-40 p-2 rounded-full bg-neutral-900/90 text-white border border-neutral-700 hover:bg-neutral-800 backdrop-blur-md shadow-xl transition-all hover:scale-105 active:scale-95"
          title="コントロールバーを表示"
        >
          <Maximize2 className="w-4 h-4 text-sky-400" />
        </button>
      )}

      {/* Toast Notification for Screenshot */}
      {showCapturedToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 text-white text-xs font-bold shadow-2xl animate-bounce">
          <CheckCircle className="w-4 h-4" />
          <span>スクリーンショットをアルバムに保存しました！ 📸</span>
        </div>
      )}

      {/* Iframe Viewport Container */}
      <div className="flex-1 w-full h-full relative overflow-hidden bg-neutral-900">
        {/* Loading Spinner overlay (only for remote URLs) */}
        {!isHtmlApp && isLoading && (
          <div className="absolute inset-0 z-20 bg-neutral-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-white text-center">
            <div className="w-16 h-16 mb-4 rounded-2xl overflow-hidden bg-neutral-800 border border-neutral-700 p-2 shadow-xl animate-pulse">
              <img src={app.iconUrl} alt={app.title} className="w-full h-full object-cover rounded-xl" />
            </div>
            <div className="flex items-center gap-2 text-sky-400 font-bold text-base mb-1">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Webアプリを読み込み中...</span>
            </div>
            <p className="text-xs text-gray-400 max-w-sm truncate">{targetUrl}</p>
          </div>
        )}

        {/* Slow Loading / X-Frame-Options Warning Ribbon (only for remote URLs) */}
        {!isHtmlApp && loadTimeout && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-30 w-full max-w-2xl px-4">
            <div className="bg-amber-950/95 border border-amber-600/60 text-amber-100 rounded-2xl p-3 shadow-2xl backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                <span>
                  画面が表示されない・固まっている場合はセキュリティ制限（X-Frame-Options）の可能性があります。
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleOpenExternal}
                  className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold flex items-center gap-1 shadow-md transition-all active:scale-95"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>新しいタブで開く</span>
                </button>
                <button
                  onClick={handleOpenPopupWindow}
                  className="px-2.5 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold flex items-center gap-1 transition-all"
                  title="ポップアップウィンドウで開く"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">別窓</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Embedded Application / Game iFrame */}
        {isHtmlApp ? (
          <iframe
            key={iframeKey}
            ref={iframeRef}
            srcDoc={app.htmlCode || '<h1>No HTML content</h1>'}
            title={app.title}
            className="w-full h-full border-0 bg-white"
            onLoad={() => setIsLoading(false)}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; camera; microphone; geolocation; display-capture"
            sandbox="allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-presentation allow-same-origin allow-scripts allow-downloads allow-pointer-lock"
          />
        ) : (
          <iframe
            key={iframeKey}
            ref={iframeRef}
            src={iframeSrc}
            title={app.title}
            className="w-full h-full border-0 bg-white"
            onLoad={() => setIsLoading(false)}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; camera; microphone; geolocation; display-capture"
            sandbox="allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-presentation allow-same-origin allow-scripts allow-downloads allow-pointer-lock"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
      </div>
    </div>
  );
};
