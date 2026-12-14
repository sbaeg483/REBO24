import React from 'react';
import { Heart, Star } from 'lucide-react';
import { MemoPadData } from '../types/diary';

interface MemoPadPageProps {
  month: number;
  data: MemoPadData;
  memoHeadUrl: string;
  onChange: (next: MemoPadData) => void;
}

export const MemoPadPage: React.FC<MemoPadPageProps> = ({
  month,
  data,
  memoHeadUrl,
  onChange,
}) => {
  return (
    <div className="bg-[#CFE8BD] border-2 border-[#3A3A36] rounded-2xl p-4 sm:p-6 shadow-[0_14px_34px_rgba(58,52,42,0.12)]">
      <div className="flex items-center justify-center gap-2 mb-4">
        <Star className="w-5 h-5 fill-[#F6DA73] text-[#F6DA73]" />
        <h2 className="font-hand text-2xl sm:text-3xl font-bold text-[#2F2E2A] tracking-wide tabular-nums">
          <span className="text-[#5E97D1]">REBO</span>&apos;s {month}월 MEMO PAD
        </h2>
        <Heart className="w-5 h-5 fill-[#EFA1B6] text-[#EFA1B6]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <div className="paper-grid-bg border-2 border-[#3A3A36] rounded-lg p-5 min-h-[460px] flex flex-col">
          <div className="flex flex-col items-center mb-3">
            {memoHeadUrl && (
              <img
                src={memoHeadUrl}
                alt="리보 메모 아이콘"
                referrerPolicy="no-referrer"
                className="w-16 h-16 object-contain mb-1"
              />
            )}
            <input
              type="text"
              value={data.leftTitle}
              onChange={(e) =>
                onChange({ ...data, leftTitle: e.target.value })
              }
              placeholder="메모 제목"
              className="w-full text-center font-hand text-2xl font-bold text-[#2F2E2A] bg-transparent border-b border-dashed border-[#A8BCA0] pb-1 focus:outline-none focus:border-[#5D8C4A]"
            />
          </div>

          <textarea
            value={data.leftText}
            onChange={(e) => onChange({ ...data, leftText: e.target.value })}
            placeholder={`${month}월에 떠오른 생각이나 마음을 자유롭게 적어보아요. 오른쪽 스티커팩에서 리보 스티커를 붙여 꾸밀 수도 있어요!`}
            className="w-full flex-1 bg-transparent text-sm sm:text-base text-[#2F2E2A] leading-7 resize-none focus:outline-none placeholder:text-[#9AA396]"
          />
        </div>

        <div className="paper-grid-bg border-2 border-[#3A3A36] rounded-lg p-5 min-h-[460px] flex flex-col">
          <div className="flex flex-col items-center mb-3">
            {memoHeadUrl && (
              <img
                src={memoHeadUrl}
                alt="리보 메모 아이콘"
                referrerPolicy="no-referrer"
                className="w-16 h-16 object-contain mb-1"
              />
            )}
            <input
              type="text"
              value={data.rightTitle}
              onChange={(e) =>
                onChange({ ...data, rightTitle: e.target.value })
              }
              placeholder="메모 제목"
              className="w-full text-center font-hand text-2xl font-bold text-[#2F2E2A] bg-transparent border-b border-dashed border-[#A8BCA0] pb-1 focus:outline-none focus:border-[#5D8C4A]"
            />
          </div>

          <textarea
            value={data.rightText}
            onChange={(e) => onChange({ ...data, rightText: e.target.value })}
            placeholder="스스로에게 건네는 따뜻한 응원을 남기거나, 좋아하는 문장을 기록해 두어요."
            className="w-full flex-1 bg-transparent text-sm sm:text-base text-[#2F2E2A] leading-7 resize-none focus:outline-none placeholder:text-[#9AA396]"
          />
        </div>
      </div>
    </div>
  );
};
