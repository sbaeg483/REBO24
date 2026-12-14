import React from 'react';
import { Check, ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { MonthlyData } from '../types/diary';

interface MonthlyPageProps {
  year: number;
  data: MonthlyData;
  peekingReboUrl: string;
  memoHeadUrl: string;
  onStepMonth: (delta: number) => void;
  onChange: (next: MonthlyData) => void;
}

const WEEKDAYS = [
  { label: 'S', color: 'text-[#D66B6B]' },
  { label: 'M', color: 'text-[#3A3A36]' },
  { label: 'T', color: 'text-[#3A3A36]' },
  { label: 'W', color: 'text-[#3A3A36]' },
  { label: 'T', color: 'text-[#3A3A36]' },
  { label: 'F', color: 'text-[#3A3A36]' },
  { label: 'S', color: 'text-[#6B7DD6]' },
];

const MOOD_LEVELS = [
  { level: 5, label: '아주 좋음', color: '#D97B8A' },
  { level: 4, label: '좋음', color: '#8C745D' },
  { level: 3, label: '보통', color: '#D6B656' },
  { level: 2, label: '아쉬움', color: '#6E88B8' },
  { level: 1, label: '힘듦', color: '#78A9C9' },
];

function MoodFaceSvg({ level }: { level: number }) {
  const colorMap: Record<number, string> = {
    5: '#C46C7E',
    4: '#8A6F5A',
    3: '#C9A84C',
    2: '#5D79B3',
    1: '#699EC2',
  };
  const stroke = colorMap[level] ?? '#555';

  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="9.5"
        fill="#FFFDF8"
        stroke={stroke}
        strokeWidth="1.6"
      />
      <circle cx="8.8" cy="10" r="1.1" fill={stroke} />
      <circle cx="15.2" cy="10" r="1.1" fill={stroke} />
      {level === 5 && (
        <path
          d="M8 13.8 Q12 18 16 13.8"
          fill="none"
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
      {level === 4 && (
        <path
          d="M8.5 14.2 Q12 16.6 15.5 14.2"
          fill="none"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
      {level === 3 && (
        <line
          x1="8.8"
          y1="15"
          x2="15.2"
          y2="15"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
      {level === 2 && (
        <path
          d="M8.5 16 Q12 13.6 15.5 16"
          fill="none"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
      {level === 1 && (
        <>
          <path
            d="M8.2 16.3 Q12 13 15.8 16.3"
            fill="none"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="7.5" cy="12.5" r="0.8" fill={stroke} />
        </>
      )}
    </svg>
  );
}

function countBingoLines(cells: MonthlyData['bingo']): number {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  return lines.filter((line) => line.every((i) => cells[i]?.checked)).length;
}

export const MonthlyPage: React.FC<MonthlyPageProps> = ({
  year,
  data,
  peekingReboUrl,
  memoHeadUrl,
  onStepMonth,
  onChange,
}) => {
  const firstWeekday = new Date(year, data.month - 1, 1).getDay();
  const daysInMonth = new Date(year, data.month, 0).getDate();

  // Build 35 cells (7x5 grid), folding 30/31 overflow cleanly if needed
  const calendarCells = Array.from({ length: 35 }, (_, idx) => {
    const rawDay = idx - firstWeekday + 1;
    if (rawDay >= 1 && rawDay <= daysInMonth) {
      return rawDay;
    }
    if (rawDay < 1 && rawDay + 35 <= daysInMonth) {
      return rawDay + 35;
    }
    return null;
  });

  const handleCalendarNote = (cellKey: string, val: string) => {
    onChange({
      ...data,
      calendarNotes: { ...data.calendarNotes, [cellKey]: val },
    });
  };

  const handleToggleMood = (day: number, level: number) => {
    const current = data.emotionGraph[day];
    const nextGraph = { ...data.emotionGraph };
    if (current === level) {
      delete nextGraph[day];
    } else {
      nextGraph[day] = level;
    }
    onChange({ ...data, emotionGraph: nextGraph });
  };

  const handleCloudChange = (
    field: keyof MonthlyData['clouds'],
    value: string
  ) => {
    onChange({
      ...data,
      clouds: { ...data.clouds, [field]: value },
    });
  };

  const handleBingoToggle = (idx: number) => {
    const nextBingo = data.bingo.map((item, i) =>
      i === idx ? { ...item, checked: !item.checked } : item
    );
    onChange({ ...data, bingo: nextBingo });
  };

  const handleBingoText = (idx: number, text: string) => {
    const nextBingo = data.bingo.map((item, i) =>
      i === idx ? { ...item, text } : item
    );
    onChange({ ...data, bingo: nextBingo });
  };

  const bingoLines = countBingoLines(data.bingo);

  // Build SVG polyline points for emotion graph matching exact daysInMonth
  const recordedPoints = Array.from({ length: daysInMonth }, (_, i) => i + 1)
    .filter((day) => data.emotionGraph[day] !== undefined)
    .map((day) => {
      const level = data.emotionGraph[day];
      const x = ((day - 0.5) / daysInMonth) * 100;
      const y = ((5 - level + 0.5) / 5) * 100;
      return { day, level, x, y };
    });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 bg-[#FFFDF8] border-2 border-[#3A3A36] rounded-2xl overflow-hidden shadow-[0_14px_34px_rgba(58,52,42,0.12)]">
      {/* LEFT PAGE: Calendar + Emotion Graph */}
      <div className="p-4 sm:p-6 border-b-2 lg:border-b-0 lg:border-r-2 border-[#3A3A36] book-gutter-left flex flex-col justify-between gap-4">
        {/* Month Header */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onStepMonth(-1)}
                aria-label="이전 달"
                className="w-8 h-8 rounded-lg border border-[#DCD5C7] hover:bg-[#F4EFE4] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-[#4B473F]" />
              </button>

              <div className="relative px-3 py-0.5 flex items-baseline gap-1">
                <span
                  className="absolute inset-x-1 bottom-1 h-3 bg-[#F6DE97]/80 -rotate-1 rounded-sm"
                  aria-hidden="true"
                />
                <span className="relative font-hand text-3xl sm:text-4xl font-bold text-[#2F2E2A] tabular-nums">
                  {data.month}
                </span>
                <span className="relative font-hand text-2xl sm:text-3xl font-bold text-[#2F2E2A]">
                  월
                </span>
              </div>

              <button
                type="button"
                onClick={() => onStepMonth(1)}
                aria-label="다음 달"
                className="w-8 h-8 rounded-lg border border-[#DCD5C7] hover:bg-[#F4EFE4] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-[#4B473F]" />
              </button>

              {memoHeadUrl && (
                <img
                  src={memoHeadUrl}
                  alt="리보 아이콘"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 object-contain ml-1"
                />
              )}
            </div>

            <span className="text-xs text-[#7D776C] tabular-nums">
              {year}년 {data.month}월
            </span>
          </div>

          {/* Weekday Header */}
          <div className="grid grid-cols-7 text-center mb-1">
            {WEEKDAYS.map((day, idx) => (
              <div
                key={idx}
                className={`font-hand text-lg font-bold ${day.color}`}
              >
                {day.label}
              </div>
            ))}
          </div>

          {/* 7x5 Calendar Grid */}
          <div className="grid grid-cols-7 border-t border-l border-[#3A3A36]">
            {calendarCells.map((dayNum, idx) => {
              const key = `${data.month}-${idx}`;
              const noteVal = data.calendarNotes[key] ?? '';
              return (
                <div
                  key={idx}
                  className={`h-16 sm:h-[70px] border-r border-b border-[#3A3A36] p-1 flex flex-col justify-between ${
                    dayNum ? 'bg-white' : 'bg-[#FAF7F0]'
                  }`}
                >
                  {dayNum ? (
                    <>
                      <span
                        className={`text-[10px] leading-none font-medium tabular-nums ${
                          idx % 7 === 0
                            ? 'text-[#D66B6B]'
                            : idx % 7 === 6
                            ? 'text-[#6B7DD6]'
                            : 'text-[#5A564D]'
                        }`}
                      >
                        {dayNum}
                      </span>
                      <textarea
                        value={noteVal}
                        onChange={(e) => handleCalendarNote(key, e.target.value)}
                        placeholder=""
                        aria-label={`${data.month}월 ${dayNum}일 메모`}
                        className="w-full flex-1 resize-none bg-transparent text-[11px] leading-tight text-[#2F2E2A] focus:outline-none focus:bg-[#FFFBEB] rounded-sm p-0.5"
                      />
                    </>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {/* Emotion Graph Section */}
        <div className="pt-1">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5">
              {memoHeadUrl && (
                <img
                  src={memoHeadUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 object-contain"
                />
              )}
              <h3 className="font-hand text-xl font-bold text-[#2F2E2A] flex items-center gap-1">
                <span>감정 그래프</span>
                <Heart className="w-4 h-4 fill-[#E88D9E] text-[#E88D9E]" />
              </h3>
            </div>
            <span className="text-[11px] text-[#7D776C]">
              날짜 칸을 눌러 감정을 찍어보세요
            </span>
          </div>

          <div className="flex items-stretch gap-1.5">
            {/* Y-axis Mood Icons */}
            <div className="flex flex-col justify-around py-0.5 shrink-0">
              {MOOD_LEVELS.map((m) => (
                <div
                  key={m.level}
                  title={m.label}
                  className="h-5 flex items-center justify-center"
                >
                  <MoodFaceSvg level={m.level} />
                </div>
              ))}
            </div>

            {/* 5 x daysInMonth Interactive Graph Grid + SVG Line */}
            <div className="flex-1 overflow-x-auto">
              <div className="min-w-[390px]">
                <div className="relative border-l border-b border-[#5A564D] bg-white">
                  {recordedPoints.length > 1 && (
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full pointer-events-none z-10"
                    >
                      <polyline
                        fill="none"
                        stroke="#E07D8F"
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        points={recordedPoints
                          .map((p) => `${p.x},${p.y}`)
                          .join(' ')}
                      />
                    </svg>
                  )}

                  {[5, 4, 3, 2, 1].map((level) => (
                    <div
                      key={level}
                      className="grid border-t border-[#D8D3C8]"
                      style={{
                        gridTemplateColumns: `repeat(${daysInMonth}, minmax(0, 1fr))`,
                      }}
                    >
                      {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(
                        (day) => {
                          const isChecked = data.emotionGraph[day] === level;
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => handleToggleMood(day, level)}
                              aria-label={`${data.month}월 ${day}일 감정 ${level}점`}
                              className="h-5 border-r border-[#E6E2D8] flex items-center justify-center hover:bg-[#FAF3E6] transition-colors cursor-pointer relative z-20"
                            >
                              {isChecked && (
                                <span className="w-2.5 h-2.5 rounded-full bg-[#E07D8F] border border-white shadow-xs" />
                              )}
                            </button>
                          );
                        }
                      )}
                    </div>
                  ))}
                </div>

                {/* X-axis 1..daysInMonth labels */}
                <div
                  className="grid mt-1 text-[8.5px] text-[#6B675E] text-center tabular-nums"
                  style={{
                    gridTemplateColumns: `repeat(${daysInMonth}, minmax(0, 1fr))`,
                  }}
                >
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(
                    (day) => (
                      <span key={day}>{day}</span>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PAGE: 4 Reflection Clouds + Peeking REBO + 3x3 Bingo */}
      <div className="p-4 sm:p-6 book-gutter-right flex flex-col justify-between gap-4 relative bg-[#FFFDF8]">
        {/* Top 4 Pastel Cloud Prompts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10">
          <div className="rounded-[28px] border-2 border-[#EBB8CB] bg-[#FFF8FB] p-3.5 shadow-xs">
            <div className="font-hand text-lg font-bold text-[#593E48] text-center mb-1">
              이번달 잘한 일!
            </div>
            <textarea
              rows={3}
              value={data.clouds.wellDone}
              onChange={(e) => handleCloudChange('wellDone', e.target.value)}
              placeholder="작은 것이라도 나를 칭찬해 주어요"
              className="w-full bg-transparent text-xs sm:text-sm text-[#3A3A36] resize-none focus:outline-none leading-relaxed placeholder:text-[#B89CA6]"
            />
          </div>

          <div className="rounded-[28px] border-2 border-[#E8D282] bg-[#FFFDF4] p-3.5 shadow-xs">
            <div className="font-hand text-lg font-bold text-[#5C4F28] text-center mb-1">
              가장 힘들었던 일
            </div>
            <textarea
              rows={3}
              value={data.clouds.hardest}
              onChange={(e) => handleCloudChange('hardest', e.target.value)}
              placeholder="마음을 털어놓으면 조금 가벼워져요"
              className="w-full bg-transparent text-xs sm:text-sm text-[#3A3A36] resize-none focus:outline-none leading-relaxed placeholder:text-[#B5A77B]"
            />
          </div>

          <div className="rounded-[28px] border-2 border-[#A6CEE8] bg-[#F5FAFF] p-3.5 shadow-xs">
            <div className="font-hand text-lg font-bold text-[#354E61] text-center mb-1">
              가장 기뻤던 일
            </div>
            <textarea
              rows={3}
              value={data.clouds.happiest}
              onChange={(e) => handleCloudChange('happiest', e.target.value)}
              placeholder="웃음이 났던 순간을 담아두어요"
              className="w-full bg-transparent text-xs sm:text-sm text-[#3A3A36] resize-none focus:outline-none leading-relaxed placeholder:text-[#8DA8BC]"
            />
          </div>

          <div className="rounded-[28px] border-2 border-[#B1D9A4] bg-[#F7FCF5] p-3.5 shadow-xs">
            <div className="font-hand text-lg font-bold text-[#385430] text-center mb-1">
              요즘 뭐 했어?
            </div>
            <textarea
              rows={3}
              value={data.clouds.recent}
              onChange={(e) => handleCloudChange('recent', e.target.value)}
              placeholder="요즘 빠진 취미나 소소한 일상"
              className="w-full bg-transparent text-xs sm:text-sm text-[#3A3A36] resize-none focus:outline-none leading-relaxed placeholder:text-[#8DA884]"
            />
          </div>
        </div>

        {/* Peeking REBO + 3x3 Bingo Board */}
        <div className="pt-1">
          <div className="relative flex items-end justify-between px-1">
            <span className="text-[11px] text-[#78654C] font-medium pb-1.5">
              {data.month}월의 마음 돌봄 빙고
            </span>

            {peekingReboUrl && (
              <img
                src={peekingReboUrl}
                alt="빙고판 위 리보 캐릭터"
                referrerPolicy="no-referrer"
                className="w-28 sm:w-32 h-auto object-contain mx-auto -mb-3 relative z-20 pointer-events-none select-none"
              />
            )}

            <span className="text-[11px] font-bold text-[#C25D78] tabular-nums pb-1.5">
              {bingoLines > 0 ? `${bingoLines}빙고 완성!` : '칸을 눌러 완료 체크'}
            </span>
          </div>

          <div className="border-2 border-[#3A3A36] rounded-xl bg-white overflow-hidden relative z-10">
            <div className="h-3.5 bg-[#F8EBD4] border-b border-[#3A3A36]/30" />

            <div className="flex items-stretch">
              <div className="flex-1 grid grid-cols-3">
                {data.bingo.map((cell, idx) => (
                  <div
                    key={idx}
                    className={`min-h-[76px] p-2 border-r border-b border-[#3A3A36]/70 last:border-r-0 flex flex-col justify-between transition-colors ${
                      cell.checked ? 'bg-[#FFF3F7]' : 'bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleBingoToggle(idx)}
                      aria-label={`빙고 ${idx + 1}번 완료 체크`}
                      className={`w-5 h-5 rounded-[4px] border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                        cell.checked
                          ? 'border-[#D9728F] bg-[#E88D9E] text-white'
                          : 'border-[#C98DA3] bg-white hover:bg-[#FFF5F8]'
                      }`}
                    >
                      {cell.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>

                    <input
                      type="text"
                      value={cell.text}
                      onChange={(e) => handleBingoText(idx, e.target.value)}
                      aria-label={`빙고 ${idx + 1}번 목표`}
                      className={`w-full mt-1 bg-transparent text-xs leading-tight focus:outline-none ${
                        cell.checked
                          ? 'text-[#9C4E63] line-through'
                          : 'text-[#3A3A36]'
                      }`}
                    />
                  </div>
                ))}
              </div>

              <div className="w-9 sm:w-10 border-l border-[#3A3A36] bg-[#FFFDF8] flex flex-col items-center justify-center gap-1 py-2 shrink-0">
                <span className="font-hand text-xl font-bold text-[#2F2E2A]">
                  빙
                </span>
                <span className="font-hand text-xl font-bold text-[#2F2E2A]">
                  고
                </span>
                <Heart className="w-4 h-4 fill-[#E88D9E] text-[#E88D9E]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
