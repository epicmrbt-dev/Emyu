import React, { useState } from 'react';
import { AlbumItem } from '../types';
import { sound } from '../utils/sound';
import { X, Star, Trash2, Download, Upload, ZoomIn, Calendar, Image as ImageIcon, Sparkles } from 'lucide-react';

interface AlbumModalProps {
  isOpen: boolean;
  onClose: () => void;
  album: AlbumItem[];
  onDeletePhoto: (id: string) => void;
  onToggleFavoritePhoto: (id: string) => void;
  onAddPhoto: (item: AlbumItem) => void;
}

export const AlbumModal: React.FC<AlbumModalProps> = ({
  isOpen,
  onClose,
  album,
  onDeletePhoto,
  onToggleFavoritePhoto,
  onAddPhoto,
}) => {
  const [selectedItem, setSelectedItem] = useState<AlbumItem | null>(null);
  const [filterFavorite, setFilterFavorite] = useState<boolean>(false);

  if (!isOpen) return null;

  const filteredAlbum = filterFavorite ? album.filter((a) => a.favorite) : album;

  // Manual screenshot upload
  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const newItem: AlbumItem = {
            id: `album-custom-${Date.now()}`,
            appId: 'custom-upload',
            appTitle: file.name.replace(/\.[^/.]+$/, ''),
            type: 'image',
            dataUrl: event.target.result as string,
            timestamp: new Date().toISOString(),
            caption: 'アップロードされたスクリーンショット',
            favorite: false,
          };
          sound.playSelect();
          onAddPhoto(newItem);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-5xl max-h-[90vh] bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-neutral-800">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-gray-200 dark:border-neutral-800 bg-gray-50/50 dark:bg-neutral-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500 text-white flex items-center justify-center font-bold text-lg shadow-md">
              📸
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">アルバム (Album)</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">URL起動中に撮影したショット ({album.length}件)</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                sound.playClick();
                setFilterFavorite(!filterFavorite);
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                filterFavorite
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>お気に入り</span>
            </button>

            <label className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-md">
              <Upload className="w-3.5 h-3.5" />
              <span>手動アップロード</span>
              <input type="file" accept="image/*" onChange={handleUploadPhoto} className="hidden" />
            </label>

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
        </div>

        {/* Photos Grid */}
        <div className="flex-1 p-6 overflow-y-auto">
          {filteredAlbum.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filteredAlbum.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    sound.playSelect();
                    setSelectedItem(item);
                  }}
                  className="group relative aspect-video rounded-2xl overflow-hidden bg-gray-100 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 cursor-pointer hover:ring-4 hover:ring-sky-500 transition-all hover:scale-105 shadow-md"
                >
                  <img src={item.dataUrl} alt={item.appTitle} className="w-full h-full object-cover" />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-white">
                      <span className="text-[10px] font-bold bg-sky-500/80 px-2 py-0.5 rounded-full backdrop-blur-sm">
                        {item.appTitle}
                      </span>
                      {item.favorite && <Star className="w-4 h-4 text-amber-400 fill-amber-400" />}
                    </div>

                    <div className="flex items-center justify-between text-white text-[11px]">
                      <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                      <ZoomIn className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
              <ImageIcon className="w-16 h-16 mb-4 stroke-1" />
              <p className="text-base font-bold text-gray-700 dark:text-gray-300">アルバムに写真がありません</p>
              <p className="text-xs text-gray-500 mt-1">Webアプリの起動画面で右上の「キャプチャ」ボタンを押すと保存されます。</p>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Preview Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-60 bg-black/95 flex flex-col items-center justify-center p-4">
          <div className="relative w-full max-w-4xl max-h-[85vh] flex flex-col items-center">
            {/* Top Toolbar */}
            <div className="w-full flex items-center justify-between p-4 text-white">
              <div>
                <h3 className="font-extrabold text-lg">{selectedItem.appTitle}</h3>
                <p className="text-xs text-gray-400">{new Date(selectedItem.timestamp).toLocaleString()}</p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    sound.playSelect();
                    onToggleFavoritePhoto(selectedItem.id);
                    setSelectedItem({ ...selectedItem, favorite: !selectedItem.favorite });
                  }}
                  className={`p-2.5 rounded-full transition-colors ${
                    selectedItem.favorite ? 'bg-amber-500 text-white' : 'bg-neutral-800 text-gray-300 hover:text-white'
                  }`}
                  title="お気に入り"
                >
                  <Star className="w-5 h-5 fill-current" />
                </button>

                <a
                  href={selectedItem.dataUrl}
                  download={`screenshot-${selectedItem.appTitle}-${Date.now()}.png`}
                  className="p-2.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white transition-colors"
                  title="ダウンロード"
                >
                  <Download className="w-5 h-5" />
                </a>

                <button
                  onClick={() => {
                    if (confirm('この写真をアルバムから削除しますか？')) {
                      sound.playBack();
                      onDeletePhoto(selectedItem.id);
                      setSelectedItem(null);
                    }
                  }}
                  className="p-2.5 rounded-full bg-rose-950/60 text-rose-400 hover:bg-rose-600 hover:text-white transition-colors"
                  title="削除"
                >
                  <Trash2 className="w-5 h-5" />
                </button>

                <button
                  onClick={() => setSelectedItem(null)}
                  className="p-2.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white transition-colors ml-4"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Image display */}
            <div className="w-full max-h-[70vh] flex items-center justify-center p-2">
              <img src={selectedItem.dataUrl} alt={selectedItem.appTitle} className="max-w-full max-h-[65vh] object-contain rounded-2xl shadow-2xl border border-neutral-800" />
            </div>

            {selectedItem.caption && (
              <p className="mt-3 text-xs text-gray-300 font-medium bg-neutral-900/80 px-4 py-2 rounded-full border border-neutral-800">
                {selectedItem.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
