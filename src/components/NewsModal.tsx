import React, { useState } from 'react';
import { NewsArticle } from '../types';
import { sound } from '../utils/sound';
import { X, Newspaper, ChevronRight, Calendar } from 'lucide-react';

interface NewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  articles: NewsArticle[];
}

export const NewsModal: React.FC<NewsModalProps> = ({ isOpen, onClose, articles }) => {
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(articles[0] || null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-4xl max-h-[90vh] bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-neutral-800">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-gray-200 dark:border-neutral-800 bg-red-600 text-white">
          <div className="flex items-center gap-3">
            <Newspaper className="w-8 h-8" />
            <div>
              <h2 className="text-xl font-black">Nintendo News (ニュース)</h2>
              <p className="text-xs text-red-100">最新機能のお知らせとおすすめWebアプリ情報</p>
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

        {/* Content Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Article List Sidebar */}
          <div className="w-72 border-r border-gray-200 dark:border-neutral-800 overflow-y-auto p-4 space-y-3 bg-gray-50/50 dark:bg-neutral-900/50">
            {articles.map((art) => {
              const isSelected = selectedArticle?.id === art.id;
              return (
                <div
                  key={art.id}
                  onClick={() => {
                    sound.playClick();
                    setSelectedArticle(art);
                  }}
                  className={`p-3 rounded-2xl cursor-pointer border transition-all ${
                    isSelected
                      ? 'bg-red-500 text-white border-red-500 shadow-md'
                      : 'bg-white dark:bg-neutral-800 text-gray-900 dark:text-white border-gray-200 dark:border-neutral-700 hover:border-red-400'
                  }`}
                >
                  <div className="text-[10px] font-bold opacity-80 mb-1">{art.category} • {art.date}</div>
                  <h4 className="font-extrabold text-xs line-clamp-2">{art.title}</h4>
                </div>
              );
            })}
          </div>

          {/* Article Detail */}
          <div className="flex-1 p-6 overflow-y-auto">
            {selectedArticle ? (
              <div className="space-y-4">
                <div className="w-full h-48 rounded-2xl overflow-hidden bg-neutral-800 shadow-md">
                  <img src={selectedArticle.imageUrl} alt={selectedArticle.title} className="w-full h-full object-cover" />
                </div>

                <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 font-bold">
                  <span>{selectedArticle.category}</span>
                  <span>•</span>
                  <span>{selectedArticle.date}</span>
                </div>

                <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">{selectedArticle.title}</h3>

                <div className="prose dark:prose-invert max-w-none text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed">
                  {selectedArticle.content}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-gray-400">記事を選択してください</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
