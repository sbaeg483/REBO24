import React from 'react';
import { Calendar, CheckCircle2, Heart, Sparkles } from 'lucide-react';
import { DiaryPageKey, DiaryStore, MonthBundle } from '../types/diary';

interface YearlyOverviewPageProps {
  store: DiaryStore;
  memoHeadUrl: string;
  onSelectMonthPage: (month: number, page: DiaryPageKey) => void;
  onChangeYear: (year: number) => void;
}

const SEASON_ACCENTS: Record<number, { border: string; bg: string; season: string }> = {
  1: { border: '#B9D6EC', bg: '#F4F9FD', season: '겨울' },
  2: { border: '#C7D3ED', bg: '#F5F7FD', season: '겨울' },
  3: { border: '#F2C6D2', bg: '#FFF7FA', season: '봄' },
  4: { border: '#F5CBD9', bg: '#FFF8FA', season: '봄' },
  5: { border: '#BFE0B2', bg: '#F6FBF3', season: '봄' },
  6: { border: '#AEE0CE', bg: '#F2FBF8', season: '여름' },
  7: { border: '#AED6EE', bg: '#F2F9FD', season: '여름' },
  8: { border: '#B5DFDF', bg: '#F3FBFB', season: '여름' },
  9: { border: '#EAD49E', bg: '#FFFBF1', season: '가을' },
  10: { border: '#EBBF9A', bg: '#FFF7F1', season: '가을' },
  11: { border: '#D7C7B2', bg: '#FAF7F2', season: '가을' },
  12: { border: '#C9C4E6', bg: '#F7F6FC', season: '겨울' },
};

function summarizeMonth(bundle: MonthBundle) {
  const moodValues = Object.values(bundle.monthly.emotionGraph);
  const moodCount = moodValues.length;
  const avgMood =
    moodCount > 0
      ? (moodValues.reduce((a, b) => a + b, 0) / moodCount).toFixed(1)
      : null;

  const calendarCount = Object.values(bundle.monthly.calendarNotes).filter(
    (v) => v.trim().length > 0
  ).length;

  const bingoChecked = bundle.monthly.bingo.filter((b) => b.checked).length;

  const weeklyAnswered = (['week1', 'week2', 'week3', 'week4'] as const).reduce(
    (acc, wk) => {
      const days = Object.values(bundle.weeks[wk].days);
      return (
        acc +
        days.filter(
          (d) => d.answer1.trim() || d.answer2.trim() || d.freeNote.trim()
        ).length
      );
    },
    0
  );

  const strengthsChecked = (['week1', 'week2', 'week3', 'week4'] as const).reduce(
    (acc, wk) => acc + bundle.weeks[wk].strengths.filter((s) => s.checked).length,
    0
  );

  const cloudHighlight =
    bundle.monthly.clouds.wellDone.trim() ||
    bundle.monthly.clouds.happiest.trim() ||
    bundle.monthly.clouds.recent.trim();

  return {
    moodCount,
    avgMood,
    calendarCount,
    bingoChecked,
    weeklyAnswered,
    strengthsChecked,
    cloudHighlight,
  };
}

