/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  WebApp,
  AlbumItem,
  UserProfile,
  Friend,
  AppSettings,
  NewsArticle,
} from './types';
import {
  getStoredApps,
  saveStoredApps,
  getStoredAlbum,
  saveStoredAlbum,
  getStoredProfile,
  saveStoredProfile,
  getStoredFriends,
  saveStoredFriends,
  getStoredSettings,
  saveStoredSettings,
  DEFAULT_NEWS,
  DEFAULT_APPS,
  DEFAULT_ALBUM,
} from './utils/storage';
import { sound } from './utils/sound';
import { normalizeUrl } from './utils/url';

import { Header } from './components/Header';
import { Carousel } from './components/Carousel';
import { BottomBar } from './components/BottomBar';
import { UrlPlayer } from './components/UrlPlayer';
import { ApkPlayer } from './components/ApkPlayer';
import { SettingsModal } from './components/SettingsModal';
import { AlbumModal } from './components/AlbumModal';
import { ProfileModal } from './components/ProfileModal';
import { StoreModal } from './components/StoreModal';
import { NewsModal } from './components/NewsModal';
import { ControllersModal } from './components/ControllersModal';
import { SleepScreen } from './components/SleepScreen';
import { AllSoftwareModal } from './components/AllSoftwareModal';
import { JoyConFrame } from './components/JoyConFrame';
import { QuickSettingsOverlay } from './components/QuickSettingsOverlay';
import { ApkInstallModal } from './components/ApkInstallModal';
import { Smartphone } from 'lucide-react';

