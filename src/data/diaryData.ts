import {
  BingoCell,
  CoverTheme,
  DayKey,
  DiaryStore,
  MonthBundle,
  RsQuestion,
  StickerDefinition,
  WeeklyPageData,
} from '../types/diary';

export const COVER_THEMES: CoverTheme[] = [
  {
    id: 'mint',
    name: '새싹 민트',
    hex: '#BBE1A4',
    rgb: [187, 225, 164],
    spineHex: '#8FB977',
    ribbonHex: '#E97F9C',
    borderHex: '#4A6E3A',
  },
  {
    id: 'butter',
    name: '버터 크림',
    hex: '#F6E7B4',
    rgb: [246, 231, 180],
    spineHex: '#D8BE6E',
    ribbonHex: '#7FB069',
    borderHex: '#8C7430',
  },
  {
    id: 'sky',
    name: '하늘 구름',
    hex: '#C4E2F6',
    rgb: [196, 226, 246],
    spineHex: '#7FB2D8',
    ribbonHex: '#F2B84B',
    borderHex: '#3E6E91',
  },
  {
    id: 'peach',
    name: '복숭아 꽃',
    hex: '#F7D2D6',
    rgb: [247, 210, 214],
    spineHex: '#DC99A1',
    ribbonHex: '#79A7D3',
    borderHex: '#944D57',
  },
  {
    id: 'lavender',
    name: '라벤더 미스트',
    hex: '#DFD4F3',
    rgb: [223, 212, 243],
    spineHex: '#AC99D1',
    ribbonHex: '#E88D9E',
    borderHex: '#5E4B85',
  },
  {
    id: 'oat',
    name: '오트밀 리넨',
    hex: '#E5DCCD',
    rgb: [229, 220, 205],
    spineHex: '#B8AA95',
    ribbonHex: '#7FB069',
    borderHex: '#695E4F',
  },
];

export const RS_QUESTIONS: RsQuestion[] = [
  {
    id: 1,
    category: '자기조절',
    text: '어려운 일이 생겨도 마음을 가라앉히고 차분히 해결 방법을 찾으려 한다.',
  },
  {
    id: 2,
    category: '자기조절',
    text: '예상치 못한 변화나 실수가 생겨도 금방 다시 마음의 균형을 잡는 편이다.',
  },
  {
    id: 3,
    category: '대인관계',
    text: '힘든 날에도 내 주변에 마음을 편히 나눌 수 있는 사람이 적어도 한 명은 있다.',
  },
  {
    id: 4,
    category: '긍정성',
    text: '지금 겪는 어려움이 영원히 계속되지는 않을 것이라고 믿는다.',
  },
  {
    id: 5,
    category: '자기조절',
    text: '나의 감정 상태를 잘 알아차리고, 왜 그런 기분이 드는지 이해할 수 있다.',
  },
  {
    id: 6,
    category: '긍정성',
    text: '실패하더라도 그 안에서 배울 점이나 다음 기회를 찾으려 노력한다.',
  },
  {
    id: 7,
    category: '자기조절',
    text: '스스로를 다그치기보다 지친 나 자신을 따뜻하게 다독여 줄 수 있다.',
  },
  {
    id: 8,
    category: '대인관계',
    text: '주변 사람들의 기분이나 입장을 이해하고 먼저 다가가 이야기하는 편이다.',
  },
  {
    id: 9,
    category: '긍정성',
    text: '바쁜 일상 속에서도 작은 일에 고마움이나 기쁨을 느낄 수 있는 여유가 있다.',
  },
  {
    id: 10,
    category: '대인관계',
    text: '도움이 필요할 때 혼자 끙끙대지 않고 믿을 수 있는 사람에게 도움을 청할 수 있다.',
  },
];

export const LIKERT_OPTIONS = [
  { value: 1, label: '전혀 그렇지 않다' },
  { value: 2, label: '그렇지 않다' },
  { value: 3, label: '보통이다' },
  { value: 4, label: '그렇다' },
  { value: 5, label: '매우 그렇다' },
];

