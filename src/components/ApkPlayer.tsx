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
  Cpu,
  Wifi,
  Battery,
  ChevronLeft,
  Circle,
  Square,
  Sparkles,
  Cloud,
  Server,
  Gamepad2,
  Save,
  CheckCircle2,
  Send,
  Sliders,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface ApkPlayerProps {
  app: WebApp;
  onClose: (playedMinutes: number) => void;
  onAddScreenshot: (item: AlbumItem) => void;
}

type CloudRegion = 'tokyo' | 'osaka' | 'global';

export const ApkPlayer: React.FC<ApkPlayerProps> = ({ app, onClose, onAddScreenshot }) => {
  const [sessionSeconds, setSessionSeconds] = useState<number>(0);
  const [isPortrait, setIsPortrait] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'screen' | 'info' | 'logcat'>('screen');
  const [showCapturedToast, setShowCapturedToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('アルバムに保存しました！');
  const [restartKey, setRestartKey] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<string>('12:00');
  const [logMessages, setLogMessages] = useState<string[]>([]);
  const [customAdbCmd, setCustomAdbCmd] = useState<string>('');

  // Cloud Streaming State
  const [isBooting, setIsBooting] = useState<boolean>(true);
  const [bootStep, setBootStep] = useState<string>('クラウド仮想マシンを割り当て中...');
  const [cloudRegion, setCloudRegion] = useState<CloudRegion>('tokyo');
  const [cloudPing, setCloudPing] = useState<number>(14);
  const [cloudFps, setCloudFps] = useState<number>(60);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(false);
  const [showJoyConOverlay, setShowJoyConOverlay] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Native Simulation State
  const [nativeClickCount, setNativeClickCount] = useState<number>(0);
  const [nativeInputValue, setNativeInputValue] = useState<string>('');
  const [nativeActiveActivity, setNativeActiveActivity] = useState<string>('MainActivity');
  const [touchRipples, setTouchRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const screenIframeRef = useRef<HTMLIFrameElement>(null);

  const apk = app.apkInfo;
  const isWebBased = apk?.isWebBased || !!app.htmlCode;
  const htmlContent = apk?.entryHtml || app.htmlCode || '';

  // Cloud Boot Sequence simulation
  useEffect(() => {
    setIsBooting(true);
    setBootStep('クラウド仮想Android VMを割り当て中 (ARM64 8-Core)...');
    
    const t1 = setTimeout(() => {
      setBootStep(`APKパッケージ [${apk?.packageName || app.title}] をクラウドVMにロード中...`);
    }, 400);

    const t2 = setTimeout(() => {
      setBootStep('WebRTC 低遅延ストリーミング接続中 (60 FPS, 1080p)...');
    }, 800);

    const t3 = setTimeout(() => {
      setIsBooting(false);
    }, 1100);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [restartKey, apk, app.title]);

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Update virtual clock & ping jitter
  useEffect(() => {
    const updateClock = () => {
      const d = new Date();
      const h = d.getHours().toString().padStart(2, '0');
      const m = d.getMinutes().toString().padStart(2, '0');
      setCurrentTime(`${h}:${m}`);
      // Slight ping jitter for realism
      setCloudPing((prev) => {
        const base = cloudRegion === 'tokyo' ? 13 : cloudRegion === 'osaka' ? 18 : 34;
        const jitter = Math.floor(Math.random() * 4) - 2;
        return Math.max(8, base + jitter);
      });
    };
    updateClock();
    const clockInterval = setInterval(updateClock, 4000);
    return () => clearInterval(clockInterval);
  }, [cloudRegion]);

  // Generate realistic Android Logcat logs
  useEffect(() => {
    const pkg = apk?.packageName || 'com.android.app';
    const mainAct = apk?.mainActivity || `${pkg}.MainActivity`;
    const logs = [
      `[${currentTime}:00.010] I/CloudStreamManager: Connected to Cloud Android Worker [Region: ${cloudRegion.toUpperCase()}]`,
      `[${currentTime}:00.040] I/CloudStreamManager: WebRTC DataChannel established (Latency: ${cloudPing}ms, Video: H.264 60FPS)`,
      `[${currentTime}:00.102] I/ActivityTaskManager: START u0 {act=android.intent.action.MAIN cat=[android.intent.category.LAUNCHER] cmp=${pkg}/${mainAct}}`,
      `[${currentTime}:00.145] I/Zygote: Forking process ${pkg} (PID: 12480, UID: 10184, 64-bit)`,
      `[${currentTime}:00.210] D/dalvikvm: DexOpt: load classes.dex (${apk?.dexClassCount || 128} classes registered)`,
      `[${currentTime}:00.290] I/LoadedApk: Binding application ${pkg} (Version: ${apk?.versionName || '1.0.0'}, TargetSDK: ${apk?.targetSdkVersion || 34})`,
      `[${currentTime}:00.320] D/OpenGLRenderer: Enabling hardware accelerated canvas (Vulkan 1.3 Cloud GPU)`,
      `[${currentTime}:00.360] I/SurfaceFlinger: Bootstrapping Android Surface [1080x2400 @ 60Hz]`,
      `[${currentTime}:00.405] D/AudioTrack: Audio output stream initialized (SampleRate: 48000Hz, Stereo)`,
      `[${currentTime}:00.450] I/Activity: Activity ${mainAct} state transitioned to RESUMED`,
      `[${currentTime}:00.480] I/Choreographer: Render loop active. Cloud frame pacing stable at 60.0 FPS.`,
    ];
    setLogMessages(logs);

    // Simulate occasional runtime logs
    const interval = setInterval(() => {
      setLogMessages((prev) => {
        const timeStr = new Date().toLocaleTimeString();
        const rand = Math.random();
        let newLog = '';
        if (rand < 0.35) {
          newLog = `[${timeStr}] D/CloudInput: TouchEvent ACTION_MOVE processed in ${cloudPing}ms`;
        } else if (rand < 0.7) {
          newLog = `[${timeStr}] D/SurfaceView: VSync WebRTC frame transmitted (Bitrate: 18.2 Mbps)`;
        } else {
          newLog = `[${timeStr}] D/Choreographer: Frame render: ${(Math.random() * 2 + 8.1).toFixed(1)}ms (0 jank)`;
        }
        return [...prev.slice(-40), newLog];
      });
    }, 4500);

    return () => clearInterval(interval);
  }, [apk, currentTime, restartKey, cloudRegion]);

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

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowCapturedToast(true);
    setTimeout(() => setShowCapturedToast(false), 2600);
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
      grad.addColorStop(1, '#064e3b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);

      // Title & watermark
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 36px -apple-system, sans-serif';
      ctx.fillText(app.title, 60, 100);

      ctx.fillStyle = '#a3e635';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(`Cloud Android VM: ${apk?.packageName || 'Application'}`, 60, 140);

      // Frame mock
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(380, 180, 520, 500, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '16px -apple-system, sans-serif';
      ctx.fillText(`Captured on Nintendo Switch Cloud Android • ${new Date().toLocaleString()}`, 60, 680);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      const newAlbumItem: AlbumItem = {
        id: `shot-${Date.now()}`,
        appId: app.id,
        appTitle: app.title,
        type: 'image',
        dataUrl,
        timestamp: new Date().toISOString(),
        caption: `Cloud Android VM: ${app.title}`,
      };

      onAddScreenshot(newAlbumItem);
      triggerToast('スクリーンショットをアルバムに保存しました！');
    }
  };

  const handleRestart = () => {
    sound.playSelect();
    setRestartKey((prev) => prev + 1);
    triggerToast('クラウド仮想マシンを再起動しました');
  };

  const handleToggleOrientation = () => {
    sound.playClick();
    setIsPortrait((prev) => !prev);
  };

  const handleToggleFullscreen = () => {
    sound.playClick();
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const handleCloudSaveState = () => {
    sound.playSelect();
    const saveObj = {
      appId: app.id,
      timestamp: new Date().toISOString(),
      sessionSeconds,
      clicks: nativeClickCount,
    };
    try {
      localStorage.setItem(`cloud_save_${app.id}`, JSON.stringify(saveObj));
    } catch {
      // ignore
    }
    triggerToast('クラウドセーブデータを同期・保存しました！');
    setLogMessages((prev) => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] I/CloudStorage: Snapshot state synced to persistent cloud storage (UID: 10184)`,
    ]);
  };

  const handleScreenTouch = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const newId = Date.now();
    setTouchRipples((prev) => [...prev.slice(-4), { id: newId, x, y }]);
    setTimeout(() => {
      setTouchRipples((prev) => prev.filter((r) => r.id !== newId));
    }, 600);

    sound.playClick();
    setLogMessages((prev) => [
      ...prev.slice(-40),
      `[${new Date().toLocaleTimeString()}] D/InputDispatcher: Touch DOWN at (${Math.round(x * 2.8)}, ${Math.round(y * 2.8)})`,
    ]);
  };

  const handleSendAdb = (cmdToRun?: string) => {
    const cmd = (cmdToRun || customAdbCmd).trim();
    if (!cmd) return;
    sound.playClick();
    const timeStr = new Date().toLocaleTimeString();
    let response = '';

    if (cmd.includes('getprop')) {
      response = `[${timeStr}] $ ${cmd}\n[ro.build.version.release]: [14]\n[ro.product.model]: [Switch Cloud Virtual Device]\n[ro.hardware]: [switch_arm64]`;
    } else if (cmd.includes('dumpsys mem') || cmd.includes('memory')) {
      response = `[${timeStr}] $ ${cmd}\n** MEMINFO in pid 12480 [${apk?.packageName || 'app'}] **\n                   Pss Total: 48,240 kB\n                   Native Heap: 22,100 kB\n                   Dalvik Heap: 14,800 kB`;
    } else if (cmd.includes('pm list') || cmd.includes('packages')) {
      response = `[${timeStr}] $ ${cmd}\npackage:${apk?.packageName || 'com.android.app'}\npackage:com.android.systemui\npackage:com.google.android.gms`;
    } else if (cmd.includes('ping')) {
      response = `[${timeStr}] $ ${cmd}\nPING cloud-worker (10.240.0.1): 56 data bytes\n64 bytes: icmp_seq=1 ttl=64 time=${cloudPing} ms`;
    } else {
      response = `[${timeStr}] $ ${cmd}\nOK (exit code 0)`;
    }

    setLogMessages((prev) => [...prev, response]);
    setCustomAdbCmd('');
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-[#090b10] flex flex-col items-center justify-between select-none animate-fade-in text-white"
    >
      {/* Top Switch & Cloud Controls Bar */}
      <div className="w-full h-14 bg-neutral-900/95 border-b border-neutral-800 px-3 sm:px-6 flex items-center justify-between z-20 backdrop-blur-md shadow-lg">
        {/* Left: App Title & Cloud Badge */}
        <div className="flex items-center gap-3">
          <img
            src={app.iconUrl}
            alt={app.title}
            className="w-8 h-8 rounded-xl object-cover border border-neutral-700 shadow"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm sm:text-base text-white tracking-wide truncate max-w-[160px] sm:max-w-xs">
                {app.title}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-lime-500/20 text-lime-400 border border-lime-500/30 text-[10px] font-black tracking-wider flex items-center gap-1 shadow-sm">
                <Cloud className="w-3 h-3 text-lime-400" />
                <span>クラウド起動中</span>
              </span>
            </div>
            <div className="text-[10px] text-neutral-400 font-mono hidden sm:block truncate max-w-sm">
              {apk?.packageName || 'Android Package'} • {cloudRegion.toUpperCase()} Node ({cloudPing}ms)
            </div>
          </div>
        </div>

        {/* Center: Tabs & Cloud Latency Metrics */}
        <div className="flex items-center gap-2">
          <div className="flex bg-neutral-800 p-1 rounded-xl border border-neutral-700">
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('screen');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'screen'
                  ? 'bg-lime-500 text-black shadow'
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
                  ? 'bg-lime-500 text-black shadow'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>クラウド構成</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('logcat');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'logcat'
                  ? 'bg-lime-500 text-black shadow'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>ADB / ログ</span>
            </button>
          </div>

          {/* Real-time Cloud Latency indicator */}
          <div className="hidden lg:flex items-center gap-2 text-[11px] font-mono bg-neutral-800/80 px-2.5 py-1 rounded-lg border border-neutral-700">
            <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
            <span className="text-lime-400 font-bold">{cloudPing}ms</span>
            <span className="text-neutral-400">• {cloudFps}FPS</span>
          </div>
        </div>

        {/* Right: Cloud Actions & Switch HOME */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Cloud Region Switcher */}
          <button
            onClick={() => {
              sound.playClick();
              const nextRegion: CloudRegion =
                cloudRegion === 'tokyo' ? 'osaka' : cloudRegion === 'osaka' ? 'global' : 'tokyo';
              setCloudRegion(nextRegion);
              triggerToast(`クラウドサーバーを ${nextRegion.toUpperCase()} に切り替えました`);
            }}
            className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all flex items-center gap-1"
            title="クラウドリージョン切り替え"
          >
            <Server className="w-4 h-4 text-sky-400" />
            <span className="text-[10px] font-mono hidden md:inline uppercase">{cloudRegion}</span>
          </button>

          {/* Cloud Save State */}
          <button
            onClick={handleCloudSaveState}
            className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all"
            title="クラウドにセーブデータを同期"
          >
            <Save className="w-4 h-4 text-emerald-400" />
          </button>

          {/* Joy-Con Controller Toggle */}
          <button
            onClick={() => {
              sound.playClick();
              setShowJoyConOverlay(!showJoyConOverlay);
            }}
            className={`p-2 rounded-xl transition-all ${
              showJoyConOverlay
                ? 'bg-sky-500 text-white shadow'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white'
            }`}
            title="Joy-Con コントローラー操作オーバーレイ"
          >
            <Gamepad2 className="w-4 h-4" />
          </button>

          {/* Rotate Device (Portrait / Landscape) */}
          <button
            onClick={handleToggleOrientation}
            className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all"
            title={isPortrait ? '横画面に回転' : '縦画面に回転'}
          >
            <RotateCw className="w-4 h-4" />
          </button>

          {/* Restart Cloud VM */}
          <button
            onClick={handleRestart}
            className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all"
            title="クラウド仮想マシンを再起動"
          >
            <Play className="w-4 h-4 text-amber-400" />
          </button>

          {/* Fullscreen */}
          <button
            onClick={handleToggleFullscreen}
            className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all hidden sm:block"
            title="全画面表示"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Screenshot */}
          <button
            onClick={handleCaptureScreenshot}
            className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all"
            title="スクリーンショット撮影"
          >
            <Camera className="w-4 h-4" />
          </button>

          {/* HOME Button (Close back to Switch OS) */}
          <button
            onClick={handleHomeClick}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-black text-xs shadow-md transition-all active:scale-95 ml-1"
          >
            <Home className="w-3.5 h-3.5" />
            <span>HOME</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full flex items-center justify-center p-2 sm:p-4 overflow-hidden relative">
        {/* TAB 1: Android Virtual Device Screen */}
        {activeTab === 'screen' && (
          <div className="relative flex flex-col items-center justify-center">
            {/* Booting Overlay */}
            {isBooting && (
              <div className="absolute inset-0 z-40 bg-black/90 rounded-[36px] flex flex-col items-center justify-center gap-4 text-center p-6 backdrop-blur-md animate-fade-in">
                <div className="w-16 h-16 rounded-2xl bg-lime-500/20 text-lime-400 flex items-center justify-center animate-pulse">
                  <Cloud className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">クラウド仮想Androidマシン起動中</h3>
                  <p className="text-xs text-lime-400 font-mono mt-1 animate-pulse">{bootStep}</p>
                </div>
                <div className="w-48 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                  <div className="h-full bg-lime-500 animate-[pulse_1s_infinite] w-full" />
                </div>
              </div>
            )}

            {/* Realistic Modern Android Phone Frame */}
            <div
              className={`transition-all duration-300 bg-[#14151b] rounded-[36px] p-3 shadow-2xl border-4 border-neutral-700 flex flex-col relative overflow-hidden ring-1 ring-white/10 ${
                isPortrait
                  ? 'w-[360px] max-w-[94vw] h-[640px] max-h-[84vh]'
                  : 'w-[680px] max-w-[94vw] h-[400px] max-h-[84vh]'
              }`}
            >
              {/* Phone Speaker & Camera Notch */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-4 bg-black/80 rounded-full z-30 flex items-center justify-center gap-2 pointer-events-none">
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-900 border border-neutral-700" />
                <div className="w-8 h-1 bg-neutral-800 rounded-full" />
              </div>

              {/* Android Top Status Bar */}
              <div className="w-full h-7 px-5 flex items-center justify-between text-[11px] font-medium text-neutral-300 z-20 shrink-0 select-none">
                <span className="font-bold">{currentTime}</span>
                <div className="flex items-center gap-2 text-neutral-400">
                  <span className="text-[9px] font-mono text-lime-400 bg-lime-950/80 px-1.5 py-0.2 rounded border border-lime-800/40">
                    CLOUD
                  </span>
                  <Wifi className="w-3.5 h-3.5 text-lime-400" />
                  <Battery className="w-4 h-4" />
                </div>
              </div>

              {/* Inner Screen Display */}
              <div
                className="flex-1 w-full bg-black rounded-[24px] overflow-hidden relative flex flex-col"
                onClick={handleScreenTouch}
              >
                {/* Touch ripples simulation */}
                {touchRipples.map((ripple) => (
                  <span
                    key={ripple.id}
                    className="absolute rounded-full bg-lime-400/30 border border-lime-400/60 pointer-events-none -translate-x-1/2 -translate-y-1/2 animate-ping z-30"
                    style={{ left: ripple.x, top: ripple.y, width: 36, height: 36 }}
                  />
                ))}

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
                  /* Native APK Interactive Cloud Surface & Activity Runner */
                  <div className="w-full h-full flex flex-col bg-gradient-to-b from-neutral-950 via-neutral-900 to-neutral-950 text-white overflow-y-auto p-4 select-none">
                    {/* Activity App Bar */}
                    <div className="flex items-center justify-between pb-3 border-b border-neutral-800 shrink-0">
                      <div className="flex items-center gap-2">
                        <img
                          src={app.iconUrl}
                          alt={app.title}
                          className="w-7 h-7 rounded-lg object-cover border border-neutral-700"
                        />
                        <div>
                          <div className="text-xs font-black text-white leading-none">{app.title}</div>
                          <div className="text-[9px] text-lime-400 font-mono">{nativeActiveActivity}</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-lime-500/20 text-lime-400 border border-lime-500/30">
                        {cloudPing}ms / 60FPS
                      </span>
                    </div>

                    {/* Interactive Cloud VM Canvas & UI controls */}
                    <div className="flex-1 flex flex-col items-center justify-center py-4 space-y-4 text-center">
                      <div className="relative group">
                        <img
                          src={app.iconUrl}
                          alt={app.title}
                          className="w-16 h-16 rounded-2xl object-cover shadow-2xl border-2 border-lime-500/50 group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute -bottom-1 -right-1 bg-lime-500 text-black p-1 rounded-full shadow">
                          <Cloud className="w-3.5 h-3.5" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-sm font-black text-white">{app.title}</div>
                        <div className="text-[11px] text-neutral-400 font-mono">
                          {apk?.packageName || 'com.android.application'}
                        </div>
                      </div>

                      {/* Interactive Test Counter / Touch Target */}
                      <div className="w-full max-w-xs p-3.5 rounded-2xl bg-neutral-800/80 border border-neutral-700/80 space-y-2.5">
                        <div className="text-xs text-neutral-300 font-bold flex items-center justify-between">
                          <span>クラウド対話型操作テスト</span>
                          <span className="text-lime-400 font-mono text-xs">{nativeClickCount} taps</span>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playSelect();
                            setNativeClickCount((prev) => prev + 1);
                            setLogMessages((prev) => [
                              ...prev,
                              `[${new Date().toLocaleTimeString()}] I/ViewRootImpl: Button onClick triggered (Count: ${nativeClickCount + 1})`,
                            ]);
                          }}
                          className="w-full py-2.5 rounded-xl bg-lime-500 hover:bg-lime-400 text-black font-black text-xs shadow-md transition-transform active:scale-95 flex items-center justify-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>画面をタップ / アクション実行</span>
                        </button>

                        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            placeholder="仮想キーボード入力テスト..."
                            value={nativeInputValue}
                            onChange={(e) => setNativeInputValue(e.target.value)}
                            className="flex-1 bg-neutral-900 border border-neutral-700 rounded-lg px-2.5 py-1 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-lime-500"
                          />
                          <button
                            onClick={() => {
                              if (nativeInputValue) {
                                sound.playClick();
                                setLogMessages((prev) => [
                                  ...prev,
                                  `[${new Date().toLocaleTimeString()}] I/InputMethod: Text submitted: "${nativeInputValue}"`,
                                ]);
                                setNativeInputValue('');
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg bg-neutral-700 text-xs font-bold hover:bg-neutral-600 text-white"
                          >
                            送信
                          </button>
                        </div>
                      </div>

                      {/* Cloud VM Runtime Status Pill */}
                      <div className="flex items-center gap-2 text-[10px] text-lime-400 bg-lime-950/40 px-3 py-1.5 rounded-xl border border-lime-800/50">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>クラウドVMコンテナ内でリアルタイム実行中</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Android Bottom Navigation Bar (Back, Home, Recents) */}
              <div className="w-full h-8 px-8 flex items-center justify-around text-neutral-500 shrink-0">
                <button
                  onClick={() => {
                    sound.playClick();
                    setLogMessages((prev) => [
                      ...prev,
                      `[${new Date().toLocaleTimeString()}] I/PhoneWindowManager: Back key dispatched`,
                    ]);
                  }}
                  className="p-1 hover:text-white transition-colors"
                  title="戻る (Back)"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    sound.playSelect();
                    setLogMessages((prev) => [
                      ...prev,
                      `[${new Date().toLocaleTimeString()}] I/PhoneWindowManager: Home key dispatched`,
                    ]);
                  }}
                  className="p-1 hover:text-white transition-colors"
                  title="ホーム (Home)"
                >
                  <Circle className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    sound.playOption();
                    setLogMessages((prev) => [
                      ...prev,
                      `[${new Date().toLocaleTimeString()}] I/PhoneWindowManager: Recents key dispatched`,
                    ]);
                  }}
                  className="p-1 hover:text-white transition-colors"
                  title="履歴 (Recents)"
                >
                  <Square className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Optional Joy-Con Controller Overlay */}
            {showJoyConOverlay && (
              <div className="mt-3 flex items-center gap-6 bg-neutral-900/90 border border-neutral-800 px-4 py-2 rounded-2xl shadow-xl backdrop-blur">
                {/* Left D-Pad */}
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] text-neutral-400 font-bold">D-PAD</span>
                  <div className="grid grid-cols-3 gap-1">
                    <div />
                    <button
                      onClick={() => sound.playClick()}
                      className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 rounded text-[10px] font-bold text-neutral-300"
                    >
                      ▲
                    </button>
                    <div />
                    <button
                      onClick={() => sound.playClick()}
                      className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 rounded text-[10px] font-bold text-neutral-300"
                    >
                      ◀
                    </button>
                    <div className="w-7 h-7 bg-neutral-900 rounded flex items-center justify-center text-[10px] text-neutral-600">
                      •
                    </div>
                    <button
                      onClick={() => sound.playClick()}
                      className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 rounded text-[10px] font-bold text-neutral-300"
                    >
                      ▶
                    </button>
                    <div />
                    <button
                      onClick={() => sound.playClick()}
                      className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 rounded text-[10px] font-bold text-neutral-300"
                    >
                      ▼
                    </button>
                    <div />
                  </div>
                </div>

                {/* Right ABXY Buttons */}
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] text-neutral-400 font-bold">ABXY</span>
                  <div className="grid grid-cols-3 gap-1">
                    <div />
                    <button
                      onClick={() => sound.playSelect()}
                      className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 rounded-full text-[10px] font-black text-amber-400"
                    >
                      X
                    </button>
                    <div />
                    <button
                      onClick={() => sound.playSelect()}
                      className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 rounded-full text-[10px] font-black text-sky-400"
                    >
                      Y
                    </button>
                    <div className="w-7 h-7 bg-neutral-900 rounded flex items-center justify-center text-[10px] text-neutral-600">
                      •
                    </div>
                    <button
                      onClick={() => sound.playSelect()}
                      className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 rounded-full text-[10px] font-black text-rose-400"
                    >
                      A
                    </button>
                    <div />
                    <button
                      onClick={() => sound.playBack()}
                      className="w-7 h-7 bg-neutral-800 hover:bg-neutral-700 rounded-full text-[10px] font-black text-emerald-400"
                    >
                      B
                    </button>
                    <div />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Cloud VM Specs & APK Inspector */}
        {activeTab === 'info' && (
          <div className="w-full max-w-2xl bg-neutral-900/95 border border-neutral-800 rounded-3xl p-6 shadow-2xl space-y-6 max-h-[82vh] overflow-y-auto">
            <div className="flex items-center gap-4 pb-4 border-b border-neutral-800">
              <img
                src={app.iconUrl}
                alt={app.title}
                className="w-16 h-16 rounded-2xl object-cover border border-neutral-700 shadow-md"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-black text-white">{app.title}</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-lime-500 text-black">
                    クラウド実行
                  </span>
                </div>
                <p className="text-xs font-mono text-lime-400">{apk?.packageName}</p>
                <p className="text-xs text-neutral-400 mt-1">
                  ファイル: {apk?.fileName} ({Math.round(((apk?.fileSize || 0) / 1024 / 1024) * 10) / 10} MB)
                </p>
              </div>
            </div>

            {/* Cloud Streaming Hardware Specs */}
            <div className="p-4 rounded-2xl bg-neutral-800/60 border border-neutral-700/80 space-y-3">
              <div className="flex items-center gap-2 text-lime-400 text-xs font-bold">
                <Cloud className="w-4 h-4" />
                <span>クラウド仮想マシン仕様 (Cloud VM Instance)</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-2.5 rounded-xl bg-neutral-900/80 border border-neutral-700">
                  <div className="text-neutral-400 text-[10px]">Cloud Region</div>
                  <div className="font-bold text-white uppercase">{cloudRegion} Node</div>
                </div>
                <div className="p-2.5 rounded-xl bg-neutral-900/80 border border-neutral-700">
                  <div className="text-neutral-400 text-[10px]">レイテンシ</div>
                  <div className="font-bold text-lime-400 font-mono">{cloudPing} ms</div>
                </div>
                <div className="p-2.5 rounded-xl bg-neutral-900/80 border border-neutral-700">
                  <div className="text-neutral-400 text-[10px]">ストリーミング</div>
                  <div className="font-bold text-white">1080p 60FPS WebRTC</div>
                </div>
                <div className="p-2.5 rounded-xl bg-neutral-900/80 border border-neutral-700">
                  <div className="text-neutral-400 text-[10px]">Virtual CPU</div>
                  <div className="font-bold text-white">8-Core ARM64</div>
                </div>
                <div className="p-2.5 rounded-xl bg-neutral-900/80 border border-neutral-700">
                  <div className="text-neutral-400 text-[10px]">Virtual RAM</div>
                  <div className="font-bold text-white">6.0 GB LPDDR5</div>
                </div>
                <div className="p-2.5 rounded-xl bg-neutral-900/80 border border-neutral-700">
                  <div className="text-neutral-400 text-[10px]">Graphics API</div>
                  <div className="font-bold text-white">Vulkan 1.3 / OpenGL 3.2</div>
                </div>
              </div>
            </div>

            {/* APK Package Specs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-neutral-800/60 border border-neutral-700/80 space-y-2">
                <div className="flex items-center gap-2 text-sky-400 text-xs font-bold">
                  <Cpu className="w-4 h-4" />
                  <span>Android バージョン情報</span>
                </div>
                <div className="text-xs space-y-1 text-neutral-300">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Version:</span>
                    <span className="font-mono">v{apk?.versionName || '1.0.0'} ({apk?.versionCode || 1})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Target SDK:</span>
                    <span className="font-mono">API {apk?.targetSdkVersion || 34}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Min SDK:</span>
                    <span className="font-mono">API {apk?.minSdkVersion || 21}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-800/60 border border-neutral-700/80 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                  <Layers className="w-4 h-4" />
                  <span>バイナリ構成</span>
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
                    <span className="text-neutral-500">アーキテクチャ:</span>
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
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 rounded-xl bg-neutral-800/50 border border-neutral-700">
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

        {/* TAB 3: ADB Shell & Logcat Console */}
        {activeTab === 'logcat' && (
          <div className="w-full max-w-3xl h-[82vh] bg-black/95 border border-neutral-800 rounded-3xl p-4 shadow-2xl flex flex-col font-mono text-xs">
            {/* Header & Quick ADB actions */}
            <div className="pb-3 border-b border-neutral-800 text-neutral-400 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-lime-400 font-bold">
                  <Terminal className="w-4 h-4" />
                  <span>Cloud Android ADB Shell (PID: 12480)</span>
                </div>
                <span className="text-[10px] text-neutral-500">{apk?.packageName}</span>
              </div>

              {/* Quick Command Chips */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] text-neutral-500 font-sans font-bold">クイックコマンド:</span>
                <button
                  onClick={() => handleSendAdb('adb shell getprop ro.build.version.release')}
                  className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] text-neutral-300 border border-neutral-700"
                >
                  getprop
                </button>
                <button
                  onClick={() => handleSendAdb('adb shell dumpsys meminfo')}
                  className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] text-neutral-300 border border-neutral-700"
                >
                  meminfo
                </button>
                <button
                  onClick={() => handleSendAdb('adb shell pm list packages')}
                  className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] text-neutral-300 border border-neutral-700"
                >
                  pm list
                </button>
                <button
                  onClick={() => handleSendAdb('adb shell ping cloud-worker')}
                  className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] text-neutral-300 border border-neutral-700"
                >
                  ping
                </button>
                <button
                  onClick={() => setLogMessages([])}
                  className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] text-rose-400 border border-neutral-700 ml-auto"
                >
                  クリア
                </button>
              </div>
            </div>

            {/* Logs Window */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1 text-[11px] text-neutral-300 my-2">
              {logMessages.map((msg, i) => {
                const isError = msg.includes('E/');
                const isWarn = msg.includes('W/');
                const isInfo = msg.includes('I/');
                return (
                  <div
                    key={i}
                    className={`leading-relaxed break-all whitespace-pre-wrap ${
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

            {/* ADB Input Line */}
            <div className="pt-2 border-t border-neutral-800 flex items-center gap-2">
              <span className="text-lime-400 font-bold">$</span>
              <input
                type="text"
                value={customAdbCmd}
                onChange={(e) => setCustomAdbCmd(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendAdb();
                }}
                placeholder="adb shell コマンドを入力 (例: dumpsys, getprop)..."
                className="flex-1 bg-transparent border-none text-white text-xs placeholder-neutral-600 focus:outline-none font-mono"
              />
              <button
                onClick={() => handleSendAdb()}
                className="p-1.5 rounded-lg bg-lime-500 hover:bg-lime-400 text-black"
                title="実行"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Toast */}
        {showCapturedToast && (
          <div className="absolute top-6 right-6 bg-lime-600 text-white px-5 py-2.5 rounded-2xl shadow-2xl text-xs font-bold flex items-center gap-2 border border-lime-400/50 animate-bounce z-50">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
};
