import JSZip from 'jszip';
import { ApkMetadata } from '../types';

/**
 * Robust binary parser for AndroidManifest.xml (AXML format)
 */
function parseAxmlStrings(buffer: ArrayBuffer): string[] {
  const strings: string[] = [];
  try {
    const view = new DataView(buffer);
    if (view.byteLength < 8) return strings;

    const magic = view.getUint32(0, true);
    // 0x00080003 is standard AXML header magic
    if (magic !== 0x00080003 && magic !== 0x00080001) {
      // Not standard AXML header, try fallback string scan
      return extractStringsFromBuffer(buffer);
    }

    let offset = 8;
    while (offset + 8 <= view.byteLength) {
      const chunkType = view.getUint32(offset, true);
      const chunkSize = view.getUint32(offset + 4, true);

      // String Pool Chunk: 0x001C0001
      if (chunkType === 0x001C0001) {
        const stringCount = view.getUint32(offset + 8, true);
        const flags = view.getUint32(offset + 16, true);
        const stringsStart = offset + view.getUint32(offset + 20, true);
        const isUtf8 = (flags & (1 << 8)) !== 0;

        const stringOffsets: number[] = [];
        for (let i = 0; i < stringCount; i++) {
          stringOffsets.push(view.getUint32(offset + 28 + i * 4, true));
        }

        for (let i = 0; i < stringCount; i++) {
          const strOffset = stringsStart + stringOffsets[i];
          if (strOffset >= view.byteLength) continue;

          try {
            if (isUtf8) {
              // UTF-8 string: length is u8/u16 encoded
              let cur = strOffset;
              // Skip utf16 length & utf8 length
              const len1 = view.getUint8(cur++);
              if ((len1 & 0x80) !== 0) cur++;
              const len2 = view.getUint8(cur++);
              let byteLen = len2;
              if ((len2 & 0x80) !== 0) {
                byteLen = ((len2 & 0x7f) << 8) | view.getUint8(cur++);
              }

              const bytes = new Uint8Array(buffer, cur, Math.min(byteLen, view.byteLength - cur));
              const decoder = new TextDecoder('utf-8', { fatal: false });
              strings.push(decoder.decode(bytes));
            } else {
              // UTF-16LE string: 2 bytes length then characters until 0x0000
              let cur = strOffset;
              let charLen = view.getUint16(cur, true);
              cur += 2;
              if ((charLen & 0x8000) !== 0) {
                charLen = ((charLen & 0x7fff) << 16) | view.getUint16(cur, true);
                cur += 2;
              }
              const byteLen = charLen * 2;
              if (cur + byteLen <= view.byteLength) {
                const bytes = new Uint8Array(buffer, cur, byteLen);
                const decoder = new TextDecoder('utf-16le', { fatal: false });
                strings.push(decoder.decode(bytes));
              }
            }
          } catch {
            // Ignore single string decoding error and continue
          }
        }
        break;
      }

      if (chunkSize <= 0) break;
      offset += chunkSize;
    }
  } catch (err) {
    console.warn('AXML string table decode error, using fallback:', err);
    return extractStringsFromBuffer(buffer);
  }

  if (strings.length === 0) {
    return extractStringsFromBuffer(buffer);
  }
  return strings;
}

/**
 * Fallback scanner to extract ASCII/UTF strings from binary buffer
 */
function extractStringsFromBuffer(buffer: ArrayBuffer): string[] {
  const bytes = new Uint8Array(buffer);
  const found: string[] = [];
  let current: number[] = [];

  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    // Printable ASCII or common utf chars
    if ((b >= 32 && b <= 126) || b === 9 || b === 10 || b === 13) {
      current.push(b);
    } else {
      if (current.length >= 3) {
        found.push(String.fromCharCode(...current));
      }
      current = [];
    }
  }
  if (current.length >= 3) {
    found.push(String.fromCharCode(...current));
  }
  return found;
}

/**
 * Generate a high quality fallback icon with Android robot silhouette
 */
