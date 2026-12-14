import React, { useEffect, useState } from 'react';
import {
  BookMarked,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Palette,
  Sticker,
} from 'lucide-react';
import { COVER_THEMES, createMonthBundle } from '../data/diaryData';
import {
  CoverThemeId,
  DiaryPageKey,
  DiaryStore,
  MonthBundle,
  PlacedSticker,
} from '../types/diary';
import { extractAllStickers, extractMascotCutout } from '../utils/imageProcessing';
import { MemoPadPage } from './MemoPadPage';
import { MonthlyPage } from './MonthlyPage';
import { PWAInstallButton } from './PWAInstallButton';
import { StickerDrawer } from './StickerDrawer';
import { StickerLayer } from './StickerLayer';
import { WeeklyPage } from './WeeklyPage';
import { YearlyOverviewPage } from './YearlyOverviewPage';

interface DiarySpreadProps {
  store: DiaryStore;
  activePage: DiaryPageKey;
  onChangePage: (page: DiaryPageKey) => void;
  onCloseToCover: () => void;
  onChangeCoverTheme: (theme: CoverThemeId) => void;
  onUpdateStore: (updater: (prev: DiaryStore) => DiaryStore) => void;
}

const MONTH_SUB_PAGES: { key: DiaryPageKey; label: string }[] = [
  { key: 'monthly', label: '월간' },
  { key: 'week1', label: '1주차' },
  { key: 'week2', label: '2주차' },
  { key: 'week3', label: '3주차' },
  { key: 'week4', label: '4주차' },
  { key: 'memo', label: '메모패드' },
];

function hasMonthActivity(bundle: MonthBundle | undefined): boolean {
  if (!bundle) return false;
  if (Object.keys(bundle.monthly.emotionGraph).length > 0) return true;
  if (Object.values(bundle.monthly.calendarNotes).some((v) => v.trim())) return true;
  if (
    bundle.monthly.clouds.wellDone.trim() ||
    bundle.monthly.clouds.hardest.trim() ||
    bundle.monthly.clouds.happiest.trim() ||
    bundle.monthly.clouds.recent.trim()
  ) {
    return true;
  }
  if (bundle.monthly.bingo.some((b) => b.checked)) return true;
  return (['week1', 'week2', 'week3', 'week4'] as const).some((wk) =>
    Object.values(bundle.weeks[wk].days).some(
      (d) => d.answer1.trim() || d.answer2.trim() || d.freeNote.trim()
    )
  );
}

