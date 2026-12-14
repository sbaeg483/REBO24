import React, { useState } from 'react';
import { Check, Edit3, RefreshCw } from 'lucide-react';
import { DAILY_PROMPTS_POOL } from '../data/diaryData';
import { DayKey, WeeklyPageData } from '../types/diary';

interface WeeklyPageProps {
  year: number;
  month: number;
  data: WeeklyPageData;
  memoHeadUrl: string;
  onChange: (next: WeeklyPageData) => void;
}

const DAY_META: Record<DayKey, { label: string; badgeColor: string }> = {
  mon: { label: '월', badgeColor: 'text-[#3A3A36]' },
  tue: { label: '화', badgeColor: 'text-[#3A3A36]' },
  wed: { label: '수', badgeColor: 'text-[#3A3A36]' },
  thu: { label: '목', badgeColor: 'text-[#3A3A36]' },
  fri: { label: '금', badgeColor: 'text-[#3A3A36]' },
  sat: { label: '토', badgeColor: 'text-[#5574B8]' },
  sun: { label: '일', badgeColor: 'text-[#C85A5A]' },
};

const LEFT_PAGE_DAYS: DayKey[] = ['mon', 'tue', 'fri', 'sat'];
const RIGHT_PAGE_DAYS: DayKey[] = ['wed', 'thu', 'sun'];