export default function App() {
  // Application state loaded from localStorage
  const [apps, setApps] = useState<WebApp[]>(() => getStoredApps());
  const [album, setAlbum] = useState<AlbumItem[]>(() => getStoredAlbum());
  const [profile, setProfile] = useState<UserProfile>(() => getStoredProfile());
  const [friends, setFriends] = useState<Friend[]>(() => getStoredFriends());
  const [settings, setSettings] = useState<AppSettings>(() => getStoredSettings());
  const [news] = useState<NewsArticle[]>(DEFAULT_NEWS);

  // Carousel selection index
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  // Active playing app iframe modal
  const [activePlayingApp, setActivePlayingApp] = useState<WebApp | null>(null);

  // Active UI modals
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isAlbumOpen, setIsAlbumOpen] = useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isStoreOpen, setIsStoreOpen] = useState<boolean>(false);
  const [isNewsOpen, setIsNewsOpen] = useState<boolean>(false);
  const [isControllersOpen, setIsControllersOpen] = useState<boolean>(false);
  const [isSleepOpen, setIsSleepOpen] = useState<boolean>(true);
  const [isAllSoftwareOpen, setIsAllSoftwareOpen] = useState<boolean>(false);
  const [isQuickSettingsOpen, setIsQuickSettingsOpen] = useState<boolean>(false);
  const [isApkInstallOpen, setIsApkInstallOpen] = useState<boolean>(false);
  const [pendingApkFile, setPendingApkFile] = useState<File | null>(null);
  const [isDraggingApkOverScreen, setIsDraggingApkOverScreen] = useState<boolean>(false);

  // Sync settings with Sound synthesizer
  useEffect(() => {
    sound.setEnabled(settings.soundEnabled);
    sound.setVolume(settings.soundVolume);
  }, [settings]);

  // Apply Theme Classes to document
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'neon-theme', 'oled-theme');

    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else if (settings.theme === 'neon') {
      root.classList.add('dark', 'neon-theme');
    } else if (settings.theme === 'oled') {
      root.classList.add('dark', 'oled-theme');
    }
  }, [settings.theme]);

  // Global Keyboard Shortcuts (Switch button bindings)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if typing in inputs
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (isSleepOpen) return;

      if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        sound.playOption();
        setIsQuickSettingsOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSleepOpen]);

  // Global drag-and-drop listener for APK files anywhere on screen
  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer?.types?.includes('Files')) {
        setIsDraggingApkOverScreen(true);
      }
    };

    const handleDragLeave = (e: DragEvent) => {
      if (e.relatedTarget === null || (e.clientX === 0 && e.clientY === 0)) {
        setIsDraggingApkOverScreen(false);
      }
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      setIsDraggingApkOverScreen(false);
      const file = e.dataTransfer?.files?.[0];
      if (
        file &&
        (file.name.toLowerCase().endsWith('.apk') ||
          file.name.toLowerCase().endsWith('.xapk') ||
          file.type.includes('package-archive'))
      ) {
        sound.playCartridge();
        setPendingApkFile(file);
        setIsApkInstallOpen(true);
      }
    };

    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('drop', handleDrop);
    return () => {
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('drop', handleDrop);
    };
  }, []);

  // Save changes to localStorage
  const handleUpdateApps = (newApps: WebApp[]) => {
    setApps(newApps);
    saveStoredApps(newApps);
  };

  const handleAddApp = (newApp: WebApp) => {
    const updated = [newApp, ...apps];
    handleUpdateApps(updated);
    setSelectedIndex(0);
  };

  const handleUpdateApp = (updatedApp: WebApp) => {
    const updated = apps.map((a) => (a.id === updatedApp.id ? updatedApp : a));
    handleUpdateApps(updated);
  };

  const handleDeleteApp = (appId: string) => {
    const updated = apps.filter((a) => a.id !== appId);
    handleUpdateApps(updated);
    if (selectedIndex >= updated.length) {
      setSelectedIndex(Math.max(0, updated.length - 1));
    }
  };

  const handleToggleFavoriteApp = (appId: string) => {
    sound.playSelect();
    const updated = apps.map((a) => (a.id === appId ? { ...a, favorite: !a.favorite } : a));
    handleUpdateApps(updated);
  };

  // Launch app in Cloud Virtual Android VM / In-App Player (Never open in new tab for APK)
  const handleLaunchApp = (app: WebApp) => {
    sound.playSelect();
    // Update play history
    const updated = apps.map((a) =>
      a.id === app.id
        ? {
            ...a,
            playTimeMinutes: (a.playTimeMinutes || 0) + 1,
            lastPlayedAt: new Date().toISOString(),
          }
        : a
    );
    handleUpdateApps(updated);

    // Launch inside in-app player (Cloud Virtual Machine for APK, Switch Player for others)
    setActivePlayingApp(app);
  };

  // Close app viewer and save play time
  const handleClosePlayer = (playedMinutes: number) => {
    if (activePlayingApp) {
      const updated = apps.map((a) =>
        a.id === activePlayingApp.id
          ? {
              ...a,
              playTimeMinutes: (a.playTimeMinutes || 0) + playedMinutes,
              lastPlayedAt: new Date().toISOString(),
            }
          : a
      );
      handleUpdateApps(updated);
    }
    setActivePlayingApp(null);
  };

  // Album actions
  const handleAddScreenshot = (item: AlbumItem) => {
    const updated = [item, ...album];
    setAlbum(updated);
    saveStoredAlbum(updated);
  };

  const handleDeletePhoto = (id: string) => {
    const updated = album.filter((a) => a.id !== id);
    setAlbum(updated);
    saveStoredAlbum(updated);
  };

  const handleToggleFavoritePhoto = (id: string) => {
    const updated = album.map((a) => (a.id === id ? { ...a, favorite: !a.favorite } : a));
    setAlbum(updated);
    saveStoredAlbum(updated);
  };

  // Profile update
  const handleUpdateProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    saveStoredProfile(newProfile);
  };

  // Settings update
  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    saveStoredSettings(newSettings);
  };

  // Reset data
  const handleResetData = () => {
    localStorage.clear();
    setApps(DEFAULT_APPS);
    setAlbum(DEFAULT_ALBUM);
    setSelectedIndex(0);
  };

  const currentSelectedApp = apps[selectedIndex];

  // Helper to close all open modals (Joy-Con HOME button action)
  const handlePressHome = () => {
    setIsSettingsOpen(false);
    setIsAlbumOpen(false);
    setIsProfileOpen(false);
    setIsStoreOpen(false);
    setIsNewsOpen(false);
    setIsControllersOpen(false);
    setIsSleepOpen(false);
    setIsAllSoftwareOpen(false);
    setIsQuickSettingsOpen(false);
    setActivePlayingApp(null);
  };

  const handleToggleConsoleFrame = () => {
    handleUpdateSettings({
      ...settings,
      showConsoleFrame: !settings.showConsoleFrame,
    });
  };

  return (
    <JoyConFrame
      enabled={!!settings.showConsoleFrame}
      colorScheme={settings.joyConColor || 'neon'}
      onNavigateLeft={() => {
        if (selectedIndex > 0) setSelectedIndex(selectedIndex - 1);
      }}
      onNavigateRight={() => {
        if (selectedIndex < apps.length - 1) setSelectedIndex(selectedIndex + 1);
      }}
      onPressA={() => {
        if (currentSelectedApp) {
          handleLaunchApp(currentSelectedApp);
        }
      }}
      onPressB={handlePressHome}
      onPressX={() => {
        if (currentSelectedApp) {
          handleToggleFavoriteApp(currentSelectedApp.id);
        }
      }}
      onPressY={() => setIsStoreOpen(true)}
      onPressHome={handlePressHome}
      onPressCapture={() => {
        sound.playShutter();
        setIsAlbumOpen(true);
      }}
      onPressPlus={() => setIsSettingsOpen(true)}
      onPressMinus={() => setIsControllersOpen(true)}
      onPressZL={() => {
        if (selectedIndex > 0) setSelectedIndex(selectedIndex - 1);
      }}
      onPressZR={() => {
        if (selectedIndex < apps.length - 1) setSelectedIndex(selectedIndex + 1);
      }}
      onPressL={() => {
        if (selectedIndex > 0) setSelectedIndex(selectedIndex - 1);
      }}
      onPressR={() => {
        if (selectedIndex < apps.length - 1) setSelectedIndex(selectedIndex + 1);
      }}
    >
      <div className="min-h-screen w-full bg-[#ebf0f2] dark:bg-[#222222] text-gray-900 dark:text-neutral-100 flex flex-col justify-between font-sans transition-colors duration-200 overflow-hidden relative">
        {/* Custom Uploaded Wallpaper Background Layer */}
        {settings.customWallpaperUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none transition-all duration-300 z-0"
            style={{
              backgroundImage: `url(${settings.customWallpaperUrl})`,
              opacity: settings.wallpaperOpacity ?? 0.85,
              filter: settings.wallpaperBlur ? `blur(${settings.wallpaperBlur}px)` : 'none',
            }}
          />
        )}

        {/* Subtle contrast overlay when custom wallpaper is enabled */}
        {settings.customWallpaperUrl && (
          <div className="absolute inset-0 bg-black/10 dark:bg-black/20 pointer-events-none z-0" />
        )}

        {/* Top Navigation Header Bar */}
        <Header
          profile={profile}
          settings={settings}
          onOpenProfile={() => setIsProfileOpen(true)}
          onOpenSleep={() => setIsSleepOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenControllers={() => setIsControllersOpen(true)}
          onToggleConsoleFrame={handleToggleConsoleFrame}
          onOpenQuickSettings={() => setIsQuickSettingsOpen(true)}
          onOpenApkModal={() => setIsApkInstallOpen(true)}
          selectedAppTitle={currentSelectedApp?.title}
        />

        {/* Main Central Game Carousel */}
        <Carousel
          apps={apps}
          selectedIndex={selectedIndex}
          onSelectIndex={(idx) => setSelectedIndex(idx)}
          onLaunchApp={handleLaunchApp}
          onOpenAddModal={() => setIsSettingsOpen(true)}
          onOpenApkModal={() => setIsApkInstallOpen(true)}
          onOpenAllSoftware={() => setIsAllSoftwareOpen(true)}
          onToggleFavorite={handleToggleFavoriteApp}
        />

        {/* Bottom Circular Function Buttons Bar */}
        <BottomBar
          onOpenNews={() => setIsNewsOpen(true)}
          onOpenStore={() => setIsStoreOpen(true)}
          onOpenAlbum={() => setIsAlbumOpen(true)}
          onOpenControllers={() => setIsControllersOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenSleep={() => setIsSleepOpen(true)}
          albumCount={album.length}
        />

        {/* URL or APK Full Screen App Player */}
        {activePlayingApp && (
          activePlayingApp.type === 'apk' ? (
            <ApkPlayer
              app={activePlayingApp}
              onClose={handleClosePlayer}
              onAddScreenshot={handleAddScreenshot}
            />
          ) : (
            <UrlPlayer
              app={activePlayingApp}
              onClose={handleClosePlayer}
              onAddScreenshot={handleAddScreenshot}
            />
          )
        )}

        {/* Quick Settings Switch Side Overlay (Triggered by Q key or Header button) */}
        <QuickSettingsOverlay
          isOpen={isQuickSettingsOpen}
          onClose={() => setIsQuickSettingsOpen(false)}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onSleep={() => {
            setIsQuickSettingsOpen(false);
            setIsSleepOpen(true);
          }}
        />

        {/* Dedicated APK Install & Registration Modal */}
        <ApkInstallModal
          isOpen={isApkInstallOpen}
          onClose={() => {
            setIsApkInstallOpen(false);
            setPendingApkFile(null);
          }}
          onAddApp={handleAddApp}
          initialFile={pendingApkFile}
        />

        {/* Drag and Drop APK / XAPK Fullscreen Overlay */}
        {isDraggingApkOverScreen && (
          <div className="fixed inset-0 z-50 bg-lime-950/85 backdrop-blur-md border-8 border-dashed border-lime-400 flex flex-col items-center justify-center p-8 pointer-events-none animate-pulse select-none">
            <div className="w-24 h-24 rounded-3xl bg-lime-500 text-black flex items-center justify-center shadow-2xl mb-4 scale-110">
              <Smartphone className="w-12 h-12" />
            </div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-3 py-1 rounded-full bg-lime-400 text-black text-xs font-black">
                .APK
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-400 text-black text-xs font-black">
                .XAPK
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wide mt-2">
              APK / XAPK ファイルをドロップして登録！
            </h2>
            <p className="text-lime-300 text-sm mt-2 font-bold max-w-md text-center">
              Android APKおよびXAPK(Split APK・OBBパッケージ)を解析して、Nintendo Switch の登録済みソフトに追加します
            </p>
          </div>
        )}

        {/* Modals */}
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          apps={apps}
          onAddApp={handleAddApp}
          onUpdateApp={handleUpdateApp}
          onDeleteApp={handleDeleteApp}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onResetData={handleResetData}
        />

        <AlbumModal
          isOpen={isAlbumOpen}
          onClose={() => setIsAlbumOpen(false)}
          album={album}
          onDeletePhoto={handleDeletePhoto}
          onToggleFavoritePhoto={handleToggleFavoritePhoto}
          onAddPhoto={handleAddScreenshot}
        />

        <ProfileModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          profile={profile}
          onUpdateProfile={handleUpdateProfile}
          friends={friends}
          apps={apps}
        />

        <StoreModal
          isOpen={isStoreOpen}
          onClose={() => setIsStoreOpen(false)}
          installedApps={apps}
          onAddApp={handleAddApp}
        />

        <NewsModal
          isOpen={isNewsOpen}
          onClose={() => setIsNewsOpen(false)}
          articles={news}
        />

        <ControllersModal
          isOpen={isControllersOpen}
          onClose={() => setIsControllersOpen(false)}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
        />

        <SleepScreen
          isOpen={isSleepOpen}
          onWake={() => setIsSleepOpen(false)}
        />

        <AllSoftwareModal
          isOpen={isAllSoftwareOpen}
          onClose={() => setIsAllSoftwareOpen(false)}
          apps={apps}
          onLaunchApp={handleLaunchApp}
          onOpenAddModal={() => {
            setIsAllSoftwareOpen(false);
            setIsSettingsOpen(true);
          }}
          onOpenApkModal={() => {
            setIsAllSoftwareOpen(false);
            setIsApkInstallOpen(true);
          }}
        />
      </div>
    </JoyConFrame>
  );
}

