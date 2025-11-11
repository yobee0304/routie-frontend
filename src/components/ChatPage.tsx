import { useMemo, useState } from 'react'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'
import Sidebar, { ItineraryItem } from './Sidebar'
import { useChatFlow } from '../features/chat/hooks/useChatFlow'
import { useChatScroll } from '../features/chat/hooks/useChatScroll'
import '../chat.css'

export default function ChatPage(): JSX.Element {
  const itineraries: ItineraryItem[] = useMemo(() => [
    { id: 'it-1', title: '오사카 3박4일', dates: '4/12 - 4/15', country: 'JP' },
    { id: 'it-2', title: '제주 한달살기', dates: '5/1 - 5/31', country: 'KR' },
    { id: 'it-3', title: '파리·런던 7일', dates: '6/10 - 6/16', country: 'FR' },
  ], [])

  const {
    messages,
    sendUserMessage,
    selectCity,
    selectFlight,
    resetConversation,
  } = useChatFlow()

  const {
    containerRef,
    showScrollToBottom,
    scrollToBottom,
    resetScroll,
  } = useChatScroll({ messages })

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  function handleNewTrip() {
    resetConversation()
    resetScroll()
  }

  function handleScrollToBottom() {
    scrollToBottom()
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

        <main className="chat__main" ref={containerRef}>
          <ul className="chat__list">
            {messages.map((m) => (
              <ChatMessage 
                key={m.id} 
                role={m.role} 
                content={m.content}
                options={m.options}
                flightOptions={m.flightOptions}
                onOptionSelect={selectCity}
                onFlightSelect={selectFlight}
              />
            ))}
          </ul>
        </main>

        <footer className="chat__footer">
          <ChatInput onSend={sendUserMessage} />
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

