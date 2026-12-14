import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Hide when already running inside the installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`min-h-[40px] rounded-xl border border-[#4A7C38] bg-[#EEF6E9] hover:bg-[#E1F0D8] text-[#2A4A1E] font-medium transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-2 text-xs' : 'px-4 py-2 text-xs sm:text-sm'
        }`}
      >
        {isIOS ? (
          <Share className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>{isInstallable ? '앱으로 설치하기' : '앱 설치 안내'}</span>
      </button>

      {showGuideModal && (
        <div
          onClick={() => setShowGuideModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#FFFDF8] border-2 border-[#3A3A36] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src={`${import.meta.env.BASE_URL}pwa-192x192.png`}
                  alt="REBO 다이어리 앱 아이콘"
                  className="w-11 h-11 rounded-xl border border-[#3A3A36]/20 shrink-0"
                />
                <div>
                  <h3 className="font-hand text-2xl font-bold text-[#2F2E2A]">
                    REBO 다이어리 앱으로 설치하기
                  </h3>
                  <p className="text-xs text-[#6B675E]">
                    오프라인에서도 바로 열리는 나만의 다이어리 앱
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="닫기"
                className="w-8 h-8 rounded-lg hover:bg-[#EFEAE0] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 text-[#4A473F]" />
              </button>
            </div>

            {isIOS ? (
              <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2DAC9] space-y-2 text-sm text-[#3A3A36] leading-relaxed">
                <div className="font-semibold flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#4A7C38]" />
                  <span>iPhone / iPad (Safari) 설치 방법</span>
                </div>
                <p>
                  1. Safari 하단 또는 상단의 <strong>공유(Share)</strong> 버튼을
                  눌러주세요.
                </p>
                <p>
                  2. 아래로 스크롤하여{' '}
                  <strong>홈 화면에 추가(Add to Home Screen)</strong>를 선택하면
                  앱처럼 바로 실행할 수 있어요.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2DAC9] space-y-2 text-sm text-[#3A3A36] leading-relaxed">
                <div className="font-semibold flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#4A7C38]" />
                  <span>스마트폰 · PC 앱 설치 방법</span>
                </div>
                <p>
                  1. 공유 링크(새 브라우저 창)로 접속하면 주소창 오른쪽 또는
                  브라우저 메뉴(⋮)에 <strong>앱 설치 / 홈 화면에 추가</strong>가
                  나타나요.
                </p>
                <p>
                  2. 설치 후에는 주소창 없이 일반 앱처럼 단독 창으로 실행되고,
                  인터넷이 없어도 기록을 확인·작성할 수 있어요.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#3A3A36] hover:bg-[#252522] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              확인했어요
            </button>
          </div>
        </div>
      )}
    </>
  );
};
