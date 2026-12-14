/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { DiaryCover } from './components/DiaryCover';
import { DiarySpread } from './components/DiarySpread';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ResilienceTest } from './components/ResilienceTest';
import { createInitialDiaryStore } from './data/diaryData';
import { AppView, DiaryPageKey, DiaryStore, RsResult } from './types/diary';

const STORAGE_KEY_V2 = 'rebo_resilience_diary_v2';
const STORAGE_KEY_V1 = 'rebo_resilience_diary_v1';

function loadSavedStore(): DiaryStore {
  const initial = createInitialDiaryStore(2026);
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<DiaryStore>;
      return {
        ...initial,
        ...parsed,
        months: {
          ...initial.months,
          ...(parsed.months ?? {}),
        },
        stickers: Array.isArray(parsed.stickers) ? parsed.stickers : [],
      };
    }

    const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const v1 = JSON.parse(rawV1) as {
        rsResult?: RsResult | null;
        coverTheme?: DiaryStore['coverTheme'];
        ownerName?: string;
        monthly?: DiaryStore['months'][number]['monthly'];
        weeks?: DiaryStore['months'][number]['weeks'];
        memo?: DiaryStore['months'][number]['memo'];
        stickers?: DiaryStore['stickers'];
      };
      const targetMonth = v1.monthly?.month ?? initial.selectedMonth;
      const migratedMonths = { ...initial.months };
      migratedMonths[targetMonth] = {
        ...initial.months[targetMonth],
        monthly: v1.monthly ?? initial.months[targetMonth].monthly,
        weeks: v1.weeks ?? initial.months[targetMonth].weeks,
        memo: v1.memo ?? initial.months[targetMonth].memo,
      };
      const migratedStickers = Array.isArray(v1.stickers)
        ? v1.stickers.map((s) => ({
            ...s,
            pageKey: /^m\d+-/.test(s.pageKey)
              ? s.pageKey
              : `m${targetMonth}-${s.pageKey}`,
          }))
        : [];
      return {
        ...initial,
        selectedMonth: targetMonth,
        rsResult: v1.rsResult ?? null,
        coverTheme: v1.coverTheme ?? initial.coverTheme,
        ownerName: v1.ownerName ?? initial.ownerName,
        months: migratedMonths,
        stickers: migratedStickers,
      };
    }
  } catch {
    // fallback to clean initial store
  }
  return initial;
}

export default function App() {
  const [store, setStore] = useState<DiaryStore>(() => loadSavedStore());
  const [view, setView] = useState<AppView>('rs-test');
  const [activePage, setActivePage] = useState<DiaryPageKey>('monthly');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(store));
    } catch {
      // ignore storage quota errors
    }
  }, [store]);

  const handleCompleteRsTest = (result: RsResult) => {
    setStore((prev) => ({
      ...prev,
      rsResult: result,
    }));
  };

  return (
    <>
      {view === 'rs-test' && (
        <ResilienceTest
          initialResult={store.rsResult}
          onComplete={handleCompleteRsTest}
          onEnterDiary={() => setView('cover')}
        />
      )}

      {view === 'cover' && (
        <DiaryCover
          year={store.year}
          coverTheme={store.coverTheme}
          ownerName={store.ownerName}
          rsResult={store.rsResult}
          store={store}
          onChangeYear={(year) => setStore((prev) => ({ ...prev, year }))}
          onChangeCoverTheme={(coverTheme) =>
            setStore((prev) => ({ ...prev, coverTheme }))
          }
          onChangeOwnerName={(ownerName) =>
            setStore((prev) => ({ ...prev, ownerName }))
          }
          onImportStore={(next) => setStore(next)}
          onOpenDiary={() => setView('diary')}
          onRetakeRsTest={() => setView('rs-test')}
        />
      )}

      {view === 'diary' && (
        <DiarySpread
          store={store}
          activePage={activePage}
          onChangePage={setActivePage}
          onCloseToCover={() => setView('cover')}
          onChangeCoverTheme={(coverTheme) =>
            setStore((prev) => ({ ...prev, coverTheme }))
          }
          onUpdateStore={setStore}
        />
      )}

      <OfflineIndicator />
    </>
  );
}
