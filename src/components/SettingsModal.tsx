import React, { useState } from 'react';
import { WebApp, AppSettings, ThemeMode, ApkMetadata } from '../types';
import { sound } from '../utils/sound';
import { normalizeUrl } from '../utils/url';
import { generateSaveCode, restoreFromSaveCode } from '../utils/storage';
import { parseApkFile, APK_PRESETS, ApkPreset, generateApkFallbackIcon } from '../utils/apkParser';
import { saveApkBlob } from '../utils/apkStorage';
import {
  X,
  Plus,
  Trash2,
  Edit3,
  Image,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Palette,
  Check,
  RefreshCw,
  Upload,
  Download,
  Globe,
  Key,
  Copy,
  CheckCircle2,
  AlertCircle,
  FileText,
  Smartphone,
  Code,
  Sparkles,
  Play,
  FileArchive,
  ShieldCheck,
  Cpu,
  Layers,
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  apps: WebApp[];
  onAddApp: (app: WebApp) => void;
  onUpdateApp: (app: WebApp) => void;
  onDeleteApp: (appId: string) => void;
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  onResetData: () => void;
}

const HTML_PRESETS = [
  {
    name: '🕹️ レトロテニス (Pong Game)',
    desc: 'マウスやタッチでパドルを操作する2人用・対CPUテニスゲーム',
    category: 'Game',
    code: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { margin: 0; background: #0f172a; color: #fff; font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; overflow: hidden; }
  canvas { background: #000; border: 3px solid #38bdf8; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
  .score { font-size: 24px; font-weight: bold; margin-bottom: 8px; color: #38bdf8; }
  .hint { margin-top: 8px; font-size: 12px; color: #94a3b8; }
</style>
</head>
<body>
  <div class="score" id="score">PLAYER: 0 | CPU: 0</div>
  <canvas id="game" width="600" height="380"></canvas>
  <div class="hint">マウスまたはタッチ操作でパドルを上下に動かせます</div>
  <script>
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    let pY = 150, cY = 150, pScore = 0, cScore = 0;
    let bX = 300, bY = 190, bVx = 4, bVy = 3;
    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      pY = e.clientY - rect.top - 40;
    });
    canvas.addEventListener('touchmove', e => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      pY = e.touches[0].clientY - rect.top - 40;
    });
    function loop() {
      bX += bVx; bY += bVy;
      if (bY <= 0 || bY >= 370) bVy = -bVy;
      if (cY + 40 < bY) cY += 3; else cY -= 3;
      if (bX <= 25 && bY >= pY && bY <= pY + 80) { bVx = Math.abs(bVx) + 0.2; bVy += (Math.random() - 0.5); }
      if (bX >= 575 && bY >= cY && bY <= cY + 80) { bVx = -Math.abs(bVx) - 0.2; }
      if (bX < 0) { cScore++; reset(); }
      if (bX > 600) { pScore++; reset(); }
      ctx.fillStyle = '#050510'; ctx.fillRect(0,0,600,380);
      ctx.strokeStyle = '#334155'; ctx.setLineDash([6,6]); ctx.strokeRect(300,0,1,380); ctx.setLineDash([]);
      ctx.fillStyle = '#00d2be'; ctx.fillRect(15, pY, 12, 80);
      ctx.fillStyle = '#ff4554'; ctx.fillRect(573, cY, 12, 80);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(bX, bY, 7, 0, Math.PI*2); ctx.fill();
      document.getElementById('score').innerText = \`PLAYER: \${pScore} | CPU: \${cScore}\`;
      requestAnimationFrame(loop);
    }
    function reset() { bX = 300; bY = 190; bVx = (Math.random() > 0.5 ? 4 : -4); bVy = (Math.random()*4 - 2); }
    loop();
  </script>
</body>
</html>`,
  },
  {
    name: '🧱 ブロック崩し (Breakout Game)',
    desc: 'カラーブロックをボールで破壊する定番アーケードゲーム',
    category: 'Game',
    code: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { margin: 0; background: #111827; color: white; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; font-family: sans-serif; overflow: hidden; }
  canvas { background: #000; border: 2px solid #a855f7; border-radius: 12px; }
  .hud { font-size: 16px; font-weight: bold; margin-bottom: 8px; color: #c084fc; }
</style>
</head>
<body>
  <div class="hud" id="hud">SCORE: 0 | LIVES: 3</div>
  <canvas id="c" width="480" height="320"></canvas>
  <script>
    const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
    let x = 240, y = 280, dx = 3, dy = -3, pX = 200, score = 0, lives = 3;
    const bRows = 4, bCols = 7, bW = 55, bH = 15, bPad = 8, bTop = 30, bLeft = 25;
    const bricks = [];
    for(let c=0; c<bCols; c++) { bricks[c] = []; for(let r=0; r<bRows; r++) bricks[c][r] = { x:0, y:0, status: 1 }; }
    canvas.addEventListener('mousemove', e => { const r = canvas.getBoundingClientRect(); pX = e.clientX - r.left - 40; });
    canvas.addEventListener('touchmove', e => { e.preventDefault(); const r = canvas.getBoundingClientRect(); pX = e.touches[0].clientX - r.left - 40; });
    function draw() {
      ctx.clearRect(0, 0, 480, 320);
      for(let c=0; c<bCols; c++) {
        for(let r=0; r<bRows; r++) {
          if(bricks[c][r].status === 1) {
            let bx = c*(bW+bPad)+bLeft, by = r*(bH+bPad)+bTop;
            bricks[c][r].x = bx; bricks[c][r].y = by;
            ctx.fillStyle = ['#ec4899','#8b5cf6','#3b82f6','#10b981'][r];
            ctx.fillRect(bx, by, bW, bH);
            if(x > bx && x < bx+bW && y > by && y < by+bH) { dy = -dy; bricks[c][r].status = 0; score += 10; }
          }
        }
      }
      ctx.fillStyle = '#06b6d4'; ctx.fillRect(pX, 305, 80, 10);
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI*2); ctx.fillStyle = '#fff'; ctx.fill();
      if(x + dx > 474 || x + dx < 6) dx = -dx;
      if(y + dy < 6) dy = -dy;
      else if(y + dy > 300) {
        if(x > pX && x < pX + 80) dy = -dy;
        else if(y > 320) {
          lives--;
          if(!lives) { alert('GAME OVER! Score: ' + score); document.location.reload(); }
          else { x = 240; y = 280; dx = 3; dy = -3; }
        }
      }
      x += dx; y += dy;
      document.getElementById('hud').innerText = \`SCORE: \${score} | LIVES: \${lives}\`;
      requestAnimationFrame(draw);
    }
    draw();
  </script>
</body>
</html>`,
  },
  {
    name: '🌟 クリッカーゲーム (Star Clicker)',
    desc: 'タップしてスターを集めて自動クリッカーを購入するゲーム',
    category: 'Game',
    code: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { margin: 0; background: linear-gradient(135deg, #1e1b4b, #312e81); color: #fff; font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; overflow: hidden; user-select: none; }
  .star-btn { font-size: 80px; background: none; border: none; cursor: pointer; transform: scale(1); transition: transform 0.1s; filter: drop-shadow(0 0 20px #facc15); }
  .star-btn:active { transform: scale(0.85); }
  .count { font-size: 48px; font-weight: 900; color: #facc15; margin: 16px 0; }
  .cps { font-size: 14px; color: #a5b4fc; }
  .shop { display: flex; gap: 8px; margin-top: 20px; }
  .buy-btn { background: #4f46e5; color: white; border: none; padding: 10px 20px; border-radius: 12px; font-weight: bold; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
  .buy-btn:hover { background: #4338ca; }
</style>
</head>
<body>
  <div class="count" id="count">0 ⭐</div>
  <button class="star-btn" id="star" onclick="clickStar()">🌟</button>
  <div class="cps" id="cps">自動増加: 0 / 秒</div>
  <div class="shop">
    <button class="buy-btn" id="b1" onclick="buyAuto()">自動収集機を購入 (Cost: 15)</button>
  </div>
  <script>
    let stars = 0, autoRate = 0, autoCost = 15;
    function clickStar() {
      stars++;
      update();
    }
    function buyAuto() {
      if(stars >= autoCost) {
        stars -= autoCost;
        autoRate += 1;
        autoCost = Math.round(autoCost * 1.5);
        update();
      }
    }
    function update() {
      document.getElementById('count').innerText = \`\${stars} ⭐\`;
      document.getElementById('cps').innerText = \`自動増加: \${autoRate} / 秒\`;
      document.getElementById('b1').innerText = \`自動収集機を購入 (Cost: \${autoCost})\`;
    }
    setInterval(() => {
      stars += autoRate;
      update();
    }, 1000);
  </script>
</body>
</html>`,
  },
  {
    name: '📄 HTML5 ミニマルテンプレート',
    desc: '自由なHTML/CSS/JavaScriptコードを記述できる初期テンプレート',
    category: 'Tool',
    code: `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My HTML App</title>
  <style>
    body {
      margin: 0;
      padding: 24px;
      font-family: sans-serif;
      background: #0f172a;
      color: #ffffff;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      box-sizing: border-box;
    }
    h1 { color: #38bdf8; margin-bottom: 8px; }
    p { color: #94a3b8; font-size: 14px; }
    button {
      padding: 12px 24px;
      background: #0ea5e9;
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 16px;
      font-weight: bold;
      cursor: pointer;
      margin-top: 16px;
    }
    button:active { transform: scale(0.95); }
  </style>
</head>
<body>
  <h1>🎮 HTML5 Web App</h1>
  <p>Nintendo Switch エミュレータで直接実行中！</p>
  <button onclick="alert('Hello from Switch Emulator!')">クリックしてテスト</button>
</body>
</html>`,
  },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  apps,
  onAddApp,
  onUpdateApp,
  onDeleteApp,
  settings,
  onUpdateSettings,
  onResetData,
}) => {
  const [activeTab, setActiveTab] = useState<'urls' | 'theme' | 'sound' | 'data'>('urls');
  const [editingApp, setEditingApp] = useState<WebApp | null>(null);
  const [isAddMode, setIsAddMode] = useState<boolean>(false);

  // Form states for Add/Edit
  const [inputMode, setInputMode] = useState<'url' | 'html' | 'apk'>('url');
  const [formTitle, setFormTitle] = useState<string>('');
  const [formUrl, setFormUrl] = useState<string>('');
  const [formHtmlCode, setFormHtmlCode] = useState<string>('');
  const [formIconUrl, setFormIconUrl] = useState<string>('');
  const [formCategory, setFormCategory] = useState<string>('Game');
  const [formPublisher, setFormPublisher] = useState<string>('');

  // APK file upload & parser states
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [isParsingApk, setIsParsingApk] = useState<boolean>(false);
  const [apkParseStatus, setApkParseStatus] = useState<string>('');
  const [parsedApkMeta, setParsedApkMeta] = useState<ApkMetadata | null>(null);
  const [apkError, setApkError] = useState<string | null>(null);

  // Save code state
  const [issuedSaveCode, setIssuedSaveCode] = useState<string>('');
  const [inputSaveCode, setInputSaveCode] = useState<string>('');
  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  const [restoreMessage, setRestoreMessage] = useState<{ text: string; isError: boolean } | null>(null);

  if (!isOpen) return null;

  const handleGenerateCode = () => {
    sound.playSelect();
    const code = generateSaveCode();
    setIssuedSaveCode(code);
    setCopySuccess(false);
  };

  const handleCopyCode = async () => {
    if (!issuedSaveCode) return;
    try {
      await navigator.clipboard.writeText(issuedSaveCode);
      sound.playClick();
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    } catch (e) {
      console.error('Failed to copy save code:', e);
    }
  };

  const handleDownloadBackupFile = () => {
    if (!issuedSaveCode) return;
    sound.playSelect();
    const element = document.createElement('a');
    const file = new Blob([issuedSaveCode], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `switch-launcher-save-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleRestoreSaveCode = () => {
    if (!inputSaveCode.trim()) {
      setRestoreMessage({ text: 'セーブコードを入力してください。', isError: true });
      return;
    }

    sound.playSelect();
    const result = restoreFromSaveCode(inputSaveCode);
    if (result.success) {
      setRestoreMessage({ text: result.message, isError: false });
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    } else {
      setRestoreMessage({ text: result.message, isError: true });
    }
  };

  const handleWallpaperFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          sound.playSelect();
          onUpdateSettings({
            ...settings,
            customWallpaperUrl: event.target.result as string,
            wallpaperOpacity: settings.wallpaperOpacity ?? 0.85,
            wallpaperBlur: settings.wallpaperBlur ?? 0,
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveWallpaper = () => {
    sound.playClick();
    onUpdateSettings({
      ...settings,
      customWallpaperUrl: undefined,
    });
  };

  const WALLPAPER_PRESETS = [
    { id: 'zelda', name: 'ゼルダ風 (Zelda)', url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80' },
    { id: 'cyber', name: 'ネオン街 (Cyber)', url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1600&q=80' },
    { id: 'mario', name: 'マリオレッド (Mario)', url: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=1600&q=80' },
    { id: 'aurora', name: 'オーロラ (Aurora)', url: 'https://images.unsplash.com/photo-1531306728370-e2ebd9d7bb99?auto=format&fit=crop&w=1600&q=80' },
  ];

  const handleOpenAddForm = (initialMode: 'url' | 'html' | 'apk' = 'url') => {
    sound.playSelect();
    setEditingApp(null);
    setInputMode(initialMode);
    setFormTitle('');
    setFormUrl('https://');
    setFormHtmlCode(initialMode === 'html' ? HTML_PRESETS[0].code : '');
    setFormIconUrl('');
    setFormCategory(initialMode === 'apk' ? 'Game' : initialMode === 'html' ? 'Game' : 'Web App');
    setFormPublisher('');
    setApkFile(null);
    setIsParsingApk(false);
    setParsedApkMeta(null);
    setApkError(null);
    setIsAddMode(true);

    if (initialMode === 'apk') {
      // Load first preset by default for convenience
      handleSelectApkPreset(APK_PRESETS[0]);
    }
  };

  const handleOpenEditForm = (app: WebApp) => {
    sound.playSelect();
    setEditingApp(app);
    const mode = app.type === 'apk' ? 'apk' : app.type === 'html' || Boolean(app.htmlCode) ? 'html' : 'url';
    setInputMode(mode);
    setFormTitle(app.title);
    setFormUrl(app.url || 'https://');
    setFormHtmlCode(app.htmlCode || '');
    setFormIconUrl(app.iconUrl);
    setFormCategory(app.category || 'Game');
    setFormPublisher(app.publisher || '');
    setParsedApkMeta(app.apkInfo || null);
    setApkFile(null);
    setIsParsingApk(false);
    setApkError(null);
    setIsAddMode(true);
  };

  // APK file processor
  const handleSelectApkFile = async (file: File) => {
    sound.playSelect();
    setApkFile(file);
    setIsParsingApk(true);
    setApkError(null);
    setApkParseStatus('APKバイナリを読み込み中 (JSZip)...');

    try {
      const result = await parseApkFile(file, (status) => {
        setApkParseStatus(status);
      });

      setParsedApkMeta(result.metadata);
      setFormTitle(result.metadata.appName);
      setFormPublisher(result.metadata.packageName);
      setFormCategory('Game');
      if (result.iconDataUrl) {
        setFormIconUrl(result.iconDataUrl);
      }
      if (result.metadata.entryHtml) {
        setFormHtmlCode(result.metadata.entryHtml);
      }
      sound.playOption();
    } catch (err: any) {
      console.error('Error parsing APK file:', err);
      setApkError(err.message || 'APKファイルの解析に失敗しました。');
      sound.playBack();
    } finally {
      setIsParsingApk(false);
    }
  };

  const handleSelectApkPreset = (preset: ApkPreset) => {
    sound.playSelect();
    setApkFile(null);
    setParsedApkMeta(preset.metadata);
    setFormTitle(preset.metadata.appName);
    setFormPublisher(preset.metadata.packageName);
    setFormCategory(preset.category);
    setFormIconUrl(preset.iconUrl);
    setFormHtmlCode(preset.metadata.entryHtml || '');
    setApkError(null);
  };

  // Icon file upload reader
  const handleIconFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setFormIconUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Generate fallback SVG icon
  const handleGenerateFallbackIcon = () => {
    if (inputMode === 'apk') {
      const fallback = generateApkFallbackIcon(formTitle || 'Android App', parsedApkMeta?.packageName);
      setFormIconUrl(fallback);
      return;
    }
    const title = formTitle || (inputMode === 'html' ? 'HTML5 APP' : 'WEB APP');
    const isHtml = inputMode === 'html';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${isHtml ? '#10b981' : '#3b82f6'}" />
          <stop offset="100%" stop-color="${isHtml ? '#047857' : '#1d4ed8'}" />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#grad)" rx="24"/>
      <circle cx="200" cy="180" r="100" fill="#ffffff" fill-opacity="0.15" />
      <text x="200" y="210" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="72">
        ${isHtml ? 'HTML' : title.charAt(0).toUpperCase()}
      </text>
      <text x="200" y="330" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="28">
        ${title.substring(0, 14).toUpperCase()}
      </text>
    </svg>`;
    setFormIconUrl(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    if (inputMode === 'url' && !formUrl.trim()) return;
    if (inputMode === 'html' && !formHtmlCode.trim()) return;
    if (inputMode === 'apk' && !parsedApkMeta && !formHtmlCode.trim()) return;

    sound.playSelect();

    const normalizedUrl =
      inputMode === 'url'
        ? normalizeUrl(formUrl)
        : inputMode === 'apk'
        ? 'apk://local'
        : 'html://inline';

    const finalIcon =
      formIconUrl.trim() ||
      (inputMode === 'apk'
        ? generateApkFallbackIcon(formTitle, parsedApkMeta?.packageName)
        : inputMode === 'html'
        ? `data:image/svg+xml;utf8,${encodeURIComponent(`
          <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
            <rect width="400" height="400" fill="#10b981" rx="24"/>
            <text x="200" y="220" text-anchor="middle" fill="#ffffff" font-size="56" font-weight="bold">HTML5</text>
          </svg>
        `)}`
        : `data:image/svg+xml;utf8,${encodeURIComponent(`
          <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
            <rect width="400" height="400" fill="#3b82f6" rx="24"/>
            <text x="200" y="220" text-anchor="middle" fill="#ffffff" font-size="72" font-weight="bold">${formTitle.charAt(0).toUpperCase()}</text>
          </svg>
        `)}`);

    const appId = editingApp ? editingApp.id : `app-apk-${Date.now()}`;

    // If a physical APK file was uploaded, save it into IndexedDB
    if (apkFile) {
      try {
        await saveApkBlob(appId, apkFile, apkFile.name);
      } catch (saveErr) {
        console.warn('Failed to save APK blob to IndexedDB:', saveErr);
      }
    }

    if (editingApp) {
      // Update existing
      onUpdateApp({
        ...editingApp,
        title: formTitle,
        type: inputMode,
        url: normalizedUrl,
        htmlCode: inputMode === 'html' || inputMode === 'apk' ? formHtmlCode : undefined,
        iconUrl: finalIcon,
        category: formCategory,
        publisher: formPublisher,
        apkInfo: inputMode === 'apk' ? (parsedApkMeta || editingApp.apkInfo) : undefined,
        apkStorageId: inputMode === 'apk' ? (editingApp.apkStorageId || appId) : undefined,
      });
    } else {
      // Add new
      const newApp: WebApp = {
        id: appId,
        title: formTitle,
        type: inputMode,
        url: normalizedUrl,
        htmlCode: inputMode === 'html' || inputMode === 'apk' ? formHtmlCode : undefined,
        iconUrl: finalIcon,
        category: formCategory,
        publisher: formPublisher,
        addedAt: new Date().toISOString(),
        playTimeMinutes: 0,
        favorite: false,
        apkInfo: inputMode === 'apk' ? (parsedApkMeta || undefined) : undefined,
        apkStorageId: inputMode === 'apk' ? appId : undefined,
      };
      onAddApp(newApp);
    }

    setIsAddMode(false);
    setEditingApp(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-4xl max-h-[90vh] bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-neutral-800">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-gray-200 dark:border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gray-800 text-white flex items-center justify-center font-bold text-lg">
              ⚙️
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">本体設定 (Settings)</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">URL・HTMLコードの追加、テーマ、機能の設定</p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playBack();
              onClose();
            }}
            className="p-2 rounded-full text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Main Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-48 sm:w-56 border-r border-gray-200 dark:border-neutral-800 p-4 space-y-2 bg-gray-50/50 dark:bg-neutral-900/50 shrink-0">
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('urls');
                setIsAddMode(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                activeTab === 'urls'
                  ? 'bg-sky-500 text-white shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-neutral-800'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>URL・HTMLアプリ管理</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('theme');
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                activeTab === 'theme'
                  ? 'bg-sky-500 text-white shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-neutral-800'
              }`}
            >
              <Palette className="w-4 h-4" />
              <span>テーマ設定</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('sound');
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                activeTab === 'sound'
                  ? 'bg-sky-500 text-white shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-neutral-800'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>サウンド・効果音</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('data');
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                activeTab === 'data'
                  ? 'bg-sky-500 text-white shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-neutral-800'
              }`}
            >
              <RefreshCw className="w-4 h-4" />
              <span>データ管理・引継ぎ</span>
            </button>
          </div>

          {/* Right Content Area */}
          <div className="flex-1 p-6 overflow-y-auto">
            {/* TAB 1: URL & HTML App Management */}
            {activeTab === 'urls' && (
              <div>
                {!isAddMode ? (
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                      <div>
                        <h3 className="text-base font-bold text-gray-900 dark:text-white">
                          登録済みソフト一覧 ({apps.length})
                        </h3>
                        <p className="text-xs text-gray-500">Web URL または HTMLコードから直接起動できます</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenAddForm('url')}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
                        >
                          <Plus className="w-4 h-4" />
                          <span>URL追加</span>
                        </button>
                        <button
                          onClick={() => handleOpenAddForm('html')}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
                        >
                          <Code className="w-4 h-4" />
                          <span>HTMLコード追加</span>
                        </button>
                        <button
                          onClick={() => handleOpenAddForm('apk')}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lime-600 hover:bg-lime-500 text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
                        >
                          <Smartphone className="w-4 h-4" />
                          <span>APKファイル追加</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {apps.length === 0 ? (
                        <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-200 dark:border-neutral-800 rounded-2xl">
                          <p className="font-bold text-sm">登録されているソフトはありません</p>
                          <p className="text-xs mt-1">上のボタンからURL、HTMLコード、APKファイルを追加してください</p>
                        </div>
                      ) : (
                        apps.map((app) => {
                          const isApk = app.type === 'apk';
                          const isHtml = !isApk && (app.type === 'html' || Boolean(app.htmlCode));
                          return (
                            <div
                              key={app.id}
                              className="flex items-center justify-between p-3.5 rounded-2xl border border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-800/50 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
                            >
                              <div className="flex items-center gap-3.5 overflow-hidden">
                                <img
                                  src={app.iconUrl}
                                  alt={app.title}
                                  className="w-12 h-12 rounded-xl object-cover border border-gray-300 dark:border-neutral-700 shrink-0"
                                />
                                <div className="truncate min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-sm text-gray-900 dark:text-white truncate">
                                      {app.title}
                                    </span>
                                    {isApk ? (
                                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-lime-100 dark:bg-lime-950/60 text-lime-700 dark:text-lime-300 border border-lime-300 dark:border-lime-800 shrink-0 flex items-center gap-1">
                                        <Smartphone className="w-3 h-3" />
                                        <span>ANDROID APK</span>
                                      </span>
                                    ) : isHtml ? (
                                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 shrink-0">
                                        HTML5
                                      </span>
                                    ) : (
                                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-300 dark:border-sky-800 shrink-0">
                                        URL
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-gray-500 dark:text-gray-400 font-mono truncate">
                                    {isApk
                                      ? `${app.apkInfo?.packageName || 'com.android.app'} (APKパッケージ)`
                                      : isHtml
                                      ? 'エミュレータ直接実行 (HTML/CSS/JS)'
                                      : app.url}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                                <button
                                  onClick={() => handleOpenEditForm(app)}
                                  className="p-2 rounded-xl bg-gray-200 dark:bg-neutral-700 text-gray-700 dark:text-gray-200 hover:bg-sky-500 hover:text-white transition-colors"
                                  title="編集"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>

                                <button
                                  onClick={() => {
                                    if (confirm(`「${app.title}」を削除してもよろしいですか？`)) {
                                      sound.playBack();
                                      onDeleteApp(app.id);
                                    }
                                  }}
                                  className="p-2 rounded-xl bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white transition-colors"
                                  title="削除"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                ) : (
                  /* Add / Edit Form */
                  <form onSubmit={handleSaveForm} className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-neutral-800">
                      <h3 className="text-base font-bold text-gray-900 dark:text-white">
                        {editingApp
                          ? `${editingApp.title} の編集`
                          : inputMode === 'apk'
                          ? '新規 Android APK の追加 (仮想エミュレータ実行)'
                          : inputMode === 'html'
                          ? '新規 HTML5 アプリの追加 (エミュレータ直接実行)'
                          : '新規 Web URL の追加'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setIsAddMode(false)}
                        className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white"
                      >
                        キャンセル
                      </button>
                    </div>

                    {/* Mode Selector Tabs */}
                    <div className="flex rounded-2xl bg-gray-100 dark:bg-neutral-800 p-1 border border-gray-200 dark:border-neutral-700">
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setInputMode('url');
                        }}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                          inputMode === 'url'
                            ? 'bg-white dark:bg-neutral-900 text-sky-600 dark:text-sky-400 shadow-sm'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
                        }`}
                      >
                        <Globe className="w-4 h-4" />
                        <span>Web URL</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setInputMode('html');
                          if (!formHtmlCode) {
                            setFormHtmlCode(HTML_PRESETS[0].code);
                          }
                        }}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                          inputMode === 'html'
                            ? 'bg-white dark:bg-neutral-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
                        }`}
                      >
                        <Code className="w-4 h-4" />
                        <span>HTMLコード</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setInputMode('apk');
                          if (!parsedApkMeta) {
                            handleSelectApkPreset(APK_PRESETS[0]);
                          }
                        }}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                          inputMode === 'apk'
                            ? 'bg-white dark:bg-neutral-900 text-lime-600 dark:text-lime-400 shadow-sm'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
                        }`}
                      >
                        <Smartphone className="w-4 h-4" />
                        <span>Android APK</span>
                      </button>
                    </div>

                    {/* APK Upload & Mode Section */}
                    {inputMode === 'apk' && (
                      <div className="space-y-4 p-4 rounded-2xl bg-neutral-900/40 border border-lime-500/20">
                        {/* Preset Selection Buttons */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-lime-400 flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>人気APKプリセット (ワンクリックで即座に追加可能):</span>
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {APK_PRESETS.map((preset) => (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => handleSelectApkPreset(preset)}
                                className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                                  parsedApkMeta?.packageName === preset.metadata.packageName
                                    ? 'bg-lime-950/60 border-lime-500 text-white'
                                    : 'bg-neutral-800/60 border-neutral-700 text-neutral-300 hover:bg-neutral-800'
                                }`}
                              >
                                <img
                                  src={preset.iconUrl}
                                  alt={preset.metadata.appName}
                                  className="w-9 h-9 rounded-xl object-cover shrink-0 border border-neutral-700"
                                />
                                <div className="truncate min-w-0">
                                  <div className="text-xs font-bold truncate">{preset.metadata.appName}</div>
                                  <div className="text-[10px] text-neutral-400 font-mono truncate">{preset.metadata.packageName}</div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Drop / File Selector for user APKs / XAPKs */}
                        <div>
                          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                            お手持ちの .apk / .xapk ファイルをアップロード:
                          </label>
                          <label
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.preventDefault();
                              const file = e.dataTransfer.files?.[0];
                              if (
                                file &&
                                (file.name.toLowerCase().endsWith('.apk') ||
                                  file.name.toLowerCase().endsWith('.xapk') ||
                                  file.type.includes('package-archive'))
                              ) {
                                handleSelectApkFile(file);
                              } else {
                                alert('拡張子が .apk または .xapk のAndroidファイルを選択してください。');
                              }
                            }}
                            className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-lime-500/40 hover:border-lime-500 rounded-2xl bg-neutral-800/40 hover:bg-neutral-800/80 cursor-pointer transition-colors group"
                          >
                            <FileArchive className="w-10 h-10 text-lime-400 group-hover:scale-110 transition-transform mb-2" />
                            <div className="flex items-center gap-1.5 mb-1">
                              <span className="text-[10px] font-black px-2 py-0.5 rounded bg-lime-500/20 text-lime-400">
                                .APK
                              </span>
                              <span className="text-[10px] font-black px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                                .XAPK
                              </span>
                            </div>
                            <div className="text-xs font-bold text-white">
                              {apkFile ? apkFile.name : 'APK または XAPK ファイルをドラッグ＆ドロップ / クリックして選択'}
                            </div>
                            <div className="text-[11px] text-neutral-400 mt-1">
                              AndroidManifest.xml、manifest.json、アプリアイコン、パッケージ構成を自動解析します
                            </div>
                            <input
                              type="file"
                              accept=".apk,.xapk,application/vnd.android.package-archive,application/octet-stream"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleSelectApkFile(file);
                              }}
                              className="hidden"
                            />
                          </label>
                        </div>

                        {/* Parsing Status Indicator */}
                        {isParsingApk && (
                          <div className="p-4 rounded-xl bg-neutral-800 border border-lime-500/40 flex items-center gap-3">
                            <div className="w-5 h-5 border-2 border-lime-400 border-t-transparent rounded-full animate-spin shrink-0" />
                            <div className="text-xs text-lime-300 font-mono animate-pulse">
                              {apkParseStatus}
                            </div>
                          </div>
                        )}

                        {/* Error Indicator */}
                        {apkError && (
                          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-300 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{apkError}</span>
                          </div>
                        )}

                        {/* Parsed APK Metadata Inspector Card */}
                        {parsedApkMeta && !isParsingApk && (
                          <div className="p-4 rounded-xl bg-neutral-800/90 border border-lime-500/40 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-lime-400 flex items-center gap-1.5">
                                <ShieldCheck className="w-4 h-4 text-lime-400" />
                                <span>APK 解析完了 (AndroidManifest.xml 検出)</span>
                              </span>
                              <span className="text-[10px] text-neutral-400 font-mono">
                                {parsedApkMeta.isWebBased ? 'Hybrid / Web APK' : 'Native Android APK'}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                              <div className="bg-neutral-900/80 p-2 rounded-lg border border-neutral-700">
                                <span className="text-neutral-500 block text-[10px]">Package:</span>
                                <span className="font-mono text-white truncate block">{parsedApkMeta.packageName}</span>
                              </div>
                              <div className="bg-neutral-900/80 p-2 rounded-lg border border-neutral-700">
                                <span className="text-neutral-500 block text-[10px]">Version:</span>
                                <span className="font-mono text-white">v{parsedApkMeta.versionName || '1.0.0'}</span>
                              </div>
                              <div className="bg-neutral-900/80 p-2 rounded-lg border border-neutral-700">
                                <span className="text-neutral-500 block text-[10px]">Target SDK:</span>
                                <span className="font-mono text-white">API {parsedApkMeta.targetSdkVersion || 34}</span>
                              </div>
                              <div className="bg-neutral-900/80 p-2 rounded-lg border border-neutral-700">
                                <span className="text-neutral-500 block text-[10px]">DEX Classes:</span>
                                <span className="font-mono text-white">{parsedApkMeta.dexClassCount || 64} クラス</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                        タイトル (Title) *
                      </label>
                      <input
                        type="text"
                        required
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder={inputMode === 'apk' ? '例: Android Game' : inputMode === 'html' ? '例: マイ HTML5 ゲーム' : '例: 2048 Game, Google'}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                      />
                    </div>

                    {inputMode === 'url' ? (
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                          Web URL *
                        </label>
                        <input
                          type="url"
                          required
                          value={formUrl}
                          onChange={(e) => setFormUrl(e.target.value)}
                          placeholder="https://example.com"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-900 dark:text-white text-sm font-mono focus:ring-2 focus:ring-sky-500 outline-none"
                        />
                      </div>
                    ) : inputMode === 'html' ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                            HTML / CSS / JavaScript コード *
                          </label>
                          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                            ⚡ エミュレータ画面内で直接起動します
                          </span>
                        </div>

                        {/* Preset Buttons */}
                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400">
                            サンプルコードを挿入:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {HTML_PRESETS.map((preset, pIdx) => (
                              <button
                                key={pIdx}
                                type="button"
                                onClick={() => {
                                  sound.playClick();
                                  setFormHtmlCode(preset.code);
                                  if (!formTitle) setFormTitle(preset.name.replace(/^[^\s]+\s/, ''));
                                  setFormCategory(preset.category);
                                }}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 transition-colors"
                              >
                                {preset.name}
                              </button>
                            ))}
                          </div>
                        </div>

                        <textarea
                          required
                          rows={10}
                          value={formHtmlCode}
                          onChange={(e) => setFormHtmlCode(e.target.value)}
                          placeholder="<!DOCTYPE html><html><head><style>...</style></head><body><h1>Hello World</h1><script>...</script></body></html>"
                          className="w-full p-3.5 rounded-xl border border-gray-300 dark:border-neutral-700 bg-neutral-900 text-emerald-400 text-xs font-mono focus:ring-2 focus:ring-emerald-500 outline-none leading-relaxed"
                        />
                      </div>
                    ) : null}

                    {/* Icon Selection */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                        アイコン画像 (Icon Image)
                      </label>
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-neutral-800 border border-gray-300 dark:border-neutral-700 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {formIconUrl ? (
                            <img src={formIconUrl} alt="Preview" className="w-full h-full object-cover" />
                          ) : (
                            <Image className="w-6 h-6 text-gray-400" />
                          )}
                        </div>

                        <div className="space-y-2 flex-1">
                          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-200 dark:bg-neutral-700 text-gray-800 dark:text-gray-200 text-xs font-bold cursor-pointer hover:bg-gray-300 dark:hover:bg-neutral-600 transition-colors">
                            <Upload className="w-4 h-4" />
                            <span>画像をアップロード</span>
                            <input type="file" accept="image/*" onChange={handleIconFileUpload} className="hidden" />
                          </label>

                          <button
                            type="button"
                            onClick={handleGenerateFallbackIcon}
                            className="ml-2 text-xs text-sky-600 dark:text-sky-400 hover:underline font-semibold"
                          >
                            自動デザインアイコンを作成
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                          カテゴリ (Category)
                        </label>
                        <select
                          value={formCategory}
                          onChange={(e) => setFormCategory(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-900 dark:text-white text-xs outline-none"
                        >
                          <option value="Game">Game (ゲーム)</option>
                          <option value="Tool">Tool (ツール)</option>
                          <option value="Information">Information (情報)</option>
                          <option value="Utility">Utility (ユーティリティ)</option>
                          <option value="Other">Other (その他)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                          配信元 / パブリッシャー
                        </label>
                        <input
                          type="text"
                          value={formPublisher}
                          onChange={(e) => setFormPublisher(e.target.value)}
                          placeholder={inputMode === 'html' ? '例: Local HTML Dev' : '例: Web Dev'}
                          className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-900 dark:text-white text-xs outline-none"
                        />
                      </div>
                    </div>

                    <div className="pt-4 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setIsAddMode(false)}
                        className="px-5 py-2.5 rounded-xl border border-gray-300 dark:border-neutral-700 text-gray-700 dark:text-gray-300 text-xs font-bold hover:bg-gray-100 dark:hover:bg-neutral-800"
                      >
                        キャンセル
                      </button>
                      <button
                        type="submit"
                        className={`px-6 py-2.5 rounded-xl text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all ${
                          inputMode === 'apk'
                            ? 'bg-lime-600 hover:bg-lime-500'
                            : inputMode === 'html'
                            ? 'bg-emerald-600 hover:bg-emerald-500'
                            : 'bg-sky-500 hover:bg-sky-400'
                        }`}
                      >
                        {inputMode === 'apk' ? 'APKをSwitchに登録' : '保存する'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* TAB 2: Theme Settings */}
            {activeTab === 'theme' && (
              <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-1">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">テーマカラー設定 (Basic Theme)</h3>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { id: 'light', name: 'ベーシックホワイト (Basic White)', bg: 'bg-white text-gray-900 border-gray-300' },
                    { id: 'dark', name: 'ベーシックブラック (Basic Black)', bg: 'bg-neutral-900 text-white border-neutral-700' },
                    { id: 'neon', name: 'ネオンレッド＆ブルー (Neon Joy-Con)', bg: 'bg-gradient-to-r from-red-500 to-blue-500 text-white border-white' },
                    { id: 'oled', name: 'OLEDサイバー (Cyber OLED)', bg: 'bg-black text-amber-400 border-amber-500' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        sound.playSelect();
                        onUpdateSettings({ ...settings, theme: t.id as ThemeMode });
                      }}
                      className={`p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${t.bg} ${
                        settings.theme === t.id ? 'ring-4 ring-sky-500 scale-102' : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span className="font-bold text-xs">{t.name}</span>
                      {settings.theme === t.id && <Check className="w-5 h-5 text-sky-400" />}
                    </button>
                  ))}
                </div>

                {/* Section: Custom Wallpaper Upload & Management */}
                <div className="pt-5 border-t border-gray-200 dark:border-neutral-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Image className="w-5 h-5 text-sky-500" />
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white">カスタム壁紙のアップロード (Custom Wallpaper)</h4>
                    </div>
                    {settings.customWallpaperUrl && (
                      <button
                        onClick={handleRemoveWallpaper}
                        className="text-xs font-bold text-rose-500 hover:text-rose-600 flex items-center gap-1 bg-rose-50 dark:bg-rose-950/40 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>壁紙を解除</span>
                      </button>
                    )}
                  </div>

                  {/* Upload Box / Drag area */}
                  <div className="p-4 rounded-2xl border-2 border-dashed border-gray-300 dark:border-neutral-700 bg-gray-50/50 dark:bg-neutral-800/50 flex flex-col items-center justify-center gap-3">
                    {settings.customWallpaperUrl ? (
                      <div className="w-full space-y-3">
                        <div className="relative w-full h-32 rounded-xl overflow-hidden border border-gray-200 dark:border-neutral-700 shadow-md">
                          <div
                            className="absolute inset-0 bg-cover bg-center"
                            style={{
                              backgroundImage: `url(${settings.customWallpaperUrl})`,
                              opacity: settings.wallpaperOpacity ?? 0.85,
                              filter: settings.wallpaperBlur ? `blur(${settings.wallpaperBlur}px)` : 'none',
                            }}
                          />
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center text-white text-xs font-extrabold shadow-sm">
                            プレビュー (Current Wallpaper)
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-2">
                        <Upload className="w-8 h-8 text-sky-500 mx-auto mb-1 animate-bounce" />
                        <p className="text-xs font-bold text-gray-700 dark:text-gray-300">画像をアップロードして壁紙に設定</p>
                        <p className="text-[10px] text-gray-500">JPG, PNG, WebP, GIF (推奨: 1920x1080以上)</p>
                      </div>
                    )}

                    <label className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold cursor-pointer shadow-md transition-all active:scale-95 flex items-center gap-2">
                      <Upload className="w-4 h-4" />
                      <span>{settings.customWallpaperUrl ? '別の画像をアップロード' : '画像ファイルを選択'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleWallpaperFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Preset Wallpapers */}
                  <div>
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-2">おすすめプリセット壁紙</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {WALLPAPER_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          onClick={() => {
                            sound.playSelect();
                            onUpdateSettings({
                              ...settings,
                              customWallpaperUrl: preset.url,
                              wallpaperOpacity: settings.wallpaperOpacity ?? 0.85,
                              wallpaperBlur: settings.wallpaperBlur ?? 0,
                            });
                          }}
                          className={`relative h-16 rounded-xl overflow-hidden border-2 transition-all ${
                            settings.customWallpaperUrl === preset.url
                              ? 'border-sky-500 ring-2 ring-sky-400/50 scale-102'
                              : 'border-gray-200 dark:border-neutral-700 hover:opacity-90'
                          }`}
                        >
                          <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-1 text-center">
                            <span className="text-[10px] font-extrabold text-white">{preset.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Controls for Wallpaper Opacity & Blur */}
                  {settings.customWallpaperUrl && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-gray-100 dark:bg-neutral-800/70 border border-gray-200 dark:border-neutral-700">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                          壁紙の不透明度 ({Math.round((settings.wallpaperOpacity ?? 0.85) * 100)}%)
                        </label>
                        <input
                          type="range"
                          min="0.1"
                          max="1.0"
                          step="0.05"
                          value={settings.wallpaperOpacity ?? 0.85}
                          onChange={(e) => {
                            onUpdateSettings({
                              ...settings,
                              wallpaperOpacity: parseFloat(e.target.value),
                            });
                          }}
                          className="w-full accent-sky-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                          ぼかし効果 ({settings.wallpaperBlur ?? 0}px)
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="20"
                          step="1"
                          value={settings.wallpaperBlur ?? 0}
                          onChange={(e) => {
                            onUpdateSettings({
                              ...settings,
                              wallpaperBlur: parseInt(e.target.value, 10),
                            });
                          }}
                          className="w-full accent-sky-500"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-gray-200 dark:border-neutral-800">
                  <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">時刻表示形式</h4>
                  <div className="flex gap-4">
                    <button
                      onClick={() => onUpdateSettings({ ...settings, timeFormat: '24h' })}
                      className={`px-4 py-2 rounded-xl text-xs font-bold ${
                        settings.timeFormat === '24h'
                          ? 'bg-sky-500 text-white'
                          : 'bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      24時間表記 (14:30)
                    </button>
                    <button
                      onClick={() => onUpdateSettings({ ...settings, timeFormat: '12h' })}
                      className={`px-4 py-2 rounded-xl text-xs font-bold ${
                        settings.timeFormat === '12h'
                          ? 'bg-sky-500 text-white'
                          : 'bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      12時間表記 (2:30 PM)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Sound */}
            {activeTab === 'sound' && (
              <div className="space-y-6">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">操作効果音 (UI Sound Effects)</h3>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-100 dark:bg-neutral-800">
                  <div className="flex items-center gap-3">
                    {settings.soundEnabled ? <Volume2 className="w-6 h-6 text-sky-500" /> : <VolumeX className="w-6 h-6 text-gray-400" />}
                    <div>
                      <div className="font-bold text-sm text-gray-900 dark:text-white">スイッチ風効果音</div>
                      <div className="text-xs text-gray-500">カーソル移動、決定、撮影時のサウンド効果</div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      const enabled = !settings.soundEnabled;
                      sound.setEnabled(enabled);
                      onUpdateSettings({ ...settings, soundEnabled: enabled });
                    }}
                    className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${
                      settings.soundEnabled ? 'bg-sky-500 justify-end' : 'bg-gray-300 dark:bg-neutral-700 justify-start'
                    }`}
                  >
                    <div className="w-6 h-6 rounded-full bg-white shadow-md" />
                  </button>
                </div>

                {settings.soundEnabled && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">
                      効果音の音量 ({Math.round(settings.soundVolume * 100)}%)
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={settings.soundVolume}
                      onChange={(e) => {
                        const vol = parseFloat(e.target.value);
                        sound.setVolume(vol);
                        sound.playClick();
                        onUpdateSettings({ ...settings, soundVolume: vol });
                      }}
                      className="w-full accent-sky-500"
                    />
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Data */}
            {activeTab === 'data' && (
              <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-1">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">セーブデータ管理・引継ぎ</h3>

                {/* Section 0: PWA Home Screen Icon Guide */}
                <div className="p-5 rounded-2xl border border-sky-200 dark:border-sky-900/50 bg-sky-50/60 dark:bg-sky-950/20 space-y-3">
                  <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-bold text-sm">
                    <Smartphone className="w-5 h-5 shrink-0" />
                    <h4>ホーム画面に追加（Switchアイコンの適用）</h4>
                  </div>
                  <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                    スマホやPCのホーム画面に追加すると、Nintendo Switchロゴアイコン付きでアプリのように起動できます！
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="p-3 rounded-xl bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-xs space-y-1">
                      <span className="font-bold text-sky-600 dark:text-sky-400 block">📱 iPhone (iOS / Safari)</span>
                      <ol className="list-decimal list-inside text-gray-600 dark:text-gray-300 text-[11px] space-y-0.5">
                        <li>画面下の <span className="font-bold">「共有ボタン (□↑)」</span> をタップ</li>
                        <li>メニューから <span className="font-bold">「ホーム画面に追加」</span> を選択</li>
                        <li>Joy-Conアイコン付きでホーム画面に登録されます</li>
                      </ol>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-xs space-y-1">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 block">🤖 Android (Chrome)</span>
                      <ol className="list-decimal list-inside text-gray-600 dark:text-gray-300 text-[11px] space-y-0.5">
                        <li>右上メニュー <span className="font-bold">「⋮」</span> をタップ</li>
                        <li><span className="font-bold">「アプリをインストール」</span> または <span className="font-bold">「ホーム画面に追加」</span> をタップ</li>
                        <li>高画質アイコン付きでインストールされます</li>
                      </ol>
                    </div>
                  </div>
                </div>

                {/* Section 1: Save Code Export */}
                <div className="p-5 rounded-2xl border border-gray-200 dark:border-neutral-800 bg-gray-50/70 dark:bg-neutral-800/50 space-y-4">
                  <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-bold text-sm">
                    <Key className="w-5 h-5" />
                    <h4>セーブコードの発行 (データのバックアップ)</h4>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    登録したWEBアプリ、アルバム画像、設定、プロフィールを文字列形式の「セーブコード」として出力します。別の端末やブラウザへ移行する際にお使いください。
                  </p>

                  {!issuedSaveCode ? (
                    <button
                      onClick={handleGenerateCode}
                      className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                    >
                      <Key className="w-4 h-4" />
                      <span>セーブコードを発行する</span>
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <div className="relative">
                        <textarea
                          readOnly
                          rows={3}
                          value={issuedSaveCode}
                          className="w-full p-3 rounded-xl border border-sky-300 dark:border-sky-800 bg-white dark:bg-neutral-900 text-gray-800 dark:text-gray-200 text-xs font-mono break-all focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={handleCopyCode}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm ${
                            copySuccess
                              ? 'bg-emerald-600 text-white'
                              : 'bg-sky-600 hover:bg-sky-500 text-white'
                          }`}
                        >
                          {copySuccess ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>コピーしました！</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>コードをコピー</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={handleDownloadBackupFile}
                          className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 dark:bg-neutral-700 dark:hover:bg-neutral-600 text-gray-800 dark:text-gray-200 text-xs font-bold transition-all flex items-center gap-1.5"
                        >
                          <Download className="w-4 h-4" />
                          <span>テキストファイル保存</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Section 2: Save Code Import */}
                <div className="p-5 rounded-2xl border border-gray-200 dark:border-neutral-800 bg-gray-50/70 dark:bg-neutral-800/50 space-y-4">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                    <FileText className="w-5 h-5" />
                    <h4>セーブコードの入力・復元 (データの引継ぎ)</h4>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    発行された「セーブコード」をここに貼り付けて復元ボタンを押すと、すべてのアプリや設定をこの端末に引き継ぎます。
                  </p>

                  <div className="space-y-3">
                    <textarea
                      rows={3}
                      placeholder="ここにセーブコード (SWITCH-...) を貼り付けてください"
                      value={inputSaveCode}
                      onChange={(e) => {
                        setInputSaveCode(e.target.value);
                        setRestoreMessage(null);
                      }}
                      className="w-full p-3 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white text-xs font-mono outline-none focus:ring-2 focus:ring-emerald-500"
                    />

                    {restoreMessage && (
                      <div
                        className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                          restoreMessage.isError
                            ? 'bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
                            : 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
                        }`}
                      >
                        {restoreMessage.isError ? (
                          <AlertCircle className="w-4 h-4 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        )}
                        <span>{restoreMessage.text}</span>
                      </div>
                    )}

                    <button
                      onClick={handleRestoreSaveCode}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>セーブデータを復元する</span>
                    </button>
                  </div>
                </div>

                {/* Section 3: Reset Data */}
                <div className="p-5 rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/20 space-y-3">
                  <h4 className="font-bold text-sm text-rose-600 dark:text-rose-400">本体の初期化 (All Data Reset)</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    登録したすべてのURLアプリ、カスタム設定、アルバム写真、ユーザーデータを消去し、初期状態にリセットします。
                  </p>
                  <button
                    onClick={() => {
                      if (confirm('本当にすべてのデータを初期化しますか？この操作は取り消せません。')) {
                        sound.playBack();
                        onResetData();
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>データを完全に初期化する</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