export function getRsInterpretation(score: number) {
  if (score >= 42) {
    return {
      title: '단단하게 뿌리내린 마음의 숲',
      summary:
        '바람이 불어도 다시 고개를 드는 멋진 회복탄력성을 지니고 있어요. 이미 가지고 있는 마음의 근력을 1년 다이어리에 기록하며 더 다정하게 돌보아 주세요.',
      badge: '매우 탄탄함',
    };
  }
  if (score >= 33) {
    return {
      title: '건강하게 자라나는 마음의 새싹',
      summary:
        '어려움이 찾아와도 스스로를 다독이며 일어설 줄 아는 균형 잡힌 상태예요. 매일의 작은 칭찬과 감정 기록이 올 한 해 당신을 더욱 단단하게 만들어 줄 거예요.',
      badge: '안정적 성장',
    };
  }
  if (score >= 24) {
    return {
      title: '천천히 내 속도를 찾아가는 중',
      summary:
        '때로는 흔들리고 지칠 수 있지만, 충분히 다시 시작할 수 있는 힘이 안에 있어요. 리보와 함께 오늘의 작은 기쁨부터 하나씩 적어 보아요.',
      badge: '돌봄과 회복',
    };
  }
  return {
    title: '따뜻한 쉼표가 필요한 오늘',
    summary:
      '요즘 마음이 많이 지쳐 있었을지도 몰라요. 괜찮아요, 조금 쉬어가도 돼요. 이 1년 다이어리가 오늘의 나를 가장 다정하게 안아주는 쉼터가 되어줄게요.',
      badge: '다정한 휴식',
  };
}

export const DAILY_PROMPTS_POOL: string[] = [
  '오늘 나를 위한 칭찬 한가지는?',
  '오늘 가장 기억에 남는 것은?',
  '오늘 마음이 흔들렸을 때 나를 지켜준 생각은?',
  '오늘 나에게 가장 고마웠던 사람이나 순간은?',
  '오늘 내 기분을 날씨로 표현한다면?',
  '오늘 내가 해낸 작은 도전은 무엇인가요?',
  '지금 가장 편안하게 느껴지는 시간은 언제였나요?',
  '내일의 나에게 건네고 싶은 다정한 한마디는?',
  '오늘 나를 웃게 만든 소소한 일은?',
  '오늘 지쳤던 순간, 나는 어떻게 스스로를 달랬나요?',
  '이번 주에 내가 가장 소중히 지키고 싶은 마음은?',
  '오늘 새롭게 발견한 나의 좋은 모습은?',
  '오늘 하루 중 가장 감사했던 10분은?',
  '요즘 내 머릿속을 가장 기분 좋게 채우는 생각은?',
  '오늘 나에게 가장 필요했던 말은 무엇이었나요?',
  '작은 실수나 아쉬움이 있었다면 어떻게 다독여 줄까요?',
  '오늘 내 몸과 마음이 보내준 신호가 있었나요?',
  '최근 나를 응원해 준 고마운 한마디는?',
  '오늘 먹은 것 중 가장 기분 좋았던 음식이나 음료는?',
  '오늘 하루를 한 단어로 정리한다면?',
  '잠들기 전 내려놓고 싶은 걱정 한 가지는?',
  '내일 아침 눈을 떴을 때 기대되는 작은 일은?',
  '오늘 나답게 행동했다고 느낀 순간은 언제인가요?',
  '최근 내가 꾸준히 이어가고 있는 좋은 습관은?',
];

const ALL_STRENGTH_WORDS: string[] = [
  '다정함', '침착함', '끈기', '자기돌봄',
  '솔직함', '유머감각', '경청', '용기',
  '감사하기', '호기심', '유연함', '성실함',
  '배려심', '긍정성', '집중력', '회복력',
  '작은실행', '마음여유', '공감능력', '자기신뢰',
  '표현력', '책임감', '창의성', '낙관성',
  '존중하기', '인내심', '도전정신', '균형감각',
  '친절함', '관찰력', '포용력', '단단함',
  '희망찾기', '감정인식', '부드러움', '결단력',
  '나다운속도', '협력하기', '평정심', '온화함',
  '자율성', '응원하기', '버티는힘', '자기위로',
  '다시일어섬', '따뜻한시선', '꾸준함', '마음근육',
  '여백두기', '진심전하기', '지혜로움', '활기참',
  '믿어주기', '성찰하기', '기쁨발견', '온전한쉼',
];

function getStrengthsForMonthWeek(month: number, weekNumber: 1 | 2 | 3 | 4): string[] {
  const start = ((month - 1) * 7 + (weekNumber - 1) * 11) % ALL_STRENGTH_WORDS.length;
  const words: string[] = [];
  for (let i = 0; i < 16; i++) {
    words.push(ALL_STRENGTH_WORDS[(start + i * 3) % ALL_STRENGTH_WORDS.length]);
  }
  return words;
}

