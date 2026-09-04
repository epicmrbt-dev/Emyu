import React, { useState, useEffect } from 'react';
import { WebApp } from '../types';
import { sound } from '../utils/sound';
import {
  parseApkFile,
  generateApkFallbackIcon,
  APK_PRESETS,
  ApkPreset,
} from '../utils/apkParser';
import { saveApkBlob } from '../utils/apkStorage';
import {
  X,
  Smartphone,
  UploadCloud,
  FileArchive,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Shield,
  Layers,
  ArrowRight,
  PlusCircle,
  RefreshCw,
} from 'lucide-react';

interface ApkInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddApp: (app: WebApp) => void;
  initialFile?: File | null;
}

export const ApkInstallModal: React.FC<ApkInstallModalProps> = ({
  isOpen,
  onClose,
  onAddApp,
  initialFile,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'preset'>('upload');
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [parseStatus, setParseStatus] = useState<string>('');
  const [parseError, setParseError] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState<string>('');
  const [packageName, setPackageName] = useState<string>('');
  const [version, setVersion] = useState<string>('1.0.0');
  const [targetSdk, setTargetSdk] = useState<number>(34);
  const [category, setCategory] = useState<string>('Game');
  const [iconUrl, setIconUrl] = useState<string>('');
  const [permissions, setPermissions] = useState<string[]>([]);
  const [isWebBased, setIsWebBased] = useState<boolean>(false);
  const [extractedHtml, setExtractedHtml] = useState<string>('');
  const [dexClassCount, setDexClassCount] = useState<number>(64);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);

  // Reset or load initial file when modal opens
  useEffect(() => {
    if (isOpen) {
      if (initialFile) {
        processApkFile(initialFile);
        setActiveTab('upload');
      } else if (!title) {
        // default select first preset for fast testing if nothing entered
        handleSelectPreset(APK_PRESETS[0]);
        setActiveTab('upload');
      }
    } else {
      setParseError(null);
    }
  }, [isOpen, initialFile]);

  if (!isOpen) return null;

  const processApkFile = async (file: File) => {
    sound.playSelect();
    setApkFile(file);
    setIsParsing(true);
    setParseError(null);
    setParseStatus('APKバイナリをロード中 (JSZip)...');
    setSelectedPresetId(null);

    try {
      const result = await parseApkFile(file, (status) => {
        setParseStatus(status);
      });

      setTitle(result.metadata.appName || file.name.replace(/\.apk$/i, ''));
      setPackageName(result.metadata.packageName || 'com.android.app');
      setVersion(result.metadata.versionName || '1.0.0');
      setTargetSdk(result.metadata.targetSdkVersion || 34);
      setPermissions(result.metadata.permissions || ['android.permission.INTERNET']);
      setIsWebBased(result.metadata.isWebBased);
      setDexClassCount(result.metadata.dexClassCount || 48);

      if (result.metadata.entryHtml) {
        setExtractedHtml(result.metadata.entryHtml);
      } else {
        setExtractedHtml('');
      }

      if (result.iconDataUrl) {
        setIconUrl(result.iconDataUrl);
      } else {
        setIconUrl(generateApkFallbackIcon(result.metadata.appName, result.metadata.packageName));
      }

      sound.playOption();
    } catch (err: any) {
      console.error('Failed to parse APK file:', err);
      setParseError(err.message || 'APKファイルの解析に失敗しました。有効なAndroidパッケージか確認してください。');
      sound.playBack();
    } finally {
      setIsParsing(false);
    }
  };

  const handleSelectPreset = (preset: ApkPreset) => {
    sound.playSelect();
    setApkFile(null);
    setSelectedPresetId(preset.id);
    setTitle(preset.metadata.appName);
    setPackageName(preset.metadata.packageName);
    setVersion(preset.metadata.versionName || preset.version);
    setTargetSdk(preset.metadata.targetSdkVersion);
    setPermissions(preset.metadata.permissions || ['android.permission.INTERNET']);
    setIsWebBased(preset.metadata.isWebBased);
    setDexClassCount(preset.metadata.dexClassCount || 50);
    setCategory(preset.category);
    setIconUrl(preset.iconUrl);
    setExtractedHtml(preset.metadata.entryHtml || preset.htmlCode);
    setParseError(null);
  };

  const handleCustomIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setIconUrl(ev.target.result as string);
          sound.playOption();
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRegenerateIcon = () => {
    sound.playClick();
    const newIcon = generateApkFallbackIcon(title || 'Android App', packageName);
    setIconUrl(newIcon);
  };

  const handleRegisterApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    sound.playCartridge();

    const appId = `apk-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const finalIcon = iconUrl.trim() || generateApkFallbackIcon(title, packageName);

    // Save physical APK binary to IndexedDB if uploaded
    if (apkFile) {
      try {
        await saveApkBlob(appId, apkFile, apkFile.name);
      } catch (saveErr) {
        console.warn('Failed to save APK blob to IndexedDB:', saveErr);
      }
    }

    const newApp: WebApp = {
      id: appId,
      title: title.trim(),
      type: 'apk',
      url: `apk://${packageName || 'com.android.app'}`,
      iconUrl: finalIcon,
      category: category || 'Game',
      publisher: packageName || 'Android App',
      addedAt: new Date().toISOString(),
      playTimeMinutes: 0,
      favorite: false,
      htmlCode: extractedHtml || undefined,
      apkInfo: {
        fileName: apkFile ? apkFile.name : `${packageName}.apk`,
        fileSize: apkFile ? apkFile.size : 5000000,
        packageName: packageName || 'com.android.app',
        appName: title.trim(),
        versionName: version,
        versionCode: 1,
        minSdkVersion: 21,
        targetSdkVersion: targetSdk,
        permissions: permissions.length > 0 ? permissions : ['android.permission.INTERNET'],
        isWebBased,
        entryHtml: extractedHtml || undefined,
        dexClassCount,
      },
      apkStorageId: appId,
    };

    onAddApp(newApp);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none animate-fade-in">
      <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-700 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header with Switch Cyan / Lime accent */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-neutral-800 bg-gradient-to-r from-lime-600/10 via-emerald-600/10 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-lime-500 text-black flex items-center justify-center shadow-md">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-gray-900 dark:text-white">
                  Android APK / XAPK を登録
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-lime-500 text-black">
                  登録済みソフトに追加
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                APK / XAPKファイルを解析し、Switchホーム画面の登録済みソフトに登録します
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playBack();
              onClose();
            }}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-800 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-gray-200 dark:border-neutral-800 bg-gray-50/50 dark:bg-neutral-900/50 px-6 pt-3 gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab('upload');
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all border-b-2 ${
              activeTab === 'upload'
                ? 'border-lime-500 text-lime-600 dark:text-lime-400 bg-white dark:bg-neutral-800 shadow-sm'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>手元のAPK / XAPKを読み込む</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab('preset');
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all border-b-2 ${
              activeTab === 'preset'
                ? 'border-lime-500 text-lime-600 dark:text-lime-400 bg-white dark:bg-neutral-800 shadow-sm'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>プリセットAPKから選ぶ (すぐ遊べる)</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Tab 1: Upload APK / XAPK File */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              {/* Drop Zone */}
              <div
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
                    processApkFile(file);
                  } else {
                    alert('拡張子が .apk または .xapk のAndroidファイルを選択してください。');
                  }
                }}
                className="relative group border-2 border-dashed border-lime-500/40 hover:border-lime-500 dark:border-lime-500/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center bg-lime-500/5 hover:bg-lime-500/10 transition-colors cursor-pointer"
              >
                <input
                  type="file"
                  accept=".apk,.xapk,application/vnd.android.package-archive,application/octet-stream"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) processApkFile(file);
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <div className="w-14 h-14 rounded-2xl bg-lime-500/20 text-lime-600 dark:text-lime-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <FileArchive className="w-7 h-7" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black px-2 py-0.5 rounded bg-lime-500/20 text-lime-700 dark:text-lime-300">
                    .APK
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                    .XAPK
                  </span>
                </div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                  {apkFile ? apkFile.name : 'APK または XAPK ファイルをドラッグ＆ドロップ / クリックして選択'}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-sm">
                  AndroidManifest.xml / manifest.json のデコード、アプリアイコンの抽出、Base APKの解析を自動で行います
                </p>
                {apkFile && (
                  <span className="mt-2 text-[11px] font-mono text-lime-600 dark:text-lime-400 bg-lime-500/15 px-2.5 py-0.5 rounded-full">
                    {(apkFile.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                )}
              </div>

              {/* Parsing Progress */}
              {isParsing && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-lime-500/10 border border-lime-500/30 text-lime-700 dark:text-lime-300">
                  <div className="w-5 h-5 border-2 border-lime-500 border-t-transparent rounded-full animate-spin shrink-0" />
                  <span className="text-xs font-mono animate-pulse">{parseStatus}</span>
                </div>
              )}

              {/* Error Message */}
              {parseError && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{parseError}</span>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Preset APKs */}
          {activeTab === 'preset' && (
            <div className="space-y-3">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                実機のAPKが手元になくても、以下のAndroid APKパッケージをワンクリックで登録済みソフトに追加してSwitch上でプレイできます：
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {APK_PRESETS.map((preset) => {
                  const isSelected = selectedPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-3 relative ${
                        isSelected
                          ? 'border-lime-500 bg-lime-500/15 ring-2 ring-lime-400/40 shadow-md'
                          : 'border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-800/60 hover:bg-gray-100 dark:hover:bg-neutral-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={preset.iconUrl}
                          alt={preset.metadata.appName}
                          className="w-12 h-12 rounded-xl object-cover border border-neutral-700 shadow"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-black text-lime-600 dark:text-lime-400 uppercase">
                            APK API {preset.metadata.targetSdkVersion}
                          </div>
                          <div className="text-xs font-bold text-gray-900 dark:text-white truncate">
                            {preset.metadata.appName}
                          </div>
                          <div className="text-[10px] text-gray-400 font-mono truncate">
                            {preset.metadata.packageName}
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2">
                        {preset.description}
                      </p>
                      {isSelected && (
                        <div className="flex items-center gap-1 text-[11px] font-bold text-lime-600 dark:text-lime-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>選択中</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Registration Details Form (Appears once metadata is ready) */}
          {title && !isParsing && (
            <form onSubmit={handleRegisterApp} className="space-y-4 pt-2 border-t border-gray-200 dark:border-neutral-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-lime-500" />
                  <span>登録ソフト情報プレビュー</span>
                </span>
                <span className="text-[11px] font-mono text-gray-400">
                  {packageName}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-start">
                {/* App Icon Preview & Controls */}
                <div className="sm:col-span-1 flex flex-col items-center text-center">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-lime-500 shadow-lg relative group bg-neutral-900 mb-2">
                    <img
                      src={iconUrl || generateApkFallbackIcon(title, packageName)}
                      alt="Icon"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <label className="text-[10px] text-white font-bold cursor-pointer text-center px-1">
                        変更
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCustomIconUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRegenerateIcon}
                    className="text-[10px] font-bold text-gray-500 hover:text-lime-500 flex items-center gap-1 transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>アイコン再生成</span>
                  </button>
                </div>

                {/* Form Inputs */}
                <div className="sm:col-span-3 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      ソフト名 (Switchホーム画面に表示)
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="例: 2048 Android Edition"
                      className="w-full px-3.5 py-2 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-lime-500 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1">
                        パッケージ名
                      </label>
                      <input
                        type="text"
                        value={packageName}
                        onChange={(e) => setPackageName(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-gray-300 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900/60 text-gray-800 dark:text-gray-200 text-xs font-mono focus:ring-2 focus:ring-lime-500 outline-none truncate"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1">
                        バージョン / SDK
                      </label>
                      <div className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-900/60 text-gray-800 dark:text-gray-200 text-xs font-mono truncate">
                        v{version} (API {targetSdk})
                      </div>
                    </div>
                  </div>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700">
                      {isWebBased ? 'Hybrid / HTML5 APK' : 'Native Android APK'}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700">
                      {dexClassCount} DEX Classes
                    </span>
                    {permissions.slice(0, 3).map((perm) => (
                      <span
                        key={perm}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-lime-500/10 text-lime-700 dark:text-lime-300 border border-lime-500/20"
                      >
                        {perm.replace('android.permission.', '')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-3 border-t border-gray-200 dark:border-neutral-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    sound.playBack();
                    onClose();
                  }}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-neutral-700 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-lime-500 hover:bg-lime-400 text-black font-black text-xs shadow-lg hover:scale-105 active:scale-95 transition-all"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>登録済みソフトに追加する</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
