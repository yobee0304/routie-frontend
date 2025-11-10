import React, { useMemo, useRef, useState, useEffect } from 'react'
import { ChatMessage } from './ChatMessage'
import { ChatInput, ChatInputRef } from './ChatInput'
import Sidebar, { ItineraryItem } from './Sidebar'
import '../chat.css'

type Role = 'user' | 'assistant'

interface FlightOption {
  id: string
  airline: string
  departure: string
  return: string
  price: string
}

interface Message {
  id: string
  role: Role
  content: string
  createdAt: number
  options?: string[] // 도시 선택 버튼 옵션
  flightOptions?: FlightOption[] // 비행편 선택 옵션
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    // @ts-expect-error modern browser API
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export default function ChatPage(): JSX.Element {
  const initialMessages = useMemo<Message[]>(() => [
    {
      id: generateId(),
      role: 'assistant',
      content: '안녕하세요! Routie 입니다. ✈️\n어디로 떠나고 싶으신가요?',
      createdAt: Date.now(),
    },
  ], [])

  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const listRef = useRef<HTMLDivElement | null>(null)
  const prevScrollHeightRef = useRef<number>(0)
  const resizeObserverRef = useRef<ResizeObserver | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const inputRef = useRef<ChatInputRef | null>(null)
  const [currentStep, setCurrentStep] = useState<'country' | 'city' | 'days' | 'flight' | 'notes' | 'result'>('country')
  const [selectedCity, setSelectedCity] = useState<string>('')
  const [selectedDays, setSelectedDays] = useState<string>('')
  const [isUserScrolling, setIsUserScrolling] = useState(false)
  const [showScrollToBottom, setShowScrollToBottom] = useState(false)
  const scrollTimeoutRef = useRef<number | null>(null)

  const itineraries: ItineraryItem[] = useMemo(() => [
    { id: 'it-1', title: '오사카 3박4일', dates: '4/12 - 4/15', country: 'JP' },
    { id: 'it-2', title: '제주 한달살기', dates: '5/1 - 5/31', country: 'KR' },
    { id: 'it-3', title: '파리·런던 7일', dates: '6/10 - 6/16', country: 'FR' },
  ], [])

  // 사용자 스크롤 감지 및 자동 스크롤 제어
  useEffect(() => {
    const el = listRef.current
    if (!el) return

    // 초기 scrollHeight 저장
    if (prevScrollHeightRef.current === 0) {
      prevScrollHeightRef.current = el.scrollHeight
    }

    let lastScrollTop = el.scrollTop
    let scrollTimeout: number | null = null
    let wheelTimeout: number | null = null

    const checkIfAtBottom = () => {
      const scrollHeight = el.scrollHeight
      const scrollTop = el.scrollTop
      const clientHeight = el.clientHeight

      const distanceFromBottom = scrollHeight - scrollTop - clientHeight
      return distanceFromBottom <= 50
    }

    const handleScroll = () => {
      const currentScrollTop = el.scrollTop
      const isAtBottom = checkIfAtBottom()
      
      // 최하단에 도달했을 때 즉시 버튼 숨기기
      if (isAtBottom) {
        setShowScrollToBottom(false)
      }
      
      // 스크롤 방향 감지
      if (currentScrollTop < lastScrollTop) {
        // 위로 스크롤 - 자동 스크롤 중단 및 버튼 표시 (최하단이 아닐 때만)
        if (!isAtBottom) {
          setIsUserScrolling(true)
          setShowScrollToBottom(true)
        }
        if (scrollTimeout) {
          clearTimeout(scrollTimeout)
          scrollTimeout = null
        }
        if (wheelTimeout) {
          clearTimeout(wheelTimeout)
          wheelTimeout = null
        }
      } else if (currentScrollTop > lastScrollTop && isAtBottom) {
        // 아래로 스크롤하고 최하단에 도달 - 스크롤이 완전히 멈춘 후에만 자동 스크롤 재개
        if (scrollTimeout) {
          clearTimeout(scrollTimeout)
        }
        // 스크롤이 완전히 멈춘 후에만 자동 스크롤 재개 (더 긴 딜레이)
        scrollTimeout = window.setTimeout(() => {
          if (checkIfAtBottom() && !wheelTimeout) {
            setIsUserScrolling(false)
          }
          scrollTimeout = null
        }, 300)
      }
      
      lastScrollTop = currentScrollTop
    }

    // wheel 이벤트로 사용자 스크롤 의도 감지
    const handleWheel = (e: WheelEvent) => {
      // 사용자가 스크롤을 조작 중이면 자동 스크롤 완전히 중단
      setIsUserScrolling(true)
      
      if (scrollTimeout) {
        clearTimeout(scrollTimeout)
        scrollTimeout = null
      }
      if (wheelTimeout) {
        clearTimeout(wheelTimeout)
      }
      
      // 위로 스크롤한 경우에는 자동 스크롤을 재개하지 않음 및 버튼 표시
      if (e.deltaY < 0) {
        setShowScrollToBottom(true)
        return
      }
      
      // 아래로 스크롤한 경우에만 wheel 이벤트가 멈춘 후 자동 스크롤 재개
      wheelTimeout = window.setTimeout(() => {
        wheelTimeout = null
        // 스크롤이 멈춘 후 최하단에 있으면 자동 스크롤 재개 및 버튼 숨기기
        if (checkIfAtBottom()) {
          setShowScrollToBottom(false)
          scrollTimeout = window.setTimeout(() => {
            if (checkIfAtBottom() && !wheelTimeout) {
              setIsUserScrolling(false)
            }
            scrollTimeout = null
          }, 300)
        }
      }, 500) // wheel 이벤트가 멈춘 후 500ms 대기
    }

    el.addEventListener('scroll', handleScroll, { passive: true })
    el.addEventListener('wheel', handleWheel, { passive: true })
    
    return () => {
      el.removeEventListener('scroll', handleScroll)
      el.removeEventListener('wheel', handleWheel)
      if (scrollTimeout) {
        clearTimeout(scrollTimeout)
      }
      if (wheelTimeout) {
        clearTimeout(wheelTimeout)
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [messages])

  // 새 메시지가 추가될 때 자동 스크롤
  useEffect(() => {
    const el = listRef.current
    if (!el) return
    
    // DOM 업데이트를 기다리기 위해 requestAnimationFrame 사용
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const currentScrollHeight = el.scrollHeight
        const distanceFromBottom = currentScrollHeight - el.scrollTop - el.clientHeight
        
        // 새 메시지가 추가되어 scrollHeight가 증가했는지 확인
        const isNewMessageAdded = currentScrollHeight > prevScrollHeightRef.current
        
        if (isNewMessageAdded) {
          // 새 메시지가 추가되었을 때
          if (!isUserScrolling) {
            // 사용자가 스크롤을 조작하지 않았으면 무조건 최하단으로 이동
            el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
          } else {
            // 사용자가 스크롤을 조작 중이었지만, 최하단 근처에 있으면 자동 스크롤
            if (distanceFromBottom < 100) {
              el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
            }
          }
        }
        
        prevScrollHeightRef.current = currentScrollHeight
      })
    })
  }, [messages, isUserScrolling])