export const YearlyOverviewPage: React.FC<YearlyOverviewPageProps> = ({
  store,
  memoHeadUrl,
  onSelectMonthPage,
  onChangeYear,
}) => {
  const monthList = Array.from({ length: 12 }, (_, i) => i + 1);

  const yearTotals = monthList.reduce(
    (acc, m) => {
      const s = summarizeMonth(store.months[m]);
      return {
        moodDays: acc.moodDays + s.moodCount,
        weeklyDays: acc.weeklyDays + s.weeklyAnswered,
        bingoDone: acc.bingoDone + s.bingoChecked,
        strengthsDone: acc.strengthsDone + s.strengthsChecked,
      };
    },
    { moodDays: 0, weeklyDays: 0, bingoDone: 0, strengthsDone: 0 }
  );

  return (
    <div className="bg-[#FFFDF8] border-2 border-[#3A3A36] rounded-2xl p-5 sm:p-7 shadow-[0_14px_34px_rgba(58,52,42,0.12)] space-y-6">
      {/* Header & Annual Summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#E5DEC9]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {memoHeadUrl && (
              <img
                src={memoHeadUrl}
                alt="리보 아이콘"
                referrerPolicy="no-referrer"
                className="w-8 h-8 object-contain"
              />
            )}
            <h2 className="font-hand text-3xl sm:text-4xl font-bold text-[#2F2E2A]">
              {store.year}년 나의 1년 기록 모아보기
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#6B675E]">
            1월부터 12월까지 매달 월간 1페이지와 주간 4페이지, 메모패드를
            자유롭게 오가며 기록할 수 있어요.
          </p>
        </div>

        {/* Year Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFE9DC] self-start md:self-auto">
          {[2025, 2026, 2027].map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => onChangeYear(y)}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium tabular-nums cursor-pointer transition-colors ${
                store.year === y
                  ? 'bg-white text-[#2F2E2A] shadow-xs'
                  : 'text-[#6B675E] hover:text-[#2F2E2A]'
              }`}
            >
              {y}년
            </button>
          ))}
        </div>
      </div>

      {/* Unboxed Annual Summary Metrics */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#4A473F] tabular-nums">
        <span className="flex items-center gap-1.5">
          <Heart className="w-4 h-4 text-[#E07D8F]" />
          <span>감정 그래프 기록 {yearTotals.moodDays}일</span>
        </span>
        <span aria-hidden="true" className="text-[#C7BFA9]">·</span>
        <span className="flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-[#669952]" />
          <span>주간 일기 작성 {yearTotals.weeklyDays}일</span>
        </span>
        <span aria-hidden="true" className="text-[#C7BFA9]">·</span>
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-[#5E97D1]" />
          <span>완료한 월간 빙고 {yearTotals.bingoDone}칸</span>
        </span>
        <span aria-hidden="true" className="text-[#C7BFA9]">·</span>
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#D9A738]" />
          <span>발휘한 주간 강점 {yearTotals.strengthsDone}개</span>
        </span>
      </div>

      {/* 12 Months Grid (4x3 desktop, 2x6 tablet, 1x12 mobile) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {monthList.map((m) => {
          const bundle = store.months[m];
          const s = summarizeMonth(bundle);
          const style = SEASON_ACCENTS[m];
          const isCurrent = store.selectedMonth === m;

          return (
            <div
              key={m}
              style={{
                borderColor: isCurrent ? '#3A3A36' : style.border,
                backgroundColor: style.bg,
              }}
              className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 transition-transform hover:-translate-y-0.5 ${
                isCurrent ? 'shadow-md' : 'shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => onSelectMonthPage(m, 'monthly')}
                    className="font-hand text-2xl font-bold text-[#2F2E2A] hover:underline cursor-pointer tabular-nums"
                  >
                    {m}월
                  </button>
                  <span className="text-[11px] text-[#757066]">
                    {style.season} {isCurrent ? '· 현재 선택' : ''}
                  </span>
                </div>

                {/* Mini summary */}
                <div className="space-y-1 text-xs text-[#59554C] tabular-nums">
                  <div className="flex items-center justify-between">
                    <span>감정 기록</span>
                    <span className="font-medium text-[#2F2E2A]">
                      {s.moodCount > 0
                        ? `${s.moodCount}일 (평균 ${s.avgMood})`
                        : '아직 없음'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>주간 답변</span>
                    <span className="font-medium text-[#2F2E2A]">
                      {s.weeklyAnswered} / 28일
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>빙고 · 강점</span>
                    <span className="font-medium text-[#2F2E2A]">
                      {s.bingoChecked}/9 · {s.strengthsChecked}개
                    </span>
                  </div>
                </div>

                {s.cloudHighlight && (
                  <p className="mt-2.5 pt-2 border-t border-[#3A3A36]/10 text-xs text-[#4A473F] line-clamp-2 leading-relaxed">
                    “{s.cloudHighlight}”
                  </p>
                )}
              </div>

              {/* Quick Jump Buttons */}
              <div className="pt-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectMonthPage(m, 'monthly')}
                  className="flex-1 min-h-[36px] px-2.5 py-1.5 rounded-lg bg-white border border-[#3A3A36]/25 hover:border-[#3A3A36] text-xs font-medium text-[#2F2E2A] cursor-pointer transition-colors"
                >
                  월간 펼치기
                </button>
                <button
                  type="button"
                  onClick={() => onSelectMonthPage(m, 'week1')}
                  className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-white/75 border border-[#3A3A36]/20 hover:border-[#3A3A36] text-xs text-[#4A473F] cursor-pointer transition-colors whitespace-nowrap"
                >
                  주간 1~4
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
