import React, { useState } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import { STICKER_DEFINITIONS } from '../data/diaryData';
import { StickerDefinition } from '../types/diary';
import { WashiTapeGraphic } from './WashiTapeGraphic';

interface StickerDrawerProps {
  stickerImages: Record<string, string>;
  pageStickerCount: number;
  onAddSticker: (stickerId: string) => void;
  onClearPageStickers: () => void;
}

type DrawerTab = 'resilience' | 'emotion' | 'washi';

export const StickerDrawer: React.FC<StickerDrawerProps> = ({
  stickerImages,
  pageStickerCount,
  onAddSticker,
  onClearPageStickers,
}) => {
  const [activeTab, setActiveTab] = useState<DrawerTab>('resilience');

  const filteredStickers: StickerDefinition[] = STICKER_DEFINITIONS.filter((s) => {
    if (activeTab === 'resilience') {
      return s.category === 'resilience-face' || s.category === 'resilience-full';
    }
    if (activeTab === 'emotion') {
      return s.category === 'emotion-face' || s.category === 'emotion-full';
    }
    return s.category === 'washi';
  });

  return (
    <aside className="bg-[#FFFDF8] border-2 border-[#3A3A36] rounded-2xl p-4 shadow-[0_8px_24px_rgba(58,52,42,0.08)] flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#669952]" />
          <h2 className="font-hand text-xl font-bold text-[#2F2E2A]">
            리보 다꾸 스티커팩
          </h2>
        </div>

        {pageStickerCount > 0 && (
          <button
            type="button"
            onClick={onClearPageStickers}
            className="text-xs text-[#8D5B5B] hover:text-[#6B3737] flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>이 페이지 비우기</span>
          </button>
        )}
      </div>

      {/* Category Segmented Tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F0EAE0]">
        <button
          type="button"
          onClick={() => setActiveTab('resilience')}
          className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'resilience'
              ? 'bg-white text-[#2F2E2A] shadow-sm'
              : 'text-[#6A655C] hover:text-[#2F2E2A]'
          }`}
        >
          응원 리보
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('emotion')}
          className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'emotion'
              ? 'bg-white text-[#2F2E2A] shadow-sm'
              : 'text-[#6A655C] hover:text-[#2F2E2A]'
          }`}
        >
          감정 리보
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('washi')}
          className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'washi'
              ? 'bg-white text-[#2F2E2A] shadow-sm'
              : 'text-[#6A655C] hover:text-[#2F2E2A]'
          }`}
        >
          마스킹테이프
        </button>
      </div>

      <p className="text-[11px] text-[#787267]">
        스티커를 클릭하면 다이어리에 붙어요. 붙인 뒤 드래그해 위치·크기·각도를
        자유롭게 꾸며보세요.
      </p>

      {/* Sticker Grid */}
      <div
        className={`grid gap-2.5 max-h-[360px] xl:max-h-[520px] overflow-y-auto pr-1 ${
          activeTab === 'washi' ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-1' : 'grid-cols-4 sm:grid-cols-5 xl:grid-cols-2'
        }`}
      >
        {filteredStickers.map((item) => {
          const imgUrl = stickerImages[item.id];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onAddSticker(item.id)}
              title={item.label}
              className="group p-2 rounded-xl border border-[#E5DEC9] bg-[#FAF6EC] hover:bg-white hover:border-[#7FB069] hover:shadow-sm transition-all flex flex-col items-center justify-center gap-1 cursor-pointer min-h-[76px]"
            >
              {item.category === 'washi' && item.washiStyle ? (
                <>
                  <WashiTapeGraphic
                    style={item.washiStyle}
                    className="w-28 h-7 group-hover:scale-105 transition-transform"
                  />
                  <span className="text-[11px] text-[#5C574E] truncate max-w-full">
                    {item.label}
                  </span>
                </>
              ) : imgUrl ? (
                <>
                  <img
                    src={imgUrl}
                    alt={item.label}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 object-contain group-hover:scale-105 transition-transform"
                  />
                  <span className="text-[10px] text-[#666056] truncate max-w-full leading-tight">
                    {item.label}
                  </span>
                </>
              ) : (
                <div className="w-14 h-14 rounded-lg bg-[#EFE9DA] animate-pulse" />
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
};