  // 타이핑 애니메이션 중에도 스크롤이 따라가도록 주기적으로 체크 (사용자가 맨 아래에 있을 때만)
  useEffect(() => {
    if (isUserScrolling) return

    let lastScrollHeight = 0
    const scrollInterval = setInterval(() => {
      const el = listRef.current
      if (!el) return
      
      const currentScrollHeight = el.scrollHeight
      const distanceFromBottom = currentScrollHeight - el.scrollTop - el.clientHeight
      
      // 높이가 변했거나 최하단 근처에 있으면 스크롤
      const heightChanged = currentScrollHeight !== lastScrollHeight
      if (heightChanged || distanceFromBottom < 100) {
        if (distanceFromBottom < 100 || heightChanged) {
          el.scrollTo({ top: currentScrollHeight, behavior: 'auto' })
        }
      }
      
      lastScrollHeight = currentScrollHeight
    }, 50)

    return () => clearInterval(scrollInterval)
  }, [messages, isUserScrolling])

  // 메시지 옵션/버튼 등으로 높이가 변할 때 자동으로 최하단 유지
  useEffect(() => {
    const el = listRef.current
    if (!el || typeof ResizeObserver === 'undefined') {
      return
    }

    // 기존 옵저버가 있다면 정리
    resizeObserverRef.current?.disconnect()

    const observer = new ResizeObserver(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const container = listRef.current
          if (!container) return

          const currentScrollHeight = container.scrollHeight
          const distanceFromBottom = currentScrollHeight - container.scrollTop - container.clientHeight
          const hasExpanded = currentScrollHeight > prevScrollHeightRef.current

          if (hasExpanded) {
            if (!isUserScrolling) {
              // 사용자가 스크롤을 조작하지 않았으면 무조건 최하단으로 이동
              container.scrollTo({ top: currentScrollHeight, behavior: 'smooth' })
            } else if (distanceFromBottom < 120) {
              // 사용자가 스크롤 중이었지만 최하단 근처에 있으면 자동 스크롤
              container.scrollTo({ top: currentScrollHeight, behavior: 'smooth' })
            }
          }

          prevScrollHeightRef.current = currentScrollHeight
        })
      })
    })

    // 컨테이너와 모든 메시지 요소를 관찰
    observer.observe(el)
    const messageElements = el.querySelectorAll('.msg')
    messageElements.forEach((msgEl) => {
      observer.observe(msgEl)
    })

    resizeObserverRef.current = observer

    return () => {
      observer.disconnect()
      if (resizeObserverRef.current === observer) {
        resizeObserverRef.current = null
      }
    }
  }, [messages, isUserScrolling])

  function handleSend(text: string) {
    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: text,
      createdAt: Date.now(),
    }
    setMessages((prev) => [...prev, userMsg])

    // "일본" 키워드 감지 (이미 선택된 도시가 아닌 경우에만)
    const isCitySelected = ['도쿄', '오사카', '삿포로'].includes(text.trim())
    if (text.includes('일본') && !isCitySelected) {
      setCurrentStep('city')
      window.setTimeout(() => {
        const botMsg: Message = {
          id: generateId(),
          role: 'assistant',
          content: '🇯🇵 일본으로 떠나고 싶으시군요!\n일본에는 다음과 같은 도시들을 추천드립니다.\n원하는 곳이 있으신가요?',
          createdAt: Date.now(),
          options: ['도쿄', '오사카', '삿포로'],
        }
        setMessages((prev) => [...prev, botMsg])
      }, 500)
    } else if (text.trim() === '도쿄' || text.trim() === '오사카' || text.trim() === '삿포로') {
      // 도시 선택 시 일수 확인
      const cityName = text.trim()
      const days = cityName === '도쿄' ? '4일' : cityName === '오사카' ? '3일' : '5일'
      setSelectedCity(cityName)
      setSelectedDays(days)
      setCurrentStep('days')
      window.setTimeout(() => {
        const botMsg: Message = {
          id: generateId(),
          role: 'assistant',
          content: `사람들은 보통 ${cityName}를\n**${days}** 정도 여행해요.\n${days}로 여행 일정 추천해드릴까요?`,
          createdAt: Date.now(),
        }
        setMessages((prev) => [...prev, botMsg])
      }, 500)
    } else if (currentStep === 'days' && isPositiveResponse(text)) {
      // 일수 확인 후 긍정 응답 시 비행편 옵션 제공
      setCurrentStep('flight')
      window.setTimeout(() => {
        const flightOptions: FlightOption[] = [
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
        const botMsg: Message = {
          id: generateId(),
          role: 'assistant',
          content: `${selectedDays} 여행에 맞는 왕복 비행편을 추천해드릴게요.\n원하시는 비행편을 선택해주세요.`,
          createdAt: Date.now(),
          flightOptions: flightOptions,
        }
        setMessages((prev) => [...prev, botMsg])
      }, 500)
    } else if (currentStep === 'notes') {
      // 참고사항 입력 후 최종 일정 표시
      setCurrentStep('result')
      window.setTimeout(() => {
        const itineraryContent = generateItinerary(selectedCity, selectedDays)
        const botMsg: Message = {
          id: generateId(),
          role: 'assistant',
          content: itineraryContent,
          createdAt: Date.now(),
        }
        setMessages((prev) => [...prev, botMsg])
      }, 500)
    } else {
      // 일반 응답
      const replyText = generateAssistantReply(text)
      window.setTimeout(() => {
        const botMsg: Message = {
          id: generateId(),
          role: 'assistant',
          content: replyText,
          createdAt: Date.now(),
        }
        setMessages((prev) => [...prev, botMsg])
      }, 500)
    }
  }

  function handleCitySelect(city: string) {
    // 자동으로 전송만 수행 (입력창에 설정하지 않음)
    handleSend(city)
  }

  function handleFlightSelect(flightId: string) {
    // 비행편 선택 처리
    const selectedFlight = messages
      .flatMap(m => m.flightOptions || [])
      .find(f => f.id === flightId)
    
    if (selectedFlight) {
      const userMsg: Message = {
        id: generateId(),
        role: 'user',
        content: `${selectedFlight.airline} 선택`,
        createdAt: Date.now(),
      }
      setMessages((prev) => [...prev, userMsg])
      
      setCurrentStep('notes')
      window.setTimeout(() => {
        const botMsg: Message = {
          id: generateId(),
          role: 'assistant',
          content: `${selectedFlight.airline} 비행편을 선택하셨네요!\n기타 참고사항이 있으시면 알려주세요. (예: 예산, 선호하는 숙소 타입, 특별히 가고 싶은 곳 등)`,
          createdAt: Date.now(),
        }
        setMessages((prev) => [...prev, botMsg])
      }, 500)
    }
  }

  function isPositiveResponse(text: string): boolean {
    const positiveKeywords = ['예', '네', '좋아', '좋아요', '좋아해', '좋습니다', '좋아요', 'ok', 'okay', 'yes', 'y', 'ㅇ', 'ㅇㅇ']
    return positiveKeywords.some(keyword => text.trim().toLowerCase().includes(keyword.toLowerCase()))
  }

  function handleNewTrip() {
    // 메시지 ID를 새로 생성하여 컴포넌트 재마운트 강제
    const newInitialMessages = initialMessages.map(msg => ({
      ...msg,
      id: generateId(),
    }))
    setMessages(newInitialMessages)
    setCurrentStep('country')
    setSelectedCity('')
    setSelectedDays('')
    setShowScrollToBottom(false)
    // 스크롤을 맨 위로 이동
    if (listRef.current) {
      listRef.current.scrollTop = 0
    }
  }

  function handleScrollToBottom() {
    const el = listRef.current
    if (!el) return
    
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    setIsUserScrolling(false)
    setShowScrollToBottom(false)
  }

  function generateItinerary(city: string, days: string): string {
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
    // 다른 도시/일수 조합은 추후 확장 가능
    return `${city} ${days} 여행 일정을 준비 중입니다.`
  }

  return (
    <div className={`layout ${sidebarCollapsed ? 'is-collapsed' : ''} ${sidebarOpen ? 'is-sidebarOpen' : ''}`}>
      <aside className="layout__sidebar">
        <Sidebar
          items={itineraries}
          onSelect={() => {}}
          user={{ name: '홍길동', email: 'hong@example.com' }}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        />
      </aside>

      <div className="chat">
        <header className="chat__header">
          {/* 사이드바 접기 버튼은 사이드바 내부로 이동 */}
          <div className="chat__brand">
            <span className="chat__title">새 여행</span>
          </div>
          <div className="chat__spacer" />
          <button 
            className="chat__newTrip" 
            aria-label="새 여행 만들기"
            onClick={handleNewTrip}
          >
            새 여행
          </button>
          <button
            className="chat__menu chat__menu--mobile"
            aria-label="모바일 사이드바 열기"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>
        </header>

        <main className="chat__main" ref={listRef}>
          <ul className="chat__list">
            {messages.map((m) => (
              <ChatMessage 
                key={m.id} 
                role={m.role} 
                content={m.content}
                options={m.options}
                flightOptions={m.flightOptions}
                onOptionSelect={handleCitySelect}
                onFlightSelect={handleFlightSelect}
              />
            ))}
          </ul>
        </main>

        <footer className="chat__footer">
          <ChatInput onSend={handleSend} ref={inputRef} />
        </footer>

        {showScrollToBottom && (
          <button
            className="chat__scrollToBottom"
            onClick={handleScrollToBottom}
            aria-label="최하단으로 이동"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14"></path>
              <path d="M19 12l-7 7-7-7"></path>
            </svg>
          </button>
        )}
      </div>

      {sidebarOpen && (
        <div className="chat__overlay" onClick={() => setSidebarOpen(false)} aria-hidden />
      )}
    </div>
  )
}

function generateAssistantReply(userText: string): string {
  if (userText.length < 2) {
    return '여행지를 알려주시면 기간/예산에 맞춰 일정과 추천 코스를 제안해 드릴게요.'
  }
  return `알겠습니다. "${userText}" 기준으로 일정, 항공, 숙소, 볼거리까지 추천해 드릴게요. 예산/기간을 함께 알려주시면 더 정확해져요!`
}

