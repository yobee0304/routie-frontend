import { ChatMessageData, ChatStep, FlightOption } from '../types'
import { generateId } from '../utils'

interface EngineState {
  step: ChatStep
  selectedCity: string
  selectedDays: string
}

interface EngineResponse {
  message: ChatMessageData | null
  nextStep?: ChatStep
  selectedCity?: string
  selectedDays?: string
  delayMs?: number
}

interface FlightSelectionResponse {
  message: ChatMessageData | null
  nextStep?: ChatStep
  delayMs?: number
}

const INITIAL_MESSAGE_CONTENT = '안녕하세요! Routie 입니다. ✈️\n어디로 떠나고 싶으신가요?'

const CITY_OPTIONS = ['도쿄', '오사카', '삿포로'] as const

const DEFAULT_FLIGHT_OPTIONS: FlightOption[] = [
  {
    id: 'flight-1',
    airline: '대한항공',
    departure: '4/12 09:00 ICN → 4/12 12:30 NRT',
    return: '4/15 14:00 NRT → 4/15 17:30 ICN',
    price: '₩450,000',
  },
  {
    id: 'flight-2',
    airline: '아시아나항공',
    departure: '4/12 11:00 ICN → 4/12 14:20 NRT',
    return: '4/15 16:00 NRT → 4/15 19:20 ICN',
    price: '₩420,000',
  },
  {
    id: 'flight-3',
    airline: '제주항공',
    departure: '4/12 08:30 ICN → 4/12 11:50 NRT',
    return: '4/15 15:30 NRT → 4/15 18:50 ICN',
    price: '₩380,000',
  },
]

const CITY_DAYS_MAP: Record<string, string> = {
  도쿄: '4일',
  오사카: '3일',
  삿포로: '5일',
}

const POSITIVE_KEYWORDS = ['예', '네', '좋아', '좋아요', '좋아해', '좋습니다', 'ok', 'okay', 'yes', 'y', 'ㅇ', 'ㅇㅇ']

export function createInitialMessages(): ChatMessageData[] {
  return [
    {
      id: generateId(),
      role: 'assistant',
      content: INITIAL_MESSAGE_CONTENT,
      createdAt: Date.now(),
    },
  ]
}

export async function resolveUserMessage(input: string, state: EngineState): Promise<EngineResponse> {
  const trimmed = input.trim()
  if (!trimmed) {
    return { message: null }
  }

  if (trimmed.includes('일본') && !CITY_OPTIONS.includes(trimmed as any)) {
    return {
      message: {
        id: generateId(),
        role: 'assistant',
        content: '🇯🇵 일본으로 떠나고 싶으시군요!\n일본에는 다음과 같은 도시들을 추천드립니다.\n원하는 곳이 있으신가요?',
        createdAt: Date.now(),
        options: [...CITY_OPTIONS],
      },
      nextStep: 'city',
      delayMs: 500,
    }
  }

  if (CITY_OPTIONS.includes(trimmed as any)) {
    const cityName = trimmed
    const days = CITY_DAYS_MAP[cityName] ?? '3일'

    return {
      message: {
        id: generateId(),
        role: 'assistant',
        content: `사람들은 보통 ${cityName}를\n**${days}** 정도 여행해요.\n${days}로 여행 일정 추천해드릴까요?`,
        createdAt: Date.now(),
      },
      nextStep: 'days',
      selectedCity: cityName,
      selectedDays: days,
      delayMs: 500,
    }
  }

  if (state.step === 'days' && isPositiveResponse(trimmed)) {
    return {
      message: {
        id: generateId(),
        role: 'assistant',
        content: `${state.selectedDays} 여행에 맞는 왕복 비행편을 추천해드릴게요.\n원하시는 비행편을 선택해주세요.`,
        createdAt: Date.now(),
        flightOptions: DEFAULT_FLIGHT_OPTIONS,
      },
      nextStep: 'flight',
      delayMs: 500,
    }
  }

  if (state.step === 'notes') {
    return {
      message: {
        id: generateId(),
        role: 'assistant',
        content: buildItinerary(state.selectedCity, state.selectedDays),
        createdAt: Date.now(),
      },
      nextStep: 'result',
      delayMs: 500,
    }
  }

  const fallbackContent = generateFallbackReply(trimmed)
  return {
    message: {
      id: generateId(),
      role: 'assistant',
      content: fallbackContent,
      createdAt: Date.now(),
    },
    delayMs: 500,
  }
}