const MONTHLY_BINGO_PRESETS: string[][] = [
  [
    '새해 첫 산책하기', '나에게 칭찬 1개', '물 충분히 마시기',
    '고마운 일 적기', '깊게 심호흡 3번', '따뜻한 차 마시기',
    '일찍 잠자리에 들기', '좋아하는 노래 듣기', '안부 연락하기',
  ],
  [
    '15분 햇빛 쬐기', '나만의 작은 휴식', '스트레칭 5분',
    '오늘의 감사 3가지', '좋아하는 책 읽기', '따뜻한 말 건네기',
    '스마트폰 잠시 쉬기', '충분한 수면 취하기', '나를 다독여주기',
  ],
  [
    '봄바람 맞으며 걷기', '새 목표 하나 정하기', '물 5잔 마시기',
    '주변 정리 정돈하기', '웃을 일 찾기', '스스로 칭찬하기',
    '맛있는 한 끼 먹기', '감정 그래프 채우기', '여유로운 저녁 보내기',
  ],
];

function createDefaultBingo(month: number): BingoCell[] {
  const preset = MONTHLY_BINGO_PRESETS[(month - 1) % MONTHLY_BINGO_PRESETS.length];
  return preset.map((text) => ({ text, checked: false }));
}

export const STICKER_DEFINITIONS: StickerDefinition[] = [
  // Face sheet top row (4 stickers with speech bubbles)
  {
    id: 'face-rise',
    label: '넘어져도 다시 일어나면 돼!',
    category: 'resilience-face',
    sheet: 'face',
    crop: { x: 0.03, y: 0.17, w: 0.25, h: 0.39 },
  },
  {
    id: 'face-restart',
    label: '다시 시작할 힘이 있어!',
    category: 'resilience-face',
    sheet: 'face',
    crop: { x: 0.28, y: 0.17, w: 0.23, h: 0.39 },
  },
  {
    id: 'face-muscle',
    label: '마음의 근육을 키워요',
    category: 'resilience-face',
    sheet: 'face',
    crop: { x: 0.51, y: 0.17, w: 0.23, h: 0.39 },
  },
  {
    id: 'face-rest',
    label: '괜찮아, 조금 쉬어가도 돼',
    category: 'resilience-face',
    sheet: 'face',
    crop: { x: 0.74, y: 0.17, w: 0.23, h: 0.39 },
  },
  // Face sheet bottom row (5 emotion faces)
  {
    id: 'face-happy',
    label: '행복한 리보',
    category: 'emotion-face',
    sheet: 'face',
    crop: { x: 0.02, y: 0.66, w: 0.205, h: 0.29 },
  },
  {
    id: 'face-sad',
    label: '눈물나는 리보',
    category: 'emotion-face',
    sheet: 'face',
    crop: { x: 0.225, y: 0.66, w: 0.19, h: 0.29 },
  },
  {
    id: 'face-angry',
    label: '화난 리보',
    category: 'emotion-face',
    sheet: 'face',
    crop: { x: 0.415, y: 0.66, w: 0.185, h: 0.29 },
  },
  {
    id: 'face-worry',
    label: '걱정되는 리보',
    category: 'emotion-face',
    sheet: 'face',
    crop: { x: 0.60, y: 0.66, w: 0.195, h: 0.29 },
  },
  {
    id: 'face-calm',
    label: '평온한 리보',
    category: 'emotion-face',
    sheet: 'face',
    crop: { x: 0.795, y: 0.66, w: 0.19, h: 0.29 },
  },
  // Full-body sheet top row (4 resilience stickers)
  {
    id: 'full-rise',
    label: '넘어져도 다시 일어나면 돼! (전신)',
    category: 'resilience-full',
    sheet: 'full',
    crop: { x: 0.0, y: 0.0, w: 0.26, h: 0.50 },
  },
  {
    id: 'full-restart',
    label: '다시 시작할 힘이 있어! (전신)',
    category: 'resilience-full',
    sheet: 'full',
    crop: { x: 0.26, y: 0.0, w: 0.23, h: 0.50 },
  },
  {
    id: 'full-muscle',
    label: '마음의 근육을 키워요 (전신)',
    category: 'resilience-full',
    sheet: 'full',
    crop: { x: 0.49, y: 0.0, w: 0.26, h: 0.50 },
  },
  {
    id: 'full-rest',
    label: '괜찮아, 조금 쉬어가도 돼 (전신)',
    category: 'resilience-full',
    sheet: 'full',
    crop: { x: 0.75, y: 0.0, w: 0.25, h: 0.50 },
  },
  // Full-body sheet bottom row (5 emotion stickers)
  {
    id: 'full-excited',
    label: '신난다!',
    category: 'emotion-full',
    sheet: 'full',
    crop: { x: 0.0, y: 0.50, w: 0.21, h: 0.50 },
  },
  {
    id: 'full-gloomy',
    label: '우울해...',
    category: 'emotion-full',
    sheet: 'full',
    crop: { x: 0.21, y: 0.50, w: 0.19, h: 0.50 },
  },
  {
    id: 'full-angry',
    label: '화가 나!',
    category: 'emotion-full',
    sheet: 'full',
    crop: { x: 0.40, y: 0.50, w: 0.20, h: 0.50 },
  },
  {
    id: 'full-worried',
    label: '걱정돼...',
    category: 'emotion-full',
    sheet: 'full',
    crop: { x: 0.60, y: 0.50, w: 0.20, h: 0.50 },
  },
  {
    id: 'full-peaceful',
    label: '평온해~',
    category: 'emotion-full',
    sheet: 'full',
    crop: { x: 0.80, y: 0.50, w: 0.20, h: 0.50 },
  },
  // Washi tapes (5 decorative masking tapes)
  {
    id: 'washi-mint',
    label: '새싹 민트 체크 테이프',
    category: 'washi',
    washiStyle: { bg: '#D2ECC4', pattern: 'check', accent: '#93C47D' },
  },
  {
    id: 'washi-pink',
    label: '하트 핑크 테이프',
    category: 'washi',
    washiStyle: { bg: '#FADADD', pattern: 'hearts', accent: '#E88D9E' },
  },
  {
    id: 'washi-sky',
    label: '하늘 물방울 테이프',
    category: 'washi',
    washiStyle: { bg: '#D2E9FA', pattern: 'dots', accent: '#79B4E2' },
  },
  {
    id: 'washi-butter',
    label: '별빛 버터 테이프',
    category: 'washi',
    washiStyle: { bg: '#FCF0C2', pattern: 'stars', accent: '#EAB839' },
  },
  {
    id: 'washi-lavender',
    label: '라벤더 스트라이프 테이프',
    category: 'washi',
    washiStyle: { bg: '#E6DDF7', pattern: 'stripes', accent: '#B39DDB' },
  },
];