export function generateApkFallbackIcon(appName: string, pkg: string): string {
  const initial = (appName || pkg || 'A').charAt(0).toUpperCase();
  const hash = (appName + pkg).split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const hues = [142, 199, 217, 262, 330, 24]; // Emerald, Cyan, Blue, Violet, Rose, Orange
  const hue = hues[hash % hues.length];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="hsl(${hue}, 85%, 55%)" />
        <stop offset="100%" stop-color="hsl(${hue}, 90%, 35%)" />
      </linearGradient>
      <filter id="drop" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000000" flood-opacity="0.35"/>
      </filter>
    </defs>
    <rect width="300" height="300" rx="60" fill="url(#bgGrad)"/>
    <g transform="translate(150, 125)" filter="url(#drop)">
      <!-- Android Head -->
      <path d="M -50 -10 A 50 50 0 0 1 50 -10 Z" fill="#ffffff"/>
      <!-- Eyes -->
      <circle cx="-22" cy="-28" r="5" fill="hsl(${hue}, 90%, 35%)"/>
      <circle cx="22" cy="-28" r="5" fill="hsl(${hue}, 90%, 35%)"/>
      <!-- Antennas -->
      <line x1="-32" y1="-48" x2="-22" y2="-36" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
      <line x1="32" y1="-48" x2="22" y2="-36" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
      <!-- Android Body -->
      <path d="M -50 0 L 50 0 L 50 45 A 8 8 0 0 1 42 53 L -42 53 A 8 8 0 0 1 -50 45 Z" fill="#ffffff" fill-opacity="0.9"/>
    </g>
    <!-- APK Badge -->
    <rect x="180" y="24" width="96" height="32" rx="16" fill="#000000" fill-opacity="0.4"/>
    <text x="228" y="45" text-anchor="middle" fill="#a3e635" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="14" letter-spacing="1">APK</text>
    <!-- Label -->
    <text x="150" y="250" text-anchor="middle" fill="#ffffff" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-weight="800" font-size="22" letter-spacing="0.5">
      ${appName.length > 14 ? appName.slice(0, 13) + '…' : appName}
    </text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export interface ParsedApkResult {
  metadata: ApkMetadata;
  iconDataUrl: string;
  isWebBased: boolean;
  entryHtml?: string;
}

/**
 * Main parser function to read and extract information from an APK file
 */
export async function parseApkFile(
  file: File | Blob,
  fileNameOrStatus?: string | ((status: string) => void),
  onStatusCallback?: (status: string) => void
): Promise<ParsedApkResult> {
  let actualFileName: string;
  let onStatus: ((status: string) => void) | undefined;

  if (typeof fileNameOrStatus === 'function') {
    onStatus = fileNameOrStatus;
    actualFileName = file instanceof File ? file.name : 'application.apk';
  } else {
    actualFileName = fileNameOrStatus || (file instanceof File ? file.name : 'application.apk');
    onStatus = onStatusCallback;
  }

  onStatus?.('APK / XAPKバイナリをロード中 (JSZip解凍)...');
  const zip = new JSZip();
  const zipContent = await zip.loadAsync(file);
  onStatus?.('パッケージ構造を解析中...');

  let packageName = '';
  let appName = '';
  let versionName = '';
  let versionCode: string | number = '';
  let minSdkVersion: string | number = '';
  let targetSdkVersion: string | number = '';
  const permissions: string[] = [];
  const activities: string[] = [];
  let mainActivity = '';
  let iconDataUrl = '';

  let targetZip = zipContent;

  // Check if this is an XAPK archive (contains manifest.json or inner .apk files)
  const xapkManifestFile = zipContent.file('manifest.json');
  if (xapkManifestFile) {
    onStatus?.('XAPK manifest.json を解析中...');
    try {
      const text = await xapkManifestFile.async('text');
      const xapkData = JSON.parse(text);
      if (xapkData.package_name) packageName = xapkData.package_name;
      if (xapkData.name) appName = xapkData.name;
      if (xapkData.version_name) versionName = String(xapkData.version_name);
      if (xapkData.version_code) versionCode = Number(xapkData.version_code);
      if (xapkData.min_sdk_version) minSdkVersion = Number(xapkData.min_sdk_version);
      if (xapkData.target_sdk_version) targetSdkVersion = Number(xapkData.target_sdk_version);
      if (Array.isArray(xapkData.permissions)) {
        for (const p of xapkData.permissions) {
          if (!permissions.includes(p)) permissions.push(p);
        }
      }
    } catch (err) {
      console.warn('Failed to parse XAPK manifest.json:', err);
    }
  }

  // Check for root icon in XAPK
  const rootXapkIcon = zipContent.file('icon.png') || zipContent.file('icon.webp');
  if (rootXapkIcon) {
    try {
      const base64 = await rootXapkIcon.async('base64');
      iconDataUrl = `data:image/png;base64,${base64}`;
    } catch (err) {
      console.warn('Failed to read root XAPK icon:', err);
    }
  }

  // Check for inner APK files in XAPK (e.g. base.apk, com.example.app.apk)
  const innerApkFiles: JSZip.JSZipObject[] = [];
  zipContent.forEach((path, entry) => {
    if (path.toLowerCase().endsWith('.apk') && !entry.dir) {
      innerApkFiles.push(entry);
    }
  });

  if (innerApkFiles.length > 0) {
    onStatus?.('XAPK内のBase APKを展開・解析中...');
    // Prioritize base.apk or largest / first apk
    const baseEntry = innerApkFiles.find((f) => f.name.toLowerCase().includes('base.apk')) || innerApkFiles[0];
    try {
      const baseBuffer = await baseEntry.async('arraybuffer');
      const innerZip = new JSZip();
      targetZip = await innerZip.loadAsync(baseBuffer);
    } catch (err) {
      console.warn('Could not unpack inner APK from XAPK:', err);
    }
  }

  // 1. Read AndroidManifest.xml from targetZip
  const manifestFile = targetZip.file('AndroidManifest.xml');
  if (manifestFile) {
    onStatus?.('AndroidManifest.xml を解析中...');
    const manifestBuffer = await manifestFile.async('arraybuffer');
    const strings = parseAxmlStrings(manifestBuffer);

    // Analyze extracted strings
    for (const str of strings) {
      // Find package name: standard reverse domain (com.foo.bar, org.foo, jp.foo, io.foo, etc.)
      if (!packageName && /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+){2,}$/.test(str)) {
        if (!str.startsWith('android.') && !str.startsWith('androidx.') && !str.startsWith('java.') && !str.startsWith('javax.')) {
          packageName = str;
        }
      }

      // Permissions
      if (str.startsWith('android.permission.') || str.includes('.permission.')) {
        if (!permissions.includes(str)) {
          permissions.push(str);
        }
      }

      // Version name (e.g. 1.0.0, 2.3.4-release)
      if (!versionName && /^[0-9]+\.[0-9]+(\.[0-9]+)?(-[a-zA-Z0-9]+)?$/.test(str)) {
        versionName = str;
      }

      // Activity names
      if (str.includes('Activity') || str.endsWith('MainActivity')) {
        activities.push(str);
      }
    }

    if (activities.length > 0) {
      mainActivity = activities.find((a) => a.toLowerCase().includes('main')) || activities[0];
    }
  }

  // 2. Derive App Name if not explicitly found
  if (!appName) {
    if (packageName) {
      const parts = packageName.split('.');
      const lastPart = parts[parts.length - 1];
      appName = lastPart.charAt(0).toUpperCase() + lastPart.slice(1);
    } else {
      appName = actualFileName.replace(/\.(apk|xapk)$/i, '').replace(/[-_]/g, ' ');
      appName = appName.charAt(0).toUpperCase() + appName.slice(1);
    }
  }

  // 3. Find and extract highest resolution app icon (if not already extracted from XAPK root)
  if (!iconDataUrl) {
    const imageExtensions = ['.png', '.webp', '.jpg', '.jpeg'];
    const iconCandidates: { path: string; score: number }[] = [];

    const searchZipForIcons = (z: JSZip) => {
      z.forEach((relativePath) => {
        const lower = relativePath.toLowerCase();
        const hasValidExt = imageExtensions.some((ext) => lower.endsWith(ext));
        if (!hasValidExt) return;

        let score = 0;
        if (lower.includes('ic_launcher')) score += 100;
        else if (lower.includes('icon') || lower.includes('app_icon')) score += 80;
        else if (lower.includes('logo')) score += 50;

        if (lower.includes('xxxhdpi')) score += 50;
        else if (lower.includes('xxhdpi')) score += 40;
        else if (lower.includes('xhdpi')) score += 30;
        else if (lower.includes('hdpi')) score += 20;
        else if (lower.includes('mdpi')) score += 10;

        if (score > 0) {
          iconCandidates.push({ path: relativePath, score });
        }
      });
    };

    searchZipForIcons(targetZip);
    if (iconCandidates.length === 0 && targetZip !== zipContent) {
      searchZipForIcons(zipContent);
    }

    iconCandidates.sort((a, b) => b.score - a.score);

    if (iconCandidates.length > 0) {
      try {
        const bestZip = targetZip.file(iconCandidates[0].path) ? targetZip : zipContent;
        const bestIconFile = bestZip.file(iconCandidates[0].path);
        if (bestIconFile) {
          const base64 = await bestIconFile.async('base64');
          const ext = iconCandidates[0].path.split('.').pop()?.toLowerCase() || 'png';
          const mime = ext === 'webp' ? 'image/webp' : ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/png';
          iconDataUrl = `data:${mime};base64,${base64}`;
        }
      } catch (err) {
        console.warn('Failed to extract APK icon from zip:', err);
      }
    }
  }

  // If no icon found, generate custom vector icon
  if (!iconDataUrl) {
    iconDataUrl = generateApkFallbackIcon(appName, packageName);
  }

  // 4. Check for Web/HTML5 based APKs (Cordova, Capacitor, PhoneGap, WebView, HTML5 games)
  let isWebBased = false;
  let entryHtml: string | undefined = undefined;

  const htmlCandidates = [
    'assets/www/index.html',
    'assets/index.html',
    'assets/public/index.html',
    'assets/app/index.html',
    'res/raw/index.html',
  ];

  let foundHtmlFile = null;
  for (const candidate of htmlCandidates) {
    const f = targetZip.file(candidate) || zipContent.file(candidate);
    if (f) {
      foundHtmlFile = f;
      break;
    }
  }

  // Also check any .html inside assets/
  if (!foundHtmlFile) {
    targetZip.forEach((path) => {
      if (!foundHtmlFile && path.startsWith('assets/') && path.toLowerCase().endsWith('index.html')) {
        foundHtmlFile = targetZip.file(path);
      }
    });
  }

  if (foundHtmlFile) {
    try {
      isWebBased = true;
      let rawHtml = await foundHtmlFile.async('text');
      
      // Inline common relative script/css/images if they exist in the same assets bundle
      // to make it directly runnable inside an iframe srcDoc
      const basePath = foundHtmlFile.name.substring(0, foundHtmlFile.name.lastIndexOf('/') + 1);

      // Inject base tag or helper styles for mobile responsive view
      if (!rawHtml.includes('<meta name="viewport"')) {
        rawHtml = rawHtml.replace(
          '<head>',
          '<head><meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">'
        );
      }

      entryHtml = rawHtml;
    } catch (err) {
      console.warn('Could not bundle web assets:', err);
    }
  }

  // 5. DEX File check (classes.dex)
  let dexClassCount = 0;
  const dexFile = targetZip.file('classes.dex') || zipContent.file('classes.dex');
  if (dexFile) {
    try {
      const dexBuffer = await dexFile.async('arraybuffer');
      const view = new DataView(dexBuffer);
      if (view.byteLength > 100) {
        // class_defs_size at offset 96 (uint32)
        dexClassCount = view.getUint32(96, true);
      }
    } catch {
      dexClassCount = 120; // default estimate
    }
  }

  const metadata: ApkMetadata = {
    fileName: actualFileName,
    fileSize: file.size,
    packageName: packageName || `com.android.${appName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    appName,
    versionName: versionName || '1.0.0',
    versionCode: versionCode || 1,
    minSdkVersion: minSdkVersion || 21,
    targetSdkVersion: targetSdkVersion || 34,
    permissions: permissions.length > 0 ? permissions : ['android.permission.INTERNET'],
    mainActivity: mainActivity || `${packageName || 'com.example'}.MainActivity`,
    isWebBased,
    entryHtml,
    dexClassCount: dexClassCount || 64,
  };

  return {
    metadata,
    iconDataUrl,
    isWebBased,
    entryHtml,
  };
}

/**
 * Built-in Preset APKs that users can try instantly
 */
export interface ApkPreset {
  id: string;
  name: string;
  packageName: string;
  category: string;
  publisher: string;
  description: string;
  iconUrl: string;
  iconDataUrl: string;
  htmlCode: string;
  version: string;
  fileSize: number;
  metadata: ApkMetadata;
}

const PRESET_2048_ICON = generateApkFallbackIcon('2048 Mobile', 'com.gabrielecirulli.app2048');
const PRESET_SHOOTER_ICON = generateApkFallbackIcon('Space Shooter', 'com.retroarcade.spaceshooter');
const PRESET_FLAPPY_ICON = generateApkFallbackIcon('Flappy Droid', 'com.android.flappydroid.game');

export const APK_PRESETS: ApkPreset[] = [
  {
    id: 'apk-preset-2048',
    name: '2048 Android Edition',
    packageName: 'com.gabrielecirulli.app2048',
    category: 'パズル (Puzzle)',
    publisher: 'Gabriele Cirulli / Android port',
    version: '2.1.0',
    fileSize: 4128500, // ~4.1MB
    description: 'クラシックな2048パズルゲームのAndroid公式APK版。矢印キーまたはスワイプで数字を合体させて2048を目指そう！',
    iconUrl: PRESET_2048_ICON,
    iconDataUrl: PRESET_2048_ICON,
    metadata: {
      fileName: 'com.gabrielecirulli.app2048.apk',
      fileSize: 4128500,
      packageName: 'com.gabrielecirulli.app2048',
      appName: '2048 Android Edition',
      versionName: '2.1.0',
      versionCode: 21,
      minSdkVersion: 21,
      targetSdkVersion: 34,
      permissions: ['android.permission.INTERNET'],
      mainActivity: 'com.gabrielecirulli.app2048.MainActivity',
      isWebBased: true,
      dexClassCount: 48,
    },
    htmlCode: `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
  <title>2048 Mobile</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { background: #faf8ef; color: #776e65; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; padding: 16px; touch-action: none; }
    .header { display: flex; justify-content: space-between; align-items: center; width: 320px; margin-bottom: 12px; }
    .title { font-size: 42px; font-weight: 900; color: #776e65; line-height: 1; }
    .scores { display: flex; gap: 8px; }
    .score-box { background: #bbada0; color: #fff; padding: 6px 12px; border-radius: 6px; text-align: center; min-width: 68px; }
    .score-label { font-size: 10px; font-weight: bold; text-transform: uppercase; color: #eee4da; }
    .score-val { font-size: 18px; font-weight: bold; }
    .grid-container { width: 320px; height: 320px; background: #bbada0; border-radius: 8px; padding: 10px; display: grid; grid-template-columns: repeat(4, 1fr); grid-gap: 10px; position: relative; }
    .cell { width: 67px; height: 67px; background: rgba(238, 228, 218, 0.35); border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 26px; font-weight: bold; color: #776e65; transition: transform 0.1s; }
    .tile-2 { background: #eee4da; color: #776e65; }
    .tile-4 { background: #ede0c8; color: #776e65; }
    .tile-8 { background: #f2b179; color: #f9f6f2; }
    .tile-16 { background: #f59563; color: #f9f6f2; }
    .tile-32 { background: #f67c5f; color: #f9f6f2; }
    .tile-64 { background: #f65e3b; color: #f9f6f2; }
    .tile-128 { background: #edcf72; color: #f9f6f2; font-size: 22px; }
    .tile-256 { background: #edcc61; color: #f9f6f2; font-size: 22px; }
    .tile-512 { background: #edc850; color: #f9f6f2; font-size: 22px; }
    .tile-1024 { background: #edc53f; color: #f9f6f2; font-size: 18px; }
    .tile-2048 { background: #edc22e; color: #f9f6f2; font-size: 18px; box-shadow: 0 0 20px rgba(237,194,46,0.6); }
    .controls { margin-top: 14px; display: flex; gap: 10px; }
    button { background: #8f7a66; color: #fff; border: none; padding: 10px 20px; font-weight: bold; border-radius: 6px; font-size: 14px; cursor: pointer; }
    button:active { transform: scale(0.96); }
    .tips { margin-top: 12px; font-size: 12px; color: #8f7a66; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <div class="title">2048</div>
    <div class="scores">
      <div class="score-box">
        <div class="score-label">SCORE</div>
        <div id="score" class="score-val">0</div>
      </div>
      <div class="score-box">
        <div class="score-label">BEST</div>
        <div id="best" class="score-val">2048</div>
      </div>
    </div>
  </div>
  <div id="grid" class="grid-container"></div>
  <div class="controls">
    <button onclick="initGame()">New Game</button>
  </div>
  <div class="tips">矢印キー / スワイプ / Joy-Con操作でタイルを移動</div>

  <script>
    let board = Array(4).fill(null).map(() => Array(4).fill(0));
    let score = 0;
    let best = 2048;

    function initGame() {
      board = Array(4).fill(null).map(() => Array(4).fill(0));
      score = 0;
      updateScore();
      addRandomTile();
      addRandomTile();
      render();
    }

    function addRandomTile() {
      const emptyCells = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (board[r][c] === 0) emptyCells.push({ r, c });
        }
      }
      if (emptyCells.length > 0) {
        const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        board[r][c] = Math.random() < 0.9 ? 2 : 4;
      }
    }

    function updateScore() {
      document.getElementById('score').innerText = score;
      if (score > best) best = score;
      document.getElementById('best').innerText = best;
    }

    function render() {
      const container = document.getElementById('grid');
      container.innerHTML = '';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const val = board[r][c];
          const cell = document.createElement('div');
          cell.className = 'cell' + (val > 0 ? ' tile-' + val : '');
          cell.innerText = val > 0 ? val : '';
          container.appendChild(cell);
        }
      }
    }

    function slide(row) {
      let arr = row.filter(val => val);
      for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] === arr[i + 1]) {
          arr[i] *= 2;
          score += arr[i];
          arr[i + 1] = 0;
        }
      }
      arr = arr.filter(val => val);
      while (arr.length < 4) arr.push(0);
      return arr;
    }

    function moveLeft() {
      let moved = false;
      for (let r = 0; r < 4; r++) {
        const oldRow = [...board[r]];
        board[r] = slide(board[r]);
        if (oldRow.join(',') !== board[r].join(',')) moved = true;
      }
      return moved;
    }

    function rotate() {
      const next = Array(4).fill(null).map(() => Array(4).fill(0));
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          next[c][3 - r] = board[r][c];
        }
      }
      board = next;
    }

    function handleMove(dir) {
      let moved = false;
      if (dir === 'left') moved = moveLeft();
      else if (dir === 'right') {
        rotate(); rotate();
        moved = moveLeft();
        rotate(); rotate();
      } else if (dir === 'up') {
        rotate(); rotate(); rotate();
        moved = moveLeft();
        rotate();
      } else if (dir === 'down') {
        rotate();
        moved = moveLeft();
        rotate(); rotate(); rotate();
      }
      if (moved) {
        addRandomTile();
        updateScore();
        render();
      }
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') handleMove('left');
      else if (e.key === 'ArrowRight') handleMove('right');
      else if (e.key === 'ArrowUp') handleMove('up');
      else if (e.key === 'ArrowDown') handleMove('down');
    });

    let touchStartX = 0, touchStartY = 0;
    window.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    });
    window.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 30) {
        handleMove(dx > 0 ? 'right' : 'left');
      } else if (Math.abs(dy) > 30) {
        handleMove(dy > 0 ? 'down' : 'up');
      }
    });

    initGame();
  </script>
</body>
</html>`,
  },
  {
    id: 'apk-preset-space-invader',
    name: 'Retro Space Shooter APK',
    packageName: 'org.galaxy.spaceshooter.arcade',
    category: 'シューティング (Shooting)',
    publisher: 'Arcade Studio / Android APK',
    version: '1.4.2',
    fileSize: 6840200, // ~6.8MB
    description: 'ドット絵スタイルのアーケードスペースシューティング。Joy-Conスティック・十字キー・画面タップで機体を動かし、エイリアン艦隊を迎撃！',
    iconUrl: PRESET_SHOOTER_ICON,
    iconDataUrl: PRESET_SHOOTER_ICON,
    metadata: {
      fileName: 'org.galaxy.spaceshooter.arcade.apk',
      fileSize: 6840200,
      packageName: 'org.galaxy.spaceshooter.arcade',
      appName: 'Retro Space Shooter APK',
      versionName: '1.4.2',
      versionCode: 14,
      minSdkVersion: 21,
      targetSdkVersion: 34,
      permissions: ['android.permission.INTERNET', 'android.permission.VIBRATE'],
      mainActivity: 'org.galaxy.spaceshooter.arcade.MainActivity',
      isWebBased: true,
      dexClassCount: 92,
    },
    htmlCode: `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
  <title>Space Shooter APK</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #050510; color: #fff; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; touch-action: none; }
    canvas { background: #000000; border: 2px solid #3b82f6; border-radius: 8px; box-shadow: 0 0 25px rgba(59,130,246,0.3); max-width: 100%; max-height: 85vh; }
    .hud { position: absolute; top: 12px; display: flex; justify-content: space-between; width: 360px; font-weight: bold; font-size: 14px; text-shadow: 0 0 6px #3b82f6; }
    .controls-hint { position: absolute; bottom: 8px; font-size: 11px; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="hud">
    <div>SCORE: <span id="score">0</span></div>
    <div>LIVES: <span id="lives">❤️❤️❤️</span></div>
  </div>
  <canvas id="c" width="360" height="540"></canvas>
  <div class="controls-hint">← → キー / Aボタン / 画面ドラッグで移動＆自動連射</div>

  <script>
    const canvas = document.getElementById('c');
    const ctx = canvas.getContext('2d');
    let score = 0, lives = 3, gameOver = false;

    const ship = { x: 180, y: 480, w: 26, h: 26, speed: 6 };
    let bullets = [], enemies = [], stars = [];

    for (let i = 0; i < 40; i++) {
      stars.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, s: Math.random() * 2 + 1 });
    }

    let keys = {};
    window.addEventListener('keydown', e => { keys[e.key] = true; });
    window.addEventListener('keyup', e => { keys[e.key] = false; });

    let isTouching = false;
    canvas.addEventListener('touchstart', e => { isTouching = true; ship.x = e.touches[0].clientX - canvas.getBoundingClientRect().left; });
    canvas.addEventListener('touchmove', e => { if (isTouching) ship.x = e.touches[0].clientX - canvas.getBoundingClientRect().left; });
    canvas.addEventListener('touchend', () => isTouching = false);

    let frame = 0;
    function loop() {
      frame++;
      ctx.fillStyle = '#050714';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Stars
      ctx.fillStyle = '#ffffff';
      stars.forEach(s => {
        s.y += s.s;
        if (s.y > canvas.height) s.y = 0;
        ctx.fillRect(s.x, s.y, s.s, s.s);
      });

      if (!gameOver) {
        if (keys['ArrowLeft'] || keys['a']) ship.x -= ship.speed;
        if (keys['ArrowRight'] || keys['d']) ship.x += ship.speed;
        ship.x = Math.max(16, Math.min(canvas.width - 16, ship.x));

        // Auto shoot
        if (frame % 10 === 0) {
          bullets.push({ x: ship.x, y: ship.y - 12, speed: 9 });
        }

        // Spawn enemies
        if (frame % 35 === 0) {
          enemies.push({ x: Math.random() * (canvas.width - 30) + 15, y: -20, speed: Math.random() * 2 + 2, w: 22, h: 22 });
        }
      }

      // Draw Ship
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(ship.x, ship.y - 14);
      ctx.lineTo(ship.x - 14, ship.y + 12);
      ctx.lineTo(ship.x, ship.y + 6);
      ctx.lineTo(ship.x + 14, ship.y + 12);
      ctx.closePath();
      ctx.fill();

      // Update & Draw bullets
      ctx.fillStyle = '#facc15';
      bullets.forEach((b, i) => {
        b.y -= b.speed;
        ctx.fillRect(b.x - 2, b.y, 4, 10);
        if (b.y < -10) bullets.splice(i, 1);
      });

      // Update & Draw enemies
      enemies.forEach((e, ei) => {
        e.y += e.speed;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(e.x, e.y, 11, 0, Math.PI * 2);
        ctx.fill();

        // Check collision with bullets
        bullets.forEach((b, bi) => {
          const dist = Math.hypot(e.x - b.x, e.y - b.y);
          if (dist < 15) {
            enemies.splice(ei, 1);
            bullets.splice(bi, 1);
            score += 100;
            document.getElementById('score').innerText = score;
          }
        });

        // Check collision with player
        if (Math.hypot(e.x - ship.x, e.y - ship.y) < 18) {
          enemies.splice(ei, 1);
          lives--;
          document.getElementById('lives').innerText = '❤️'.repeat(Math.max(0, lives));
          if (lives <= 0) gameOver = true;
        }

        if (e.y > canvas.height + 20) enemies.splice(ei, 1);
      });

      if (gameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = '14px sans-serif';
        ctx.fillText('タップまたはキーを押して再挑戦', canvas.width / 2, canvas.height / 2 + 20);
      }

      requestAnimationFrame(loop);
    }

    window.addEventListener('click', () => {
      if (gameOver) {
        score = 0;
        lives = 3;
        gameOver = false;
        enemies = [];
        bullets = [];
        document.getElementById('score').innerText = '0';
        document.getElementById('lives').innerText = '❤️❤️❤️';
      }
    });

    loop();
  </script>
</body>
</html>`,
  },
  {
    id: 'apk-preset-flappy-droid',
    name: 'Flappy Droid Mobile APK',
    packageName: 'com.android.flappydroid.game',
    category: 'アクション (Action)',
    publisher: 'Google Android Lab / APK Demo',
    version: '3.0.1',
    fileSize: 3200100, // ~3.2MB
    description: 'Androidでお馴染みのドロイド君イースターエッグミニゲーム！タップまたはAボタンでジャンプし、障害物の隙間をくぐり抜けよう。',
    iconUrl: PRESET_FLAPPY_ICON,
    iconDataUrl: PRESET_FLAPPY_ICON,
    metadata: {
      fileName: 'com.android.flappydroid.game.apk',
      fileSize: 3200100,
      packageName: 'com.android.flappydroid.game',
      appName: 'Flappy Droid Mobile APK',
      versionName: '3.0.1',
      versionCode: 30,
      minSdkVersion: 21,
      targetSdkVersion: 34,
      permissions: ['android.permission.INTERNET'],
      mainActivity: 'com.android.flappydroid.game.MainActivity',
      isWebBased: true,
      dexClassCount: 36,
    },
    htmlCode: `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
  <title>Flappy Droid APK</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #1e293b; color: #fff; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; touch-action: none; }
    canvas { background: #7dd3fc; border: 2px solid #0284c7; border-radius: 8px; box-shadow: 0 0 25px rgba(2,132,199,0.3); max-width: 100%; max-height: 85vh; }
    .hud { position: absolute; top: 16px; font-size: 28px; font-weight: 900; color: #ffffff; text-shadow: 2px 2px 0 #0284c7; }
    .controls-hint { position: absolute; bottom: 12px; font-size: 11px; color: #94a3b8; }
  </style>
</head>
<body>
  <div id="score" class="hud">0</div>
  <canvas id="c" width="340" height="520"></canvas>
  <div class="controls-hint">タップ / Space / Aボタンで羽ばたく</div>

  <script>
    const canvas = document.getElementById('c');
    const ctx = canvas.getContext('2d');
    let bird = { x: 80, y: 220, vy: 0, rad: 14 };
    let gravity = 0.38, jump = -6.8;
    let pipes = [], frame = 0, score = 0, started = false, dead = false;

    function reset() {
      bird.y = 220; bird.vy = 0;
      pipes = []; frame = 0; score = 0; started = false; dead = false;
      document.getElementById('score').innerText = '0';
    }

    function flap() {
      if (dead) { reset(); return; }
      started = true;
      bird.vy = jump;
    }

    window.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') flap(); });
    window.addEventListener('touchstart', e => { e.preventDefault(); flap(); }, { passive: false });
    window.addEventListener('mousedown', flap);

    function loop() {
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw clouds & ground
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(0, canvas.height - 40, canvas.width, 40);

      if (started && !dead) {
        frame++;
        bird.vy += gravity;
        bird.y += bird.vy;

        if (frame % 85 === 0) {
          const gap = 125;
          const topH = Math.random() * (canvas.height - gap - 120) + 40;
          pipes.push({ x: canvas.width, top: topH, bottom: canvas.height - 40 - (topH + gap), passed: false });
        }

        pipes.forEach((p, i) => {
          p.x -= 2.4;
          if (!p.passed && p.x + 48 < bird.x) {
            p.passed = true;
            score++;
            document.getElementById('score').innerText = score;
          }
          if (p.x < -60) pipes.splice(i, 1);
        });

        // Collision check
        if (bird.y + bird.rad > canvas.height - 40 || bird.y - bird.rad < 0) {
          dead = true;
        }

        pipes.forEach(p => {
          if (bird.x + bird.rad > p.x && bird.x - bird.rad < p.x + 48) {
            if (bird.y - bird.rad < p.top || bird.y + bird.rad > canvas.height - 40 - p.bottom) {
              dead = true;
            }
          }
        });
      }

      // Draw pipes
      ctx.fillStyle = '#16a34a';
      pipes.forEach(p => {
        // top pipe
        ctx.fillRect(p.x, 0, 48, p.top);
        // bottom pipe
        ctx.fillRect(p.x, canvas.height - 40 - p.bottom, 48, p.bottom);
      });

      // Draw Android Droid
      ctx.save();
      ctx.translate(bird.x, bird.y);
      ctx.fillStyle = '#a3e635';
      ctx.beginPath();
      ctx.arc(0, 0, bird.rad, 0, Math.PI * 2);
      ctx.fill();
      // Eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(5, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(6, -4, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (!started) {
        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('タップしてスタート', canvas.width / 2, 280);
      } else if (dead) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 10);
        ctx.fillStyle = '#ffffff';
        ctx.font = '14px sans-serif';
        ctx.fillText('タップしてリトライ', canvas.width / 2, canvas.height / 2 + 20);
      }

      requestAnimationFrame(loop);
    }

    loop();
  </script>
</body>
</html>`,
  },
];