export async function resolveFlightSelection(flightId: string): Promise<FlightSelectionResponse> {
  const selectedFlight = DEFAULT_FLIGHT_OPTIONS.find((flight) => flight.id === flightId)
  if (!selectedFlight) {
    return { message: null }
  }

  return {
    message: {
      id: generateId(),
      role: 'assistant',
      content: `${selectedFlight.airline} 비행편을 선택하셨네요!\n기타 참고사항이 있으시면 알려주세요. (예: 예산, 선호하는 숙소 타입, 특별히 가고 싶은 곳 등)`,
      createdAt: Date.now(),
    },
    nextStep: 'notes',
    delayMs: 500,
  }
}

export function getFlightOptions(): FlightOption[] {
  return DEFAULT_FLIGHT_OPTIONS
}

function isPositiveResponse(text: string): boolean {
  return POSITIVE_KEYWORDS.some((keyword) => text.toLowerCase().includes(keyword.toLowerCase()))
}

function generateFallbackReply(userText: string): string {
  if (userText.length < 2) {
    return '여행지를 알려주시면 기간/예산에 맞춰 일정과 추천 코스를 제안해 드릴게요.'
  }
  return `알겠습니다. "${userText}" 기준으로 일정, 항공, 숙소, 볼거리까지 추천해 드릴게요. 예산/기간을 함께 알려주시면 더 정확해져요!`
}

function buildItinerary(city: string, days: string): string {
  if (city === '도쿄' && days === '4일') {
    return `완벽한 ${city} ${days} 여행 일정을 준비해드렸어요! ✈️

아래 일정을 참고하시면 ${city}의 핵심 명소와 맛집을 모두 경험하실 수 있어요.
각 날짜별로 추천하는 코스와 식당 정보도 포함되어 있으니 참고해주세요.

DAY 1 | 시부야 · 하라주쿠 · 오모테산도
✈️ 오전: 도착 후 호텔 체크인 (시부야, 신주쿠 근처 추천)
🍱 점심: 우오타미 / 이치란 라멘 등 간단히
🚶‍♀️ 시부야 스크램블 교차로 & 하치코 동상
🛍 하라주쿠 다케시타도리 쇼핑 (패션, 소품)
☕ 오모테산도 카페거리 산책 (Blue Bottle, Koffee Mameya 등)
🍣 저녁: 스시잔마이 시부야점 / 이자카야

DAY 2 | 아사쿠사 · 스카이트리 · 우에노
🍡 아침: 호텔 조식 or 카페
🏮 아사쿠사 센소지, 나카미세 거리 구경
🍱 점심: 덴푸라 다이코쿠야 or 스키야
🌆 도쿄 스카이트리 전망대 or 소라마치 쇼핑몰
🌸 우에노 공원, 아메요코 시장 산책
🍲 저녁: 몬자야키 (츠키시마 거리 추천)

DAY 3 | 긴자 · 도쿄역 · 오다이바
☕ 아침: 긴자 카페 (기야테이 등)
🛍 긴자 거리 쇼핑 (유니클로 글로벌 플래그십, MUJI, 백화점)
🍱 점심: 규카츠 모토무라 or 미도리스시
🚄 도쿄역 마루노우치 주변 산책 (도쿄역 브릭 건물, KITTE 옥상)
🌉 오후: 오다이바 이동 → 팀랩 플래닛 / 다이버시티 건담
🌅 저녁: 오다이바 바다 전망 식사 (Aqua City 등)

DAY 4 | 디즈니 or 요코하마 (선택형 근교 일정)
🎢 선택 A: 도쿄 디즈니랜드 / 디즈니씨 종일
미리 앱으로 예약 / 입장권 준비 필수
🌇 선택 B: 요코하마 미나토미라이·차이나타운 당일치기
레드브릭 창고 → 코스모월드 관람차 → 차이나타운
✈️ 저녁: 공항으로 이동 (나리타/하네다)

이 일정으로 ${city} 여행을 즐기시길 바라요! 추가로 궁금한 점이나 수정하고 싶은 부분이 있으시면 언제든 말씀해주세요. 🎉`
  }

  return `${city} ${days} 여행 일정을 준비 중입니다.`
}
