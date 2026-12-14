import React, { useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import {
  getRsInterpretation,
  LIKERT_OPTIONS,
  RS_QUESTIONS,
} from '../data/diaryData';
import { RsResult } from '../types/diary';

interface ResilienceTestProps {
  initialResult: RsResult | null;
  onComplete: (result: RsResult) => void;
  onEnterDiary: () => void;
}

export const ResilienceTest: React.FC<ResilienceTestProps> = ({
  initialResult,
  onComplete,
  onEnterDiary,
}) => {
  const [answers, setAnswers] = useState<Record<number, number>>(
    initialResult?.answers ?? {}
  );
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [imgError, setImgError] = useState<boolean>(false);

  const currentQuestion = RS_QUESTIONS[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === RS_QUESTIONS.length;

  const totalScore = RS_QUESTIONS.reduce(
    (sum, q) => sum + (answers[q.id] ?? 0),
    0
  );

  const categoryScores = (['자기조절', '대인관계', '긍정성'] as const).map(
    (cat) => {
      const items = RS_QUESTIONS.filter((q) => q.category === cat);
      const sum = items.reduce((acc, q) => acc + (answers[q.id] ?? 0), 0);
      const max = items.length * 5;
      return {
        category: cat,
        sum,
        max,
        pct: Math.round((sum / max) * 100),
      };
    }
  );

  const handleSelectOption = (questionId: number, value: number) => {
    const nextAnswers = { ...answers, [questionId]: value };
    setAnswers(nextAnswers);

    if (currentIdx < RS_QUESTIONS.length - 1) {
      setTimeout(() => {
        setCurrentIdx((prev) => Math.min(RS_QUESTIONS.length - 1, prev + 1));
      }, 160);
    }
  };

  const handleFinishTest = () => {
    if (!allAnswered) return;
    const result: RsResult = {
      answers,
      totalScore,
      completedAt: new Date().toISOString(),
    };
    onComplete(result);
    setShowResult(true);
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIdx(0);
    setShowResult(false);
  };

  const interpretation = getRsInterpretation(totalScore);

  return (
    <div className="min-h-screen desk-grid-bg flex flex-col justify-center px-4 py-6 sm:px-8 sm:py-10">
      <div className="max-w-5xl w-full mx-auto">
        <div className="bg-[#FFFDF8] border-2 border-[#3A3A36] rounded-3xl shadow-[0_14px_36px_rgba(62,56,44,0.12)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Illustration Column */}
          <div className="lg:col-span-5 paper-grid-bg border-b-2 lg:border-b-0 lg:border-r-2 border-[#3A3A36] p-6 sm:p-8 flex flex-col items-center justify-between gap-5">
            <div className="w-full flex items-center justify-between text-xs text-[#6B675E]">
              <span className="font-hand text-base text-[#3A3A36] font-bold">
                REBO Resilience Scale
              </span>
              <span className="tabular-nums">
                {showResult ? '검사 완료' : `${answeredCount} / ${RS_QUESTIONS.length} 응답`}
              </span>
            </div>

            <div className="w-full max-w-[290px] sm:max-w-[320px] aspect-[3/4] rounded-2xl overflow-hidden border border-[#3A3A36]/20 bg-[#F7F1E3] shadow-sm">
              {!imgError ? (
                <img
                  src={`${import.meta.env.BASE_URL}assets/aistudio/IMG_1039_ef43f491.jpeg`}
                  alt="나의 회복탄력성(RS) 검사 리보 일러스트"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                  <span className="font-hand text-3xl font-bold text-[#3A3A36]">
                    나의 회복탄력성 (RS) 검사
                  </span>
                  <span className="mt-2 text-sm text-[#6B675E]">
                    RESILIENCE SCALE
                  </span>
                </div>
              )}
            </div>

            <p className="text-xs sm:text-sm text-[#635F56] text-center leading-relaxed max-w-xs">
              다이어리를 펼치기 전, 오늘 내 마음의 근육이 얼마나 단단한지 천천히
              살펴보아요.
            </p>
          </div>

          {/* Right Interactive Questionnaire / Result Column */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-[#FFFDF8]">
            {!showResult ? (
              <div className="flex flex-col h-full justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <span className="text-xs font-medium text-[#5A7D49] tracking-wide">
                      문항 {currentQuestion.id} · {currentQuestion.category}
                    </span>
                    <span className="text-xs text-[#78736A] tabular-nums">
                      {Math.round((answeredCount / RS_QUESTIONS.length) * 100)}%
                    </span>
                  </div>

                  {/* Progress Track */}
                  <div className="w-full h-2 bg-[#ECE6D8] rounded-full overflow-hidden mb-7">
                    <div
                      className="h-full bg-[#7FB069] transition-all duration-300"
                      style={{
                        width: `${(answeredCount / RS_QUESTIONS.length) * 100}%`,
                      }}
                    />
                  </div>

                  {/* Question Prompt */}
                  <h1
                    className="font-hand text-2xl sm:text-3xl font-bold text-[#2F2E2A] leading-snug min-h-[4.5rem]"
                    style={{ textWrap: 'balance' }}
                  >
                    {currentQuestion.id}. {currentQuestion.text}
                  </h1>

                  {/* 5-point Likert Scale */}
                  <div className="mt-6 space-y-2.5">
                    {LIKERT_OPTIONS.map((opt) => {
                      const isSelected =
                        answers[currentQuestion.id] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            handleSelectOption(currentQuestion.id, opt.value)
                          }
                          className={`w-full min-h-[48px] px-4 py-3 rounded-xl border-2 text-left flex items-center justify-between transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7FB069] ${
                            isSelected
                              ? 'border-[#4A6E3A] bg-[#E8F4E0] text-[#263B1E] font-medium shadow-sm'
                              : 'border-[#E2DCCE] bg-white hover:border-[#A8C699] hover:bg-[#F9FBF7] text-[#3A3A36]'
                          }`}
                        >
                          <span className="flex items-center gap-3 text-sm sm:text-base">
                            <span
                              className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs tabular-nums shrink-0 ${
                                isSelected
                                  ? 'border-[#4A6E3A] bg-[#7FB069] text-white font-bold'
                                  : 'border-[#C9C2B2] text-[#6B675E]'
                              }`}
                            >
                              {opt.value}
                            </span>
                            <span>{opt.label}</span>
                          </span>
                          {isSelected && (
                            <Check className="w-4 h-4 text-[#4A6E3A] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Question Dot Stepper + Navigation */}
                <div className="pt-4 border-t border-[#EAE4D7] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5 flex-wrap justify-center">
                    {RS_QUESTIONS.map((q, idx) => {
                      const done = answers[q.id] !== undefined;
                      const active = idx === currentIdx;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentIdx(idx)}
                          aria-label={`${q.id}번 문항으로 이동`}
                          className={`w-7 h-7 rounded-lg text-xs tabular-nums transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#3A3A36] text-white font-bold'
                              : done
                              ? 'bg-[#D7EAC9] text-[#2F4B23] font-medium'
                              : 'bg-[#EFEAE0] text-[#7A756B] hover:bg-[#E4DDD0]'
                          }`}
                        >
                          {q.id}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                    <button
                      type="button"
                      disabled={currentIdx === 0}
                      onClick={() =>
                        setCurrentIdx((prev) => Math.max(0, prev - 1))
                      }
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D7D0C1] text-sm text-[#4D4A43] disabled:opacity-40 hover:bg-[#F5F1E8] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      이전
                    </button>

                    {currentIdx < RS_QUESTIONS.length - 1 && !allAnswered ? (
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentIdx((prev) =>
                            Math.min(RS_QUESTIONS.length - 1, prev + 1)
                          )
                        }
                        className="min-h-[44px] px-5 py-2 rounded-xl bg-[#3A3A36] text-white text-sm font-medium hover:bg-[#272724] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        다음 문항
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!allAnswered}
                        onClick={handleFinishTest}
                        className="min-h-[44px] px-5 py-2 rounded-xl bg-[#669952] text-white text-sm font-medium disabled:opacity-40 hover:bg-[#558543] transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <span>결과 확인하기</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* RS Test Result Screen */
              <div className="flex flex-col h-full justify-between gap-6">
                <div className="space-y-6">
                  <div>
                    <div className="text-xs text-[#6B675E] mb-1">
                      회복탄력성 자가진단 결과 · {interpretation.badge}
                    </div>
                    <h2
                      className="font-hand text-3xl sm:text-4xl font-bold text-[#2F2E2A]"
                      style={{ textWrap: 'balance' }}
                    >
                      {interpretation.title}
                    </h2>
                  </div>

                  {/* Score Summary */}
                  <div className="p-5 rounded-2xl bg-[#F5F8F2] border border-[#C6DEC0] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <div className="text-xs text-[#546E49] mb-1">
                        나의 회복탄력성 점수
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-hand text-5xl font-bold text-[#3C662B] tabular-nums">
                          {totalScore}
                        </span>
                        <span className="text-lg text-[#5E7355] tabular-nums">
                          / 50점
                        </span>
                      </div>
                    </div>

                    <div className="text-xs sm:text-sm text-[#4A5944] flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                      {categoryScores.map((c, idx) => (
                        <React.Fragment key={c.category}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#A8B8A2]">
                              ·
                            </span>
                          )}
                          <span>
                            {c.category} {c.sum}/{c.max}
                          </span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {/* Encouragement Note */}
                  <div className="p-5 rounded-2xl bg-[#FFF9EC] border border-[#EADBB6] space-y-2">
                    <div className="font-hand text-xl font-bold text-[#6E5623]">
                      리보가 전하는 한마디
                    </div>
                    <p className="text-sm sm:text-base text-[#4A4437] leading-relaxed">
                      {interpretation.summary}
                    </p>
                  </div>

                  <p className="text-xs text-[#7D776C] leading-relaxed">
                    * 이 자가진단은 오늘 나의 마음 상태를 가볍게 돌아보는 기록용
                    점수예요. 이제 표지 색상을 고르고 나만의 다이어리를 꾸며보세요.
                  </p>
                </div>

                <div className="pt-4 border-t border-[#EAE4D7] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleRetake}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D7D0C1] text-sm text-[#5A554C] hover:bg-[#F5F1E8] transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>다시 검사하기</span>
                  </button>

                  <button
                    type="button"
                    onClick={onEnterDiary}
                    className="min-h-[48px] px-7 py-3 rounded-xl bg-[#4A7C38] text-white text-base font-medium hover:bg-[#3C682D] transition-colors cursor-pointer flex items-center gap-2 shadow-sm whitespace-nowrap"
                  >
                    <span>다이어리로 입장하기</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
