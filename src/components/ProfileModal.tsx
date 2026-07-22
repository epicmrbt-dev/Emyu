import React, { useState } from 'react';
import { UserProfile, Friend, WebApp } from '../types';
import { sound } from '../utils/sound';
import { X, User, Users, Trophy, QrCode, Check, Edit2, Sparkles, Upload } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  friends: Friend[];
  apps: WebApp[];
}

const PRESET_AVATARS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'
].map((color, idx) => `data:image/svg+xml;utf8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <rect width="200" height="200" fill="${color}" rx="100"/>
    <circle cx="100" cy="75" r="40" fill="#ffffff"/>
    <path d="M 30 170 C 30 120, 170 120, 170 170 Z" fill="#ffffff"/>
  </svg>
`)}`);

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onUpdateProfile,
  friends,
  apps,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'friends' | 'records'>('profile');
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [nameInput, setNameInput] = useState<string>(profile.name);
  const [statusInput, setStatusInput] = useState<string>(profile.statusMessage);

  if (!isOpen) return null;

  const totalPlayMinutes = apps.reduce((acc, app) => acc + (app.playTimeMinutes || 0), 0);

  const handleSaveProfile = () => {
    sound.playSelect();
    onUpdateProfile({
      ...profile,
      name: nameInput.trim() || profile.name,
      statusMessage: statusInput.trim() || profile.statusMessage,
    });
    setIsEditingName(false);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onUpdateProfile({ ...profile, avatarUrl: event.target.result as string });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-3xl max-h-[90vh] bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-neutral-800">
        {/* Header Banner */}
        <div className="relative p-6 bg-gradient-to-r from-sky-500 to-blue-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="relative group">
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="w-20 h-20 rounded-full object-cover border-4 border-white/80 shadow-lg"
              />
              <label className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                <Upload className="w-6 h-6 text-white" />
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black">{profile.name}</h2>
                <button
                  onClick={() => setIsEditingName(!isEditingName)}
                  className="p-1 text-white/80 hover:text-white"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-sky-100 font-mono mt-0.5">フレンドコード: {profile.friendCode}</p>
              <p className="text-xs text-white/90 italic mt-1 font-medium">"{profile.statusMessage}"</p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playBack();
              onClose();
            }}
            className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-gray-200 dark:border-neutral-800 bg-gray-50/50 dark:bg-neutral-900/50 px-6">
          <button
            onClick={() => {
              sound.playClick();
              setActiveTab('profile');
            }}
            className={`flex items-center gap-2 px-6 py-3.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'profile'
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <User className="w-4 h-4" />
            <span>プロフィール設定</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setActiveTab('friends');
            }}
            className={`flex items-center gap-2 px-6 py-3.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'friends'
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>フレンドリスト ({friends.length})</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setActiveTab('records');
            }}
            className={`flex items-center gap-2 px-6 py-3.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'records'
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>プレイ記録・実績</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'profile' && (
            <div className="space-y-6">
              {/* Edit Name / Status Form */}
              {isEditingName && (
                <div className="p-4 rounded-2xl bg-gray-100 dark:bg-neutral-800 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">ユーザー名</label>
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">一言メッセージ</label>
                    <input
                      type="text"
                      value={statusInput}
                      onChange={(e) => setStatusInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white text-xs outline-none"
                    />
                  </div>
                  <button
                    onClick={handleSaveProfile}
                    className="px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-bold shadow-md"
                  >
                    保存する
                  </button>
                </div>
              )}

              {/* Preset Icon Choice */}
              <div>
                <h3 className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-3">プリセットアイコン選択</h3>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
                  {PRESET_AVATARS.map((avatar, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        sound.playSelect();
                        onUpdateProfile({ ...profile, avatarUrl: avatar });
                      }}
                      className="w-12 h-12 rounded-full overflow-hidden hover:scale-110 active:scale-95 transition-transform ring-2 ring-transparent hover:ring-sky-500"
                    >
                      <img src={avatar} alt="Preset Avatar" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'friends' && (
            <div className="space-y-3">
              {friends.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 dark:bg-neutral-800/60 border border-gray-200 dark:border-neutral-800"
                >
                  <div className="flex items-center gap-3">
                    <img src={friend.avatarUrl} alt={friend.name} className="w-11 h-11 rounded-full object-cover border border-gray-300 dark:border-neutral-700" />
                    <div>
                      <div className="font-bold text-sm text-gray-900 dark:text-white">{friend.name}</div>
                      <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                        {friend.status === 'online' ? `オンライン: ${friend.currentApp}` : `オフライン (${friend.lastOnline})`}
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-gray-400">{friend.friendCode}</div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'records' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/30">
                  <div className="text-xs font-bold text-sky-600 dark:text-sky-400">総プレイ時間</div>
                  <div className="text-2xl font-black text-gray-900 dark:text-white mt-1">{totalPlayMinutes} 分</div>
                </div>

                <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30">
                  <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">登録済みソフト数</div>
                  <div className="text-2xl font-black text-gray-900 dark:text-white mt-1">{apps.length} 本</div>
                </div>
              </div>

              <h4 className="font-bold text-xs text-gray-700 dark:text-gray-300 pt-2">最近遊んだソフト</h4>
              <div className="space-y-2">
                {apps.map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-100 dark:bg-neutral-800 text-xs">
                    <div className="flex items-center gap-3">
                      <img src={app.iconUrl} alt={app.title} className="w-8 h-8 rounded-lg object-cover" />
                      <span className="font-bold text-gray-900 dark:text-white">{app.title}</span>
                    </div>
                    <span className="text-gray-500 font-mono">{app.playTimeMinutes}分 プレイ</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
