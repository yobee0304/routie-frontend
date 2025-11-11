import { useEffect, useMemo, useRef, useState } from 'react'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'
import Sidebar, { ItineraryItem } from './Sidebar'
import { useChatFlow } from '../features/chat/hooks/useChatFlow'
import { useChatScroll } from '../features/chat/hooks/useChatScroll'
import { MenuIcon, ShareIcon, PlusIcon, TrashIcon, ScrollDownIcon } from './icons'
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
  const [isAssistantTyping, setIsAssistantTyping] = useState(() => {
    const lastMessage = messages[messages.length - 1]
    return lastMessage?.role === 'assistant'
  })
  const menuRef = useRef<HTMLDivElement | null>(null)

  function handleNewTrip() {
    resetConversation()
    resetScroll()
    setMenuOpen(false)
    setIsAssistantTyping(true)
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

  function handleSendMessage(text: string) {
    setIsAssistantTyping(true)
    sendUserMessage(text)
  }

  function handleSelectCity(option: string) {
    setIsAssistantTyping(true)
    selectCity(option)
  }

  function handleSelectFlight(id: string) {
    setIsAssistantTyping(true)
    selectFlight(id)
  }

  useEffect(() => {
    if (!menuOpen) {
      return
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (!menuRef.current) return
      if (menuRef.current.contains(event.target as Node)) return
      setMenuOpen(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  useEffect(() => {
    const lastMessage = messages[messages.length - 1]
    if (lastMessage?.role === 'assistant') {
      setIsAssistantTyping(true)
    }
  }, [messages])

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
          <div className="chat__menuContainer" ref={menuRef}>
            <button 
              className="chat__menuButton" 
              aria-label="메뉴 열기"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <MenuIcon size={20} />
            </button>
            {menuOpen && (
              <div className="chat__dropdown">
                <button 
                  className="chat__dropdownItem"
                  onClick={handleShare}
                >
                  <ShareIcon size={16} />
                  <span>공유하기</span>
                </button>
                <button 
                  className="chat__dropdownItem"
                  onClick={handleNewTrip}
                >
                  <PlusIcon size={16} />
                  <span>새 대화</span>
                </button>
                <button 
                  className="chat__dropdownItem chat__dropdownItem--danger"
                  onClick={handleDelete}
                >
                  <TrashIcon size={16} />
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
                onOptionSelect={handleSelectCity}
                onFlightSelect={handleSelectFlight}
                onTypingChange={m.role === 'assistant' ? setIsAssistantTyping : undefined}
              />
            ))}
          </ul>
        </main>

        <footer className="chat__footer">
          <ChatInput onSend={handleSendMessage} isSendDisabled={isAssistantTyping} />
        </footer>

        {showScrollToBottom && (
          <button
            className="chat__scrollToBottom"
            onClick={handleScrollToBottom}
            aria-label="최하단으로 이동"
          >
            <ScrollDownIcon size={20} />
          </button>
        )}
      </div>

      {sidebarOpen && (
        <div className="chat__overlay" onClick={() => setSidebarOpen(false)} aria-hidden />
      )}
    </div>
  )
}