export const WeeklyPage: React.FC<WeeklyPageProps> = ({
  year,
  month,
  data,
  memoHeadUrl,
  onChange,
}) => {
  const [editingStrengths, setEditingStrengths] = useState(false);

  const daysInMonth = new Date(year, month, 0).getDate();
  const startDay = (data.weekNumber - 1) * 7 + 1;
  const endDay =
    data.weekNumber === 4
      ? daysInMonth
      : Math.min(daysInMonth, data.weekNumber * 7);

  const handleDayField = (
    dayKey: DayKey,
    field: 'answer1' | 'answer2' | 'freeNote',
    value: string
  ) => {
    onChange({
      ...data,
      days: {
        ...data.days,
        [dayKey]: {
          ...data.days[dayKey],
          [field]: value,
        },
      },
    });
  };

  const handleCyclePrompts = (dayKey: DayKey) => {
    const current = data.days[dayKey];
    const next1 = (current.promptIndex1 + 2) % DAILY_PROMPTS_POOL.length;
    const next2 = (current.promptIndex2 + 2) % DAILY_PROMPTS_POOL.length;
    onChange({
      ...data,
      days: {
        ...data.days,
        [dayKey]: {
          ...current,
          promptIndex1: next1,
          promptIndex2: next2,
        },
      },
    });
  };

  const handleToggleStrength = (idx: number) => {
    const next = data.strengths.map((s, i) =>
      i === idx ? { ...s, checked: !s.checked } : s
    );
    onChange({ ...data, strengths: next });
  };

  const handleRenameStrength = (idx: number, label: string) => {
    const next = data.strengths.map((s, i) =>
      i === idx ? { ...s, label } : s
    );
    onChange({ ...data, strengths: next });
  };

  const renderDayCard = (dayKey: DayKey) => {
    const entry = data.days[dayKey];
    const meta = DAY_META[dayKey];
    const q1 = DAILY_PROMPTS_POOL[entry.promptIndex1 % DAILY_PROMPTS_POOL.length];
    const q2 = DAILY_PROMPTS_POOL[entry.promptIndex2 % DAILY_PROMPTS_POOL.length];

    return (
      <div
        key={dayKey}
        className="p-3.5 sm:p-4 bg-white border border-[#3A3A36] flex flex-col justify-between min-h-[250px]"
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span
                className={`font-hand text-2xl font-bold leading-none ${meta.badgeColor}`}
              >
                {meta.label}
              </span>
              {dayKey === 'mon' && memoHeadUrl && (
                <img
                  src={memoHeadUrl}
                  alt="월요일 리보"
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 object-contain"
                />
              )}
            </div>

            <button
              type="button"
              onClick={() => handleCyclePrompts(dayKey)}
              title="오늘의 질문 바꾸기"
              className="px-2 py-1 rounded-md text-[11px] text-[#6B675E] hover:bg-[#F3EFE6] hover:text-[#2F2E2A] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3 h-3" />
              <span>질문 변경</span>
            </button>
          </div>

          <div className="space-y-1 mb-2.5">
            <div className="text-xs font-medium text-[#47443D] leading-snug">
              Q. {q1}
            </div>
            <div className="flex items-center gap-1.5 border-b border-[#B9B3A5] pb-0.5">
              <span className="text-xs font-bold text-[#669952]">A.</span>
              <input
                type="text"
                value={entry.answer1}
                onChange={(e) =>
                  handleDayField(dayKey, 'answer1', e.target.value)
                }
                placeholder="여기에 답변을 적어보세요"
                className="w-full bg-transparent text-xs text-[#2F2E2A] focus:outline-none placeholder:text-[#C4BDB0]"
              />
            </div>
          </div>

          <div className="space-y-1 mb-2">
            <div className="text-xs font-medium text-[#47443D] leading-snug">
              Q. {q2}
            </div>
            <div className="flex items-center gap-1.5 border-b border-[#B9B3A5] pb-0.5">
              <span className="text-xs font-bold text-[#669952]">A.</span>
              <input
                type="text"
                value={entry.answer2}
                onChange={(e) =>
                  handleDayField(dayKey, 'answer2', e.target.value)
                }
                placeholder="오늘의 마음을 기록해요"
                className="w-full bg-transparent text-xs text-[#2F2E2A] focus:outline-none placeholder:text-[#C4BDB0]"
              />
            </div>
          </div>
        </div>

        <textarea
          rows={3}
          value={entry.freeNote}
          onChange={(e) => handleDayField(dayKey, 'freeNote', e.target.value)}
          placeholder="오늘의 자유 메모..."
          className="w-full paper-lined bg-transparent text-xs text-[#2F2E2A] resize-none focus:outline-none placeholder:text-[#C8C1B4] mt-1"
        />
      </div>
    );
  };

  const checkedCount = data.strengths.filter((s) => s.checked).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 bg-[#FFFDF8] border-2 border-[#3A3A36] rounded-2xl overflow-hidden shadow-[0_14px_34px_rgba(58,52,42,0.12)]">
      {/* LEFT PAGE: 월, 화, 금, 토 */}
      <div className="p-4 sm:p-5 border-b-2 lg:border-b-0 lg:border-r-2 border-[#3A3A36] book-gutter-left">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <span className="font-hand text-xl font-bold text-[#3A3A36] tabular-nums">
            {month}월 {data.weekNumber}주차 ({month}/{startDay} ~ {month}/{endDay})
          </span>
          <span className="text-xs text-[#7A7469] tabular-nums">
            {year} · Week {data.weekNumber}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 border border-[#3A3A36]">
          {LEFT_PAGE_DAYS.map((dayKey) => renderDayCard(dayKey))}
        </div>
      </div>

      {/* RIGHT PAGE: 수, 목, 일, 이번주 나의 강점은? */}
      <div className="p-4 sm:p-5 book-gutter-right">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <span className="text-xs text-[#7A7469]">
            작은 순간도 다정하게 남겨보아요
          </span>
          <span className="text-xs text-[#5E7D50] tabular-nums">
            발휘한 강점 {checkedCount}/16
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 border border-[#3A3A36]">
          {RIGHT_PAGE_DAYS.map((dayKey) => renderDayCard(dayKey))}

          <div className="p-3.5 sm:p-4 bg-[#FFFEFA] border border-[#3A3A36] flex flex-col justify-between min-h-[250px]">
            <div className="flex items-center justify-between gap-1 mb-2">
              <h3 className="font-hand text-xl font-bold text-[#2F2E2A]">
                이번주 나의 강점은?
              </h3>
              <button
                type="button"
                onClick={() => setEditingStrengths((prev) => !prev)}
                className={`px-2 py-1 rounded-md text-[11px] flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                  editingStrengths
                    ? 'bg-[#3A3A36] text-white'
                    : 'text-[#6B675E] hover:bg-[#F3EFE6]'
                }`}
              >
                <Edit3 className="w-3 h-3" />
                <span>{editingStrengths ? '완료' : '수정'}</span>
              </button>
            </div>

            <div className="grid grid-cols-4 border-t border-l border-[#3A3A36] flex-1">
              {data.strengths.map((cell, idx) =>
                editingStrengths ? (
                  <div
                    key={idx}
                    className="border-r border-b border-[#3A3A36] p-1 flex items-center justify-center bg-[#FFFDF8]"
                  >
                    <input
                      type="text"
                      value={cell.label}
                      maxLength={8}
                      onChange={(e) => handleRenameStrength(idx, e.target.value)}
                      aria-label={`강점 ${idx + 1} 이름 수정`}
                      className="w-full text-center text-[11px] bg-transparent text-[#2F2E2A] focus:outline-none focus:bg-[#FFF6D6] rounded"
                    />
                  </div>
                ) : (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleToggleStrength(idx)}
                    className={`border-r border-b border-[#3A3A36] p-1 flex flex-col items-center justify-center gap-0.5 text-center transition-colors cursor-pointer min-h-[46px] ${
                      cell.checked
                        ? 'bg-[#E3F2D8] text-[#2B4B1F] font-medium'
                        : 'bg-white hover:bg-[#FBF8F0] text-[#4B473F]'
                    }`}
                  >
                    <span className="text-[11px] leading-tight break-keep">
                      {cell.label}
                    </span>
                    {cell.checked && (
                      <Check className="w-3 h-3 text-[#4B7C38] shrink-0" />
                    )}
                  </button>
                )
              )}
            </div>

            <p className="mt-2 text-[11px] text-[#6E8068] text-right">
              이번 주에 발휘한 나의 강점을 눌러 색칠해 보세요
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