export function createDefaultWeek(
  month: number,
  weekNumber: 1 | 2 | 3 | 4
): WeeklyPageData {
  const dayKeys: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const days = {} as WeeklyPageData['days'];
  dayKeys.forEach((key, idx) => {
    const base =
      ((month - 1) * 13 + (weekNumber - 1) * 7 + idx * 3) %
      DAILY_PROMPTS_POOL.length;
    days[key] = {
      promptIndex1: base,
      promptIndex2: (base + 5) % DAILY_PROMPTS_POOL.length,
      answer1: '',
      answer2: '',
      freeNote: '',
    };
  });
  return {
    weekNumber,
    days,
    strengths: getStrengthsForMonthWeek(month, weekNumber).map((label) => ({
      label,
      checked: false,
    })),
  };
}

export function createMonthBundle(month: number): MonthBundle {
  return {
    month,
    monthly: {
      month,
      calendarNotes: {},
      emotionGraph: {},
      clouds: {
        wellDone: '',
        hardest: '',
        happiest: '',
        recent: '',
      },
      bingo: createDefaultBingo(month),
    },
    weeks: {
      week1: createDefaultWeek(month, 1),
      week2: createDefaultWeek(month, 2),
      week3: createDefaultWeek(month, 3),
      week4: createDefaultWeek(month, 4),
    },
    memo: {
      leftTitle: `${month}월의 마음 메모`,
      leftText: '',
      rightTitle: `${month}월, 나에게 건네는 응원`,
      rightText: '',
    },
  };
}

export function createInitialDiaryStore(year = 2026): DiaryStore {
  const months: Record<number, MonthBundle> = {};
  for (let m = 1; m <= 12; m++) {
    months[m] = createMonthBundle(m);
  }
  const currentMonth = new Date().getMonth() + 1;

  return {
    year,
    selectedMonth: currentMonth,
    rsResult: null,
    coverTheme: 'mint',
    ownerName: '나의 1년 리보 다이어리',
    months,
    stickers: [],
  };
}
