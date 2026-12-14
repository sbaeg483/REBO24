import React, { useRef, useState } from 'react';
import { Minus, Plus, RotateCcw, RotateCw, Trash2 } from 'lucide-react';
import { STICKER_DEFINITIONS } from '../data/diaryData';
import { PlacedSticker } from '../types/diary';
import { WashiTapeGraphic } from './WashiTapeGraphic';

interface StickerLayerProps {
  stickers: PlacedSticker[];
  stickerImages: Record<string, string>;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, patch: Partial<PlacedSticker>) => void;
  onDelete: (id: string) => void;
}

export const StickerLayer: React.FC<StickerLayerProps> = ({
  stickers,
  stickerImages,
  selectedId,
  onSelect,
  onUpdate,
  onDelete,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragOffset = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    sticker: PlacedSticker
  ) => {
    e.stopPropagation();
    const container = containerRef.current;
    if (!container) return;

    onSelect(sticker.id);
    const rect = container.getBoundingClientRect();
    const pointerXPct = ((e.clientX - rect.left) / rect.width) * 100;
    const pointerYPct = ((e.clientY - rect.top) / rect.height) * 100;

    dragOffset.current = {
      dx: pointerXPct - sticker.x,
      dy: pointerYPct - sticker.y,
    };
    setDraggingId(sticker.id);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (
    e: React.PointerEvent<HTMLDivElement>,
    sticker: PlacedSticker
  ) => {
    if (draggingId !== sticker.id) return;
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100 - dragOffset.current.dx;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100 - dragOffset.current.dy;

    const clampedX = Math.max(3, Math.min(97, rawX));
    const clampedY = Math.max(3, Math.min(97, rawY));

    onUpdate(sticker.id, { x: clampedX, y: clampedY });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingId) {
      setDraggingId(null);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-20 overflow-hidden"
    >
      {stickers.map((sticker) => {
        const def = STICKER_DEFINITIONS.find((d) => d.id === sticker.stickerId);
        if (!def) return null;

        const isSelected = sticker.id === selectedId;
        const imgUrl = stickerImages[def.id];
        const isWashi = def.category === 'washi' && def.washiStyle;

        return (
          <div
            key={sticker.id}
            style={{
              left: `${sticker.x}%`,
              top: `${sticker.y}%`,
              zIndex: isSelected ? 999 : sticker.zIndex,
              transform: `translate(-50%, -50%)`,
            }}
            className="absolute pointer-events-auto touch-none select-none"
          >
            {/* Floating Mini Control Toolbar when selected */}
            {isSelected && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute -top-11 left-1/2 -translate-x-1/2 flex items-center gap-0.5 px-1.5 py-1 rounded-xl bg-[#2F2E2A] text-white shadow-lg z-50 whitespace-nowrap"
              >
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(sticker.id, {
                      scale: Math.max(0.55, Number((sticker.scale - 0.15).toFixed(2))),
                    })
                  }
                  aria-label="스티커 작게"
                  className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(sticker.id, {
                      scale: Math.min(2.1, Number((sticker.scale + 0.15).toFixed(2))),
                    })
                  }
                  aria-label="스티커 크게"
                  className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(sticker.id, { rotation: sticker.rotation - 15 })
                  }
                  aria-label="왼쪽으로 회전"
                  className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(sticker.id, { rotation: sticker.rotation + 15 })
                  }
                  aria-label="오른쪽으로 회전"
                  className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
                <div className="w-px h-4 bg-white/25 mx-0.5" />
                <button
                  type="button"
                  onClick={() => onDelete(sticker.id)}
                  aria-label="스티커 삭제"
                  className="w-7 h-7 rounded-lg hover:bg-rose-500/80 text-rose-200 hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Draggable Sticker Graphic */}
            <div
              onPointerDown={(e) => handlePointerDown(e, sticker)}
              onPointerMove={(e) => handlePointerMove(e, sticker)}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{
                transform: `rotate(${sticker.rotation}deg) scale(${sticker.scale})`,
              }}
              className={`cursor-grab active:cursor-grabbing transition-shadow rounded-lg ${
                isSelected
                  ? 'ring-2 ring-dashed ring-[#5D9448] bg-white/15'
                  : 'hover:ring-1 hover:ring-[#5D9448]/50'
              }`}
            >
              {isWashi && def.washiStyle ? (
                <WashiTapeGraphic style={def.washiStyle} className="w-28 h-7" />
              ) : imgUrl ? (
                <img
                  src={imgUrl}
                  alt={def.label}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-[0_2px_4px_rgba(45,40,30,0.18)]"
                />
              ) : (
                <div className="px-2.5 py-1.5 rounded-lg bg-[#FFF8E6] border border-[#3A3A36] text-[11px] font-hand font-bold text-[#3A3A36]">
                  {def.label}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
