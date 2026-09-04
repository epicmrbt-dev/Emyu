import React, { useState, useEffect, useRef } from 'react';
import { WebApp, AlbumItem } from '../types';
import { sound } from '../utils/sound';
import {
  Home,
  Camera,
  RotateCw,
  Maximize2,
  Minimize2,
  Smartphone,
  Info,
  Terminal,
  Play,
  Shield,
  Layers,
  FileCode,
  HardDrive,
  Cpu,
  Wifi,
  Battery,
  ChevronLeft,
  Circle,
  Square,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

interface ApkPlayerProps {
  app: WebApp;
  onClose: (playedMinutes: number) => void;
  onAddScreenshot: (item: AlbumItem) => void;
}

export const ApkPlayer: React.FC<ApkPlayerProps> = ({ app, onClose, onAddScreenshot }) => {
  const [sessionSeconds, setSessionSeconds] = useState<number>(0);
  const [isPortrait, setIsPortrait] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'screen' | 'info' | 'logcat'>('screen');
  const [showCapturedToast, setShowCapturedToast] = useState<boolean>(false);
  const [restartKey, setRestartKey] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<string>('12:00');
  const [logMessages, setLogMessages] = useState<string[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const screenIframeRef = useRef<HTMLIFrameElement>(null);

  const apk = app.apkInfo;
  const isWebBased = apk?.isWebBased || !!app.htmlCode;
  const htmlContent = apk?.entryHtml || app.htmlCode || '';

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Update virtual clock
  useEffect(() => {
    const updateClock = () => {
      const d = new Date();
      const h = d.getHours().toString().padStart(2, '0');
      const m = d.getMinutes().toString().padStart(2, '0');
      setCurrentTime(`${h}:${m}`);
    };
    updateClock();
    const clockInterval = setInterval(updateClock, 10000);
    return () => clearInterval(clockInterval);
  }, []);

  // Generate realistic Android Logcat logs
  useEffect(() => {
    const pkg = apk?.packageName || 'com.android.app';
    const mainAct = apk?.mainActivity || `${pkg}.MainActivity`;
    const logs = [
      `[${currentTime}:01.102] I/ActivityTaskManager: START u0 {act=android.intent.action.MAIN cat=[android.intent.category.LAUNCHER] flg=0x10200000 cmp=${pkg}/${mainAct}}`,
      `[${currentTime}:01.145] I/Zygote: Forking process ${pkg} (PID: 12480, UID: 10184)`,
      `[${currentTime}:01.210] D/dalvikvm: DexOpt: load classes.dex (${apk?.dexClassCount || 128} classes registered)`,
      `[${currentTime}:01.290] I/LoadedApk: Binding application ${pkg} (Version: ${apk?.versionName || '1.0.0'}, TargetSDK: ${apk?.targetSdkVersion || 34})`,
      `[${currentTime}:01.320] D/OpenGLRenderer: Enabling hardware accelerated canvas (Vulkan 1.3 backend)`,
      `[${currentTime}:01.360] I/SurfaceFlinger: Bootstrapping Android Surface [1080x2400 @ 60Hz]`,
      `[${currentTime}:01.405] D/AudioTrack: Audio output stream initialized (SampleRate: 48000Hz, Channels: Stereo)`,
      `[${currentTime}:01.450] I/Activity: Activity ${mainAct} state transitioned to RESUMED`,
      `[${currentTime}:01.480] I/Choreographer: Render loop active. 0 jank frames detected.`,
    ];
    setLogMessages(logs);

    // Simulate occasional runtime logs
    const interval = setInterval(() => {
      setLogMessages((prev) => {
        const timeStr = new Date().toLocaleTimeString();
        const rand = Math.random();
        let newLog = '';
        if (rand < 0.3) {
          newLog = `[${timeStr}] D/InputDispatcher: TouchEvent ACTION_MOVE/UP processed at 60Hz`;
        } else if (rand < 0.6) {
          newLog = `[${timeStr}] D/SurfaceView: VSync signal processed on display thread`;
        } else {
          newLog = `[${timeStr}] D/Choreographer: Frame draw time: ${(Math.random() * 4 + 8).toFixed(1)}ms`;
        }
        return [...prev.slice(-30), newLog];
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [apk, currentTime, restartKey]);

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

  const handleCaptureScreenshot = () => {
    sound.playShutter();
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Create screenshot poster
      const grad = ctx.createLinearGradient(0, 0, 1280, 720);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);

      // Title & watermark
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 36px -apple-system, sans-serif';
      ctx.fillText(app.title, 60, 100);

      ctx.fillStyle = '#a3e635';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(`Android APK: ${apk?.packageName || 'Application'}`, 60, 140);

      // Frame mock
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(380, 180, 520, 500, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '16px -apple-system, sans-serif';
      ctx.fillText(`Captured on Nintendo Switch Launcher • ${new Date().toLocaleString()}`, 60, 680);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      const newAlbumItem: AlbumItem = {
        id: `shot-${Date.now()}`,
        appId: app.id,
        appTitle: app.title,
        type: 'image',
        dataUrl,
        timestamp: new Date().toISOString(),
        caption: `Android APK: ${app.title}`,
      };

      onAddScreenshot(newAlbumItem);
      setShowCapturedToast(true);
      setTimeout(() => setShowCapturedToast(false), 2600);
    }
  };

  const handleRestart = () => {
    sound.playSelect();
    setRestartKey((prev) => prev + 1);
  };

  const handleToggleOrientation = () => {
    sound.playClick();
    setIsPortrait((prev) => !prev);
  };

  const handleOpenPopup = () => {
    sound.playClick();
    if (htmlContent) {
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank', 'width=420,height=780');
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-[#0c0d14] flex flex-col items-center justify-between select-none animate-fade-in text-white"
    >
      {/* Top Switch Controls Bar */}
      <div className="w-full h-14 bg-neutral-900/95 border-b border-neutral-800 px-4 sm:px-8 flex items-center justify-between z-20 backdrop-blur-md shadow-lg">
        {/* Left: App Title & Android Badge */}
        <div className="flex items-center gap-3">
          <img
            src={app.iconUrl}
            alt={app.title}
            className="w-8 h-8 rounded-lg object-cover border border-neutral-700 shadow"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm sm:text-base text-white tracking-wide truncate max-w-[200px] sm:max-w-xs">
                {app.title}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-lime-500/20 text-lime-400 border border-lime-500/30 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                <Smartphone className="w-3 h-3" />
                <span>APK</span>
              </span>
            </div>
            <div className="text-[10px] text-neutral-400 font-mono hidden sm:block truncate max-w-sm">
              {apk?.packageName || 'Android Package'} • v{apk?.versionName || '1.0.0'}
            </div>
          </div>
        </div>

        {/* Center: Tabs & Timer */}
        <div className="flex items-center gap-2">
          <div className="flex bg-neutral-800 p-1 rounded-xl border border-neutral-700">
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('screen');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'screen'
                  ? 'bg-sky-500 text-white shadow'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>画面</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('info');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'info'
                  ? 'bg-sky-500 text-white shadow'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>APK情報</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('logcat');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'logcat'
                  ? 'bg-sky-500 text-white shadow'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Logcat</span>
            </button>
          </div>

          <span className="hidden md:inline-block font-mono text-xs text-neutral-400 bg-neutral-800/80 px-2.5 py-1 rounded-md border border-neutral-700">
            {formatSessionTime(sessionSeconds)}
          </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Rotate Device (Portrait / Landscape) */}
          <button
            onClick={handleToggleOrientation}
            className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all"
            title={isPortrait ? '横画面に回転' : '縦画面に回転'}
          >
            <RotateCw className="w-4 h-4" />
          </button>

          {/* Restart */}
          <button
            onClick={handleRestart}
            className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all"
            title="アプリを再起動"
          >
            <Play className="w-4 h-4" />
          </button>

          {/* Screenshot */}
          <button
            onClick={handleCaptureScreenshot}
            className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all"
            title="スクリーンショット撮影"
          >
            <Camera className="w-4 h-4" />
          </button>

          {/* Open in popup / new window */}
          {htmlContent && (
            <button
              onClick={handleOpenPopup}
              className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all"
              title="別ウィンドウで開く"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          )}

          {/* HOME Button (Close) */}
          <button
            onClick={handleHomeClick}
            className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs shadow-md transition-all active:scale-95 ml-2"
          >
            <Home className="w-4 h-4" />
            <span>HOME</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full flex items-center justify-center p-2 sm:p-4 overflow-hidden relative">
        {/* TAB 1: Android Virtual Device Screen */}
        {activeTab === 'screen' && (
          <div
            className={`transition-all duration-300 flex flex-col items-center justify-center ${
              isPortrait
                ? 'w-[360px] max-w-[94vw] h-[640px] max-h-[85vh]'
                : 'w-[680px] max-w-[94vw] h-[400px] max-h-[85vh]'
            }`}
          >
            {/* Realistic Modern Android Phone Frame */}
            <div className="w-full h-full bg-[#17181c] rounded-[36px] p-3 shadow-2xl border-4 border-neutral-700 flex flex-col relative overflow-hidden ring-1 ring-white/10">
              {/* Phone Speaker & Camera Notch */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-4 bg-black/80 rounded-full z-30 flex items-center justify-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-900 border border-neutral-700" />
                <div className="w-8 h-1 bg-neutral-800 rounded-full" />
              </div>

              {/* Android Top Status Bar */}
              <div className="w-full h-7 px-5 flex items-center justify-between text-[11px] font-medium text-neutral-300 z-20 shrink-0 select-none">
                <span className="font-bold">{currentTime}</span>
                <div className="flex items-center gap-2 text-neutral-400">
                  <Wifi className="w-3.5 h-3.5" />
                  <Battery className="w-4 h-4" />
                </div>
              </div>

              {/* Inner Screen Display */}
              <div className="flex-1 w-full bg-black rounded-[24px] overflow-hidden relative flex flex-col">
                {htmlContent ? (
                  /* Webview/Hybrid/Canvas APK Player */
                  <iframe
                    key={restartKey}
                    ref={screenIframeRef}
                    srcDoc={htmlContent}
                    title={app.title}
                    sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"
                    className="w-full h-full border-none bg-black"
                  />
                ) : (
                  /* Native APK Virtual Container View */
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-neutral-900 to-black space-y-4">
                    <div className="relative">
                      <img
                        src={app.iconUrl}
                        alt={app.title}
                        className="w-20 h-20 rounded-2xl object-cover shadow-2xl border-2 border-lime-500/40 animate-pulse"
                      />
                      <div className="absolute -bottom-2 -right-2 bg-lime-500 text-black p-1 rounded-full shadow">
                        <Smartphone className="w-4 h-4" />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-white">{app.title}</h3>
                      <p className="text-xs text-lime-400 font-mono mt-0.5">{apk?.packageName}</p>
                    </div>

                    <div className="p-4 rounded-xl bg-neutral-800/80 border border-neutral-700 text-xs text-neutral-300 max-w-xs space-y-2 text-left">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-neutral-400">パッケージ名:</span>
                        <span className="font-mono text-white truncate max-w-[140px]">{apk?.packageName}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-neutral-400">バージョン:</span>
                        <span className="font-mono text-white">v{apk?.versionName || '1.0.0'}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-neutral-400">Target SDK:</span>
                        <span className="font-mono text-white">Android {apk?.targetSdkVersion || 34}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-neutral-400">DEXクラス数:</span>
                        <span className="font-mono text-white">{apk?.dexClassCount || 64} クラス</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-lime-400 bg-lime-950/40 px-3 py-1.5 rounded-lg border border-lime-800/50">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>Android VMコンテナで正常にロードされました</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Android Bottom Navigation Bar (Back, Home, Recents) */}
              <div className="w-full h-8 px-8 flex items-center justify-around text-neutral-500 shrink-0">
                <button
                  onClick={() => sound.playClick()}
                  className="p-1 hover:text-white transition-colors"
                  title="戻る (Back)"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => sound.playSelect()}
                  className="p-1 hover:text-white transition-colors"
                  title="ホーム (Home)"
                >
                  <Circle className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => sound.playOption()}
                  className="p-1 hover:text-white transition-colors"
                  title="履歴 (Recents)"
                >
                  <Square className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: APK Metadata & Inspector */}
        {activeTab === 'info' && (
          <div className="w-full max-w-2xl bg-neutral-900/90 border border-neutral-800 rounded-3xl p-6 shadow-2xl space-y-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center gap-4 pb-4 border-b border-neutral-800">
              <img
                src={app.iconUrl}
                alt={app.title}
                className="w-16 h-16 rounded-2xl object-cover border border-neutral-700 shadow-md"
              />
              <div>
                <h3 className="text-xl font-black text-white">{app.title}</h3>
                <p className="text-xs font-mono text-lime-400">{apk?.packageName}</p>
                <p className="text-xs text-neutral-400 mt-1">
                  ファイル名: {apk?.fileName} ({Math.round(((apk?.fileSize || 0) / 1024 / 1024) * 10) / 10} MB)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-neutral-800/70 border border-neutral-700/80 space-y-2">
                <div className="flex items-center gap-2 text-sky-400 text-xs font-bold">
                  <Cpu className="w-4 h-4" />
                  <span>アプリ基本情報</span>
                </div>
                <div className="text-xs space-y-1 text-neutral-300">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Version Name:</span>
                    <span className="font-mono">{apk?.versionName || '1.0.0'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Version Code:</span>
                    <span className="font-mono">{apk?.versionCode || 1}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Min SDK:</span>
                    <span className="font-mono">API {apk?.minSdkVersion || 21}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Target SDK:</span>
                    <span className="font-mono">API {apk?.targetSdkVersion || 34}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-800/70 border border-neutral-700/80 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                  <Layers className="w-4 h-4" />
                  <span>パッケージ構成</span>
                </div>
                <div className="text-xs space-y-1 text-neutral-300">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Main Activity:</span>
                    <span className="font-mono truncate max-w-[120px]">{apk?.mainActivity?.split('.').pop()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">DEX クラス数:</span>
                    <span className="font-mono">{apk?.dexClassCount || 128} クラス</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">アプリ構造:</span>
                    <span className="font-bold text-lime-400">{isWebBased ? 'Hybrid / Web' : 'Native Dalvik'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Permissions */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
                <Shield className="w-4 h-4" />
                <span>要求権限 (Permissions: {apk?.permissions?.length || 0})</span>
              </div>
              <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-2 rounded-xl bg-neutral-800/50 border border-neutral-700">
                {apk?.permissions && apk.permissions.length > 0 ? (
                  apk.permissions.map((perm, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-neutral-800 text-neutral-300 border border-neutral-700 text-[11px] font-mono"
                    >
                      {perm.replace('android.permission.', '')}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-neutral-500">特別な権限要求はありません</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Logcat Console */}
        {activeTab === 'logcat' && (
          <div className="w-full max-w-3xl h-[80vh] bg-black/90 border border-neutral-800 rounded-3xl p-4 shadow-2xl flex flex-col font-mono text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800 text-neutral-400">
              <div className="flex items-center gap-2 text-lime-400 font-bold">
                <Terminal className="w-4 h-4" />
                <span>Android Logcat Console (PID: 12480)</span>
              </div>
              <span className="text-[10px] text-neutral-500">Filter: {apk?.packageName}</span>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1 text-[11px] text-neutral-300">
              {logMessages.map((msg, i) => {
                const isError = msg.includes('E/');
                const isWarn = msg.includes('W/');
                const isInfo = msg.includes('I/');
                return (
                  <div
                    key={i}
                    className={`leading-relaxed break-all ${
                      isError
                        ? 'text-rose-400'
                        : isWarn
                        ? 'text-amber-400'
                        : isInfo
                        ? 'text-sky-300'
                        : 'text-neutral-300'
                    }`}
                  >
                    {msg}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Captured Screenshot Toast */}
        {showCapturedToast && (
          <div className="absolute top-6 right-6 bg-lime-600 text-white px-5 py-2.5 rounded-2xl shadow-2xl text-xs font-bold flex items-center gap-2 border border-lime-400/50 animate-bounce z-50">
            <Camera className="w-4 h-4" />
            <span>アルバムに保存しました！</span>
          </div>
        )}
      </div>
    </div>
  );
};
