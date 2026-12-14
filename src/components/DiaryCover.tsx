import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, FolderDown, FolderUp, Palette, RefreshCw, RotateCcw } from 'lucide-react';
import { COVER_THEMES } from '../data/diaryData';
import { CoverThemeId, DiaryStore, RsResult } from '../types/diary';
import { recolorDiaryCover } from '../utils/imageProcessing';
import { PWAInstallButton } from './PWAInstallButton';

interface DiaryCoverProps {
  year: number;
  coverTheme: CoverThemeId;
  ownerName: string;
  rsResult: RsResult | null;
  store: DiaryStore;
  onChangeYear: (year: number) => void;
  onChangeCoverTheme: (theme: CoverThemeId) => void;
  onChangeOwnerName: (name: string) => void;
  onImportStore: (next: DiaryStore) => void;
  onOpenDiary: () => void;
  onRetakeRsTest: () => void;
}

export const DiaryCover: React.FC<DiaryCoverProps> = ({
  year,
  coverTheme,
  ownerName,
  rsResult,
  store,
  onChangeYear,
  onChangeCoverTheme,
  onChangeOwnerName,
  onImportStore,
  onOpenDiary,
  onRetakeRsTest,
}) => {
  const frontCoverSrc = `${import.meta.env.BASE_URL}assets/aistudio/IMG_1036_bc24bf1c.jpeg`;
  const backCoverSrc = `${import.meta.env.BASE_URL}assets/aistudio/IMG_1033_1469a022.jpeg`;

  const [showBackCover, setShowBackCover] = useState(false);
  const [renderedFrontUrl, setRenderedFrontUrl] = useState(frontCoverSrc);
  const [renderedBackUrl, setRenderedBackUrl] = useState(backCoverSrc);
  const [isOpening, setIsOpening] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTheme =
    COVER_THEMES.find((t) => t.id === coverTheme) ?? COVER_THEMES[0];

  useEffect(() => {
    let active = true;
    recolorDiaryCover(
      frontCoverSrc,
      activeTheme.rgb,
      activeTheme.id
    )
      .then((url) => {
        if (active) setRenderedFrontUrl(url);
      })
      .catch(() => {
        if (active) setRenderedFrontUrl(frontCoverSrc);
      });

    recolorDiaryCover(
      backCoverSrc,
      activeTheme.rgb,
      activeTheme.id
    )
      .then((url) => {
        if (active) setRenderedBackUrl(url);
      })
      .catch(() => {
        if (active) setRenderedBackUrl(backCoverSrc);
      });

    return () => {
      active = false;
    };
  }, [activeTheme, frontCoverSrc, backCoverSrc]);

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    setTimeout(() => {
      onOpenDiary();
    }, 260);
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rebo-diary-${store.year}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage('백업 파일을 저장했어요.');
    setTimeout(() => setBackupMessage(''), 3000);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as DiaryStore;
        if (parsed && parsed.months && typeof parsed.year === 'number') {
          onImportStore(parsed);
          setBackupMessage('백업 기록을 불러왔어요.');
        } else {
          setBackupMessage('올바른 다이어리 백업 파일이 아니에요.');
        }
      } catch {
        setBackupMessage('파일을 읽을 수 없어요.');
      }
      setTimeout(() => setBackupMessage(''), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen desk-grid-bg flex flex-col justify-center px-4 py-8 sm:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Interactive Hardcover Diary Book */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="relative group">
            <div
              className="absolute -bottom-5 right-10 w-5 h-10 rounded-b-sm shadow-sm transition-colors duration-300 z-0"
              style={{ backgroundColor: activeTheme.ribbonHex }}
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={handleOpen}
              aria-label="다이어리 표지 클릭해서 펼치기"
              className={`relative z-10 flex items-stretch rounded-r-2xl rounded-l-md overflow-hidden border-2 border-[#3A3A36] shadow-[0_22px_45px_rgba(45,40,30,0.20)] transition-transform duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7FB069]/50 ${
                isOpening
                  ? 'scale-[1.03] -translate-y-1 opacity-90'
                  : 'hover:-translate-y-1.5'
              }`}
            >
              <div
                className="w-5 sm:w-7 shrink-0 border-r-2 border-[#3A3A36]/50 transition-colors duration-300 flex flex-col justify-between py-6 items-center"
                style={{ backgroundColor: activeTheme.spineHex }}
              >
                <div className="w-2.5 h-px bg-white/40" />
                <div className="w-2.5 h-px bg-white/40" />
                <div className="w-2.5 h-px bg-white/40" />
              </div>

              <div className="relative w-[290px] sm:w-[370px] aspect-[734/917] bg-[#BBE1A4]">
                <img
                  src={showBackCover ? renderedBackUrl : renderedFrontUrl}
                  alt={
                    showBackCover
                      ? 'REBO 다이어리 뒷표지 - 오늘의 나를 기록하는 곳'
                      : 'REBO 다이어리 앞표지 - 천천히, 나답게'
                  }
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover select-none"
                />

                <div className="absolute inset-x-0 bottom-3 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                  <span className="px-3.5 py-1.5 rounded-lg bg-[#2F2E2A]/85 text-white text-xs font-medium shadow">
                    클릭하여 {year}년 다이어리 펼치기
                  </span>
                </div>
              </div>

              <div className="w-2 sm:w-2.5 bg-gradient-to-r from-[#EDE7DA] via-[#FFFDF8] to-[#DFD7C8] border-l border-[#3A3A36]/25" />
            </button>
          </div>

          <div className="mt-7 flex items-center gap-4 text-xs text-[#6B675E] flex-wrap justify-center">
            <button
              type="button"
              onClick={() => setShowBackCover((prev) => !prev)}
              className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[#D4CBB9] bg-[#FFFDF8] text-[#4B473F] hover:bg-[#F5F0E5] transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{showBackCover ? '앞표지 보기' : '뒷표지 보기'}</span>
            </button>
            <span className="tabular-nums">
              {year}년 1월 ~ 12월 풀 다이어리 · 표지를 클릭해 보세요
            </span>
          </div>
        </div>

        {/* Right Customization & Entry Controls */}
        <div className="lg:col-span-5 bg-[#FFFDF8] border-2 border-[#3A3A36] rounded-3xl p-6 sm:p-8 shadow-[0_12px_30px_rgba(62,56,44,0.09)] space-y-5">
          <div className="space-y-1.5">
            {rsResult && (
              <div className="text-xs text-[#5E6E54] flex items-center gap-2 tabular-nums">
                <span>최근 RS 점수 {rsResult.totalScore}/50점</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onRetakeRsTest}
                  className="underline underline-offset-2 hover:text-[#2F2E2A] cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>다시 검사하기</span>
                </button>
              </div>
            )}
            <h1 className="font-hand text-3xl sm:text-4xl font-bold text-[#2F2E2A]">
              천천히, 나답게
            </h1>
            <p className="text-sm text-[#68635A] leading-relaxed">
              1월부터 12월까지 일 년 동안 함께할 표지 색상을 고르고, 나만의
              회복탄력성 다이어리를 펼쳐 보세요.
            </p>
          </div>

          {/* Year & Diary Name */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-5 space-y-1.5">
              <span className="block text-xs font-medium text-[#5A564D]">
                다이어리 연도
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EFE9DC]">
                {[2025, 2026, 2027].map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => onChangeYear(y)}
                    className={`min-h-[36px] rounded-lg text-xs font-medium tabular-nums cursor-pointer transition-colors ${
                      year === y
                        ? 'bg-white text-[#2F2E2A] shadow-xs'
                        : 'text-[#6B675E] hover:text-[#2F2E2A]'
                    }`}
                  >
                    {y}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-7 space-y-1.5">
              <label
                htmlFor="diary-owner-name"
                className="block text-xs font-medium text-[#5A564D]"
              >
                내 다이어리 이름
              </label>
              <input
                id="diary-owner-name"
                type="text"
                value={ownerName}
                maxLength={24}
                onChange={(e) => onChangeOwnerName(e.target.value)}
                placeholder="나의 1년 리보 다이어리"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D8D0C0] bg-white text-sm text-[#2F2E2A] focus:outline-none focus:border-[#6B9B54]"
              />
            </div>
          </div>

          {/* Color Palette Picker */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-medium text-[#5A564D]">
              <span className="flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-[#5A7D49]" />
                <span>겉표지 색상 팔레트</span>
              </span>
              <span className="text-[#3A3A36]">{activeTheme.name}</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {COVER_THEMES.map((theme) => {
                const selected = theme.id === coverTheme;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChangeCoverTheme(theme.id)}
                    aria-label={`${theme.name} 표지 색상 선택`}
                    className={`min-h-[46px] px-2.5 py-2 rounded-xl border-2 flex items-center gap-2 transition-all cursor-pointer ${
                      selected
                        ? 'border-[#3A3A36] bg-[#FAF7F0] shadow-sm'
                        : 'border-[#E6DFD1] bg-white hover:border-[#BDB4A2]'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-[#3A3A36]/30 shrink-0"
                      style={{ backgroundColor: theme.hex }}
                    />
                    <span className="text-xs text-[#3A3A36] truncate">
                      {theme.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpen}
            className="w-full min-h-[50px] px-6 py-3 rounded-xl bg-[#4A7C38] hover:bg-[#3B672B] text-white font-medium text-base transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
          >
            <BookOpen className="w-5 h-5" />
            <span>{year}년 다이어리 펼치기</span>
          </button>

          {/* App Install & Backup Row */}
          <div className="pt-3 border-t border-[#EAE3D5] flex flex-wrap items-center justify-between gap-2">
            <PWAInstallButton compact />

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleExportBackup}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-[#D4CBB9] bg-white hover:bg-[#F5F0E5] text-xs text-[#4B473F] flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <FolderDown className="w-3.5 h-3.5" />
                <span>백업 저장</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-[#D4CBB9] bg-white hover:bg-[#F5F0E5] text-xs text-[#4B473F] flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <FolderUp className="w-3.5 h-3.5" />
                <span>불러오기</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </div>

          {backupMessage && (
            <p className="text-xs text-[#4A7C38] font-medium">{backupMessage}</p>
          )}
        </div>
      </div>
    </div>
  );
};