export const DiarySpread: React.FC<DiarySpreadProps> = ({
  store,
  activePage,
  onChangePage,
  onCloseToCover,
  onChangeCoverTheme,
  onUpdateStore,
}) => {
  const [stickerImages, setStickerImages] = useState<Record<string, string>>({});
  const [peekingReboUrl, setPeekingReboUrl] = useState<string>('');
  const [memoHeadUrl, setMemoHeadUrl] = useState<string>('');
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [showStickerPanel, setShowStickerPanel] = useState<boolean>(true);
  const [showQuickColor, setShowQuickColor] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    extractAllStickers().then((map) => {
      if (active) setStickerImages(map);
    });
    extractMascotCutout('peeking-rebo').then((url) => {
      if (active && url) setPeekingReboUrl(url);
    });
    extractMascotCutout('memo-head').then((url) => {
      if (active && url) setMemoHeadUrl(url);
    });
    return () => {
      active = false;
    };
  }, []);

  const activeTheme =
    COVER_THEMES.find((t) => t.id === store.coverTheme) ?? COVER_THEMES[0];

  const currentMonthBundle =
    store.months[store.selectedMonth] ?? createMonthBundle(store.selectedMonth);

  const scopedPageKey =
    activePage === 'yearly'
      ? 'yearly'
      : `m${store.selectedMonth}-${activePage}`;

  const pageStickers = store.stickers.filter((s) => s.pageKey === scopedPageKey);
  const currentSubIdx = MONTH_SUB_PAGES.findIndex((p) => p.key === activePage);

  const handleSelectMonth = (month: number, targetPage?: DiaryPageKey) => {
    setSelectedStickerId(null);
    onUpdateStore((prev) => ({
      ...prev,
      selectedMonth: month,
      months: prev.months[month]
        ? prev.months
        : { ...prev.months, [month]: createMonthBundle(month) },
    }));
    if (targetPage) {
      onChangePage(targetPage);
    } else if (activePage === 'yearly') {
      onChangePage('monthly');
    }
  };

  const handleStepMonth = (delta: number) => {
    const nextMonth = ((store.selectedMonth - 1 + delta + 12) % 12) + 1;
    handleSelectMonth(nextMonth);
  };

  const handleUpdateMonthBundle = (updater: (bundle: MonthBundle) => MonthBundle) => {
    const m = store.selectedMonth;
    onUpdateStore((prev) => {
      const existing = prev.months[m] ?? createMonthBundle(m);
      return {
        ...prev,
        months: {
          ...prev.months,
          [m]: updater(existing),
        },
      };
    });
  };

  const handleAddSticker = (stickerId: string) => {
    const jitterX = (Math.random() - 0.5) * 18;
    const jitterY = (Math.random() - 0.5) * 16;
    const maxZ = store.stickers.reduce((m, s) => Math.max(m, s.zIndex), 10);

    const nextSticker: PlacedSticker = {
      id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      pageKey: scopedPageKey,
      stickerId,
      x: Math.max(12, Math.min(88, 50 + jitterX)),
      y: Math.max(12, Math.min(88, 46 + jitterY)),
      scale: 1,
      rotation: Math.round((Math.random() - 0.5) * 10),
      zIndex: maxZ + 1,
    };

    onUpdateStore((prev) => ({
      ...prev,
      stickers: [...prev.stickers, nextSticker],
    }));
    setSelectedStickerId(nextSticker.id);
  };

  const handleUpdateSticker = (id: string, patch: Partial<PlacedSticker>) => {
    onUpdateStore((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const handleDeleteSticker = (id: string) => {
    onUpdateStore((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.id !== id),
    }));
    if (selectedStickerId === id) {
      setSelectedStickerId(null);
    }
  };

  const handleClearPageStickers = () => {
    onUpdateStore((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.pageKey !== scopedPageKey),
    }));
    setSelectedStickerId(null);
  };

  // Step through pages across the entire 1-year diary seamlessly
  const handleStepSpread = (delta: number) => {
    setSelectedStickerId(null);
    if (activePage === 'yearly') {
      onChangePage('monthly');
      return;
    }
    const nextIdx = currentSubIdx + delta;
    if (nextIdx < 0) {
      const prevMonth = ((store.selectedMonth - 2 + 12) % 12) + 1;
      handleSelectMonth(prevMonth, MONTH_SUB_PAGES[MONTH_SUB_PAGES.length - 1].key);
    } else if (nextIdx >= MONTH_SUB_PAGES.length) {
      const nextMonth = (store.selectedMonth % 12) + 1;
      handleSelectMonth(nextMonth, MONTH_SUB_PAGES[0].key);
    } else {
      onChangePage(MONTH_SUB_PAGES[nextIdx].key);
    }
  };

  return (
    <div className="min-h-screen desk-grid-bg flex flex-col">
      {/* Top Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-30 bg-[#FFFDF8]/95 backdrop-blur-sm border-b border-[#DED6C6] px-4 sm:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={onCloseToCover}
            className="font-hand text-2xl font-bold text-[#2F2E2A] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
          >
            REBO Diary
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="다이어리 속지 페이지"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5E5A51]"
          >
            {MONTH_SUB_PAGES.slice(0, 5).map((item) => {
              const isActive = activePage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setSelectedStickerId(null);
                    onChangePage(item.key);
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-[#5D9448] text-[#2F2E2A] font-semibold'
                      : 'border-transparent hover:text-[#2F2E2A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={onCloseToCover}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#3A3A36] hover:bg-[#252522] text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              표지로 덮기
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Toolbar: 12-Month Year Bar + Sub-Page Tabs + Utilities */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 pt-4 pb-2 space-y-2.5">
        {/* 1-Year Month Switcher (1월 ~ 12월 + 연간 모아보기) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setSelectedStickerId(null);
              onChangePage('yearly');
            }}
            className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              activePage === 'yearly'
                ? 'border-[#3A3A36] bg-[#3A3A36] text-white'
                : 'border-[#D4CBB9] bg-[#FFFDF8] text-[#3A3A36] hover:bg-[#F5F0E5]'
            }`}
          >
            <CalendarRange className="w-3.5 h-3.5" />
            <span className="tabular-nums">{store.year}년 전체</span>
          </button>

          <div className="h-5 w-px bg-[#D5CDBA] shrink-0" aria-hidden="true" />

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EAE3D5]">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
              const isSelected =
                activePage !== 'yearly' && store.selectedMonth === m;
              const recorded = hasMonthActivity(store.months[m]);
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelectMonth(m)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                    isSelected
                      ? 'bg-[#FFFDF8] text-[#2F2E2A] shadow-xs font-semibold'
                      : 'text-[#666056] hover:text-[#2F2E2A]'
                  }`}
                >
                  <span>{m}월</span>
                  {recorded && !isSelected && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#7FB069]"
                      aria-label="기록 있음"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sub-page Tabs & Utility Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EAE3D5] overflow-x-auto max-w-full">
            {MONTH_SUB_PAGES.map((item) => {
              const isActive = activePage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setSelectedStickerId(null);
                    onChangePage(item.key);
                  }}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#FFFDF8] text-[#2F2E2A] shadow-xs'
                      : 'text-[#666056] hover:text-[#2F2E2A]'
                  }`}
                >
                  {store.selectedMonth}월 {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {activePage !== 'yearly' && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleStepSpread(-1)}
                  aria-label="이전 속지"
                  className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D4CBB9] bg-[#FFFDF8] text-[#3A3A36] hover:bg-[#F5F0E5] flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 text-xs text-[#6B675E] tabular-nums whitespace-nowrap">
                  {store.selectedMonth}월 · {currentSubIdx + 1} / {MONTH_SUB_PAGES.length}
                </span>
                <button
                  type="button"
                  onClick={() => handleStepSpread(1)}
                  aria-label="다음 속지"
                  className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D4CBB9] bg-[#FFFDF8] text-[#3A3A36] hover:bg-[#F5F0E5] flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowQuickColor((prev) => !prev)}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-[#D4CBB9] bg-[#FFFDF8] text-xs font-medium text-[#3A3A36] hover:bg-[#F5F0E5] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Palette className="w-3.5 h-3.5 text-[#5D9448]" />
                <span>표지 색</span>
                <span
                  className="w-3.5 h-3.5 rounded-full border border-[#3A3A36]/30"
                  style={{ backgroundColor: activeTheme.hex }}
                />
              </button>

              {showQuickColor && (
                <div className="absolute right-0 mt-2 p-2.5 rounded-xl bg-[#FFFDF8] border-2 border-[#3A3A36] shadow-xl z-40 flex items-center gap-2">
                  {COVER_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onChangeCoverTheme(t.id);
                        setShowQuickColor(false);
                      }}
                      title={t.name}
                      aria-label={`${t.name} 색상 선택`}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                        t.id === store.coverTheme
                          ? 'border-[#2F2E2A] scale-110'
                          : 'border-[#3A3A36]/25'
                      }`}
                      style={{ backgroundColor: t.hex }}
                    />
                  ))}
                </div>
              )}
            </div>

            {activePage !== 'yearly' && (
              <button
                type="button"
                onClick={() => setShowStickerPanel((prev) => !prev)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  showStickerPanel
                    ? 'border-[#4A7C38] bg-[#E8F3E1] text-[#2A4A1E]'
                    : 'border-[#D4CBB9] bg-[#FFFDF8] text-[#3A3A36] hover:bg-[#F5F0E5]'
                }`}
              >
                <Sticker className="w-4 h-4" />
                <span>다꾸 스티커</span>
              </button>
            )}

            <PWAInstallButton compact />
          </div>
        </div>
      </div>

      {/* Main Open Diary Spread + Sticker Drawer */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 pb-10 pt-2 flex-1">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div
            className={`${
              showStickerPanel && activePage !== 'yearly'
                ? 'xl:col-span-9'
                : 'xl:col-span-12'
            } transition-all`}
          >
            <div
              className="p-2.5 sm:p-3.5 rounded-3xl border-2 border-[#3A3A36] shadow-[0_18px_40px_rgba(45,40,30,0.16)] transition-colors duration-300 relative"
              style={{ backgroundColor: activeTheme.hex }}
            >
              <div className="flex items-center justify-between px-2 pb-2 text-xs text-[#2F2E2A]/85">
                <span className="font-hand text-base font-bold flex items-center gap-1.5">
                  <BookMarked className="w-3.5 h-3.5" />
                  <span>{store.ownerName || '나의 1년 리보 다이어리'}</span>
                </span>
                <span className="tabular-nums">
                  {activePage === 'yearly' && `${store.year}년 연간 인덱스 (1~12월)`}
                  {activePage === 'monthly' &&
                    `${store.year}년 ${store.selectedMonth}월 · 월간 속지`}
                  {activePage === 'week1' &&
                    `${store.year}년 ${store.selectedMonth}월 · 주간 1 / 4`}
                  {activePage === 'week2' &&
                    `${store.year}년 ${store.selectedMonth}월 · 주간 2 / 4`}
                  {activePage === 'week3' &&
                    `${store.year}년 ${store.selectedMonth}월 · 주간 3 / 4`}
                  {activePage === 'week4' &&
                    `${store.year}년 ${store.selectedMonth}월 · 주간 4 / 4`}
                  {activePage === 'memo' &&
                    `${store.year}년 ${store.selectedMonth}월 · 자유 메모패드`}
                </span>
              </div>

              <div
                onClick={() => setSelectedStickerId(null)}
                className="relative"
              >
                {activePage === 'yearly' && (
                  <YearlyOverviewPage
                    store={store}
                    memoHeadUrl={memoHeadUrl}
                    onSelectMonthPage={(m, page) => handleSelectMonth(m, page)}
                    onChangeYear={(year) =>
                      onUpdateStore((prev) => ({ ...prev, year }))
                    }
                  />
                )}

                {activePage === 'monthly' && (
                  <MonthlyPage
                    year={store.year}
                    data={currentMonthBundle.monthly}
                    peekingReboUrl={peekingReboUrl}
                    memoHeadUrl={memoHeadUrl}
                    onStepMonth={handleStepMonth}
                    onChange={(next) =>
                      handleUpdateMonthBundle((bundle) => ({
                        ...bundle,
                        monthly: next,
                      }))
                    }
                  />
                )}

                {(activePage === 'week1' ||
                  activePage === 'week2' ||
                  activePage === 'week3' ||
                  activePage === 'week4') && (
                  <WeeklyPage
                    year={store.year}
                    month={store.selectedMonth}
                    data={currentMonthBundle.weeks[activePage]}
                    memoHeadUrl={memoHeadUrl}
                    onChange={(next) =>
                      handleUpdateMonthBundle((bundle) => ({
                        ...bundle,
                        weeks: { ...bundle.weeks, [activePage]: next },
                      }))
                    }
                  />
                )}

                {activePage === 'memo' && (
                  <MemoPadPage
                    month={store.selectedMonth}
                    data={currentMonthBundle.memo}
                    memoHeadUrl={memoHeadUrl}
                    onChange={(next) =>
                      handleUpdateMonthBundle((bundle) => ({
                        ...bundle,
                        memo: next,
                      }))
                    }
                  />
                )}

                {activePage !== 'yearly' && (
                  <StickerLayer
                    stickers={pageStickers}
                    stickerImages={stickerImages}
                    selectedId={selectedStickerId}
                    onSelect={setSelectedStickerId}
                    onUpdate={handleUpdateSticker}
                    onDelete={handleDeleteSticker}
                  />
                )}
              </div>
            </div>
          </div>

          {showStickerPanel && activePage !== 'yearly' && (
            <div className="xl:col-span-3 xl:sticky xl:top-20">
              <StickerDrawer
                stickerImages={stickerImages}
                pageStickerCount={pageStickers.length}
                onAddSticker={handleAddSticker}
                onClearPageStickers={handleClearPageStickers}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
