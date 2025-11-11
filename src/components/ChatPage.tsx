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

  const favorites: ItineraryItem[] = useMemo(() => [
    { id: 'fav-1', title: '도쿄 4박5일', dates: '5/20 - 5/24', country: 'JP' },
  ], [])

  const recommendations: ItineraryItem[] = useMemo(() => [
    { id: 'rec-1', title: '발리 5박6일', dates: '6/1 - 6/6', country: 'ID' },
    { id: 'rec-2', title: '타이페이 3박4일', dates: '6/15 - 6/18', country: 'TW' },
    { id: 'rec-3', title: '방콕 4박5일', dates: '7/1 - 7/5', country: 'TH' },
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
  const [menuOpen, setMenuOpen] = useState(false)

  function handleNewTrip() {
    resetConversation()
    resetScroll()
    setMenuOpen(false)
  }

  function handleShare() {
    // 공유하기 기능 (추후 구현)
    setMenuOpen(false)
  }

  function handleDelete() {
    // 삭제 기능 (추후 구현)
    setMenuOpen(false)
  }

  function handleScrollToBottom() {
    scrollToBottom()
  }

  return (
    <div className={`layout ${sidebarCollapsed ? 'is-collapsed' : ''} ${sidebarOpen ? 'is-sidebarOpen' : ''}`}>
      <aside className="layout__sidebar">
        <Sidebar
          items={itineraries}
          favorites={favorites}
          recommendations={recommendations}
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
          <div className="chat__menuContainer">
            <button 
              className="chat__menuButton" 
              aria-label="메뉴 열기"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="5" cy="12" r="1"></circle>
                <circle cx="12" cy="12" r="1"></circle>
                <circle cx="19" cy="12" r="1"></circle>
              </svg>
            </button>
            {menuOpen && (
              <div className="chat__dropdown">
                <button 
                  className="chat__dropdownItem"
                  onClick={handleShare}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3"></circle>
                    <circle cx="6" cy="12" r="3"></circle>
                    <circle cx="18" cy="19" r="3"></circle>
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                  </svg>
                  <span>공유하기</span>
                </button>
                <button 
                  className="chat__dropdownItem"
                  onClick={handleNewTrip}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                  <span>새 대화</span>
                </button>
                <button 
                  className="chat__dropdownItem chat__dropdownItem--danger"
                  onClick={handleDelete}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                  <span>삭제</span>
                </button>
              </div>
            )}
          </div>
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

