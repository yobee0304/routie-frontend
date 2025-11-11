import React, { useState } from 'react'

export interface ItineraryItem {
  id: string
  title: string
  dates: string
  country?: string
}

export interface SidebarProps {
  items: ItineraryItem[]
  favorites?: ItineraryItem[]
  recommendations?: ItineraryItem[]
  onSelect: (id: string) => void
  user?: { name: string; email: string }
  collapsed?: boolean
  onToggleCollapse?: () => void
}

function getCountryFlag(country: string): string {
  const flags: Record<string, string> = {
    JP: '🇯🇵',
    KR: '🇰🇷',
    FR: '🇫🇷',
    GB: '🇬🇧',
    ID: '🇮🇩',
    TW: '🇹🇼',
    TH: '🇹🇭',
  }
  return flags[country] || flags.KR
}

export default function Sidebar({ items, favorites = [], recommendations = [], onSelect, user, collapsed, onToggleCollapse }: SidebarProps): JSX.Element {
  const [isTripsExpanded, setIsTripsExpanded] = useState(true)
  const [isFavoritesExpanded, setIsFavoritesExpanded] = useState(false)
  const [isRecommendationsExpanded, setIsRecommendationsExpanded] = useState(false)

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`} aria-label="여행 일정 목록">
      <div className="sidebar__header">
        <div className="sidebar__brand">
          {collapsed ? (
            <button 
              className="sidebar__logoButton" 
              onClick={onToggleCollapse}
              aria-label="사이드바 펼치기"
            >
              <img className="sidebar__logo" src="/logo-mark.svg?v=4" alt="Routie 로고" width={28} height={28} />
            </button>
          ) : (
            <img className="sidebar__logoWithText" src="/logo-with-text.svg" alt="Routie" height={32} />
          )}
        </div>
        {!collapsed && (
          <button
            className="sidebar__collapse"
            onClick={onToggleCollapse}
            aria-label="사이드바 접기"
          >
            <img
              src="/icon-collapse.svg"
              alt="접기"
              width={20}
              height={20}
            />
          </button>
        )}
      </div>

      <div className="sidebar__content">
        <div className="sidebar__section">
          <button 
            className="sidebar__sectionTitle"
            onClick={() => setIsTripsExpanded(!isTripsExpanded)}
            aria-label={`내 여행 ${isTripsExpanded ? '접기' : '펼치기'}`}
            aria-expanded={isTripsExpanded}
          >
            <span className="sidebar__sectionIcon" aria-hidden>✈️</span>
            <span>내 여행</span>
            <svg 
              className={`sidebar__sectionChevron ${isTripsExpanded ? 'sidebar__sectionChevron--expanded' : ''}`}
              width="16" 
              height="16" 
              viewBox="0 0 24 24" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <polyline points="6 9 12 15 18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          {isTripsExpanded && (
            <ul className="sidebar__list">
              {items.map((it) => (
                <li key={it.id}>
                  <button 
                    className="sidebar__item" 
                    onClick={() => onSelect(it.id)}
                    aria-label={`${it.title} 열기`}
                  >
                    <span className="sidebar__itemIcon" aria-hidden>{getCountryFlag(it.country || 'KR')}</span>
                    <div className="sidebar__itemContent">
                      <span className="sidebar__itemTitle">{it.title}</span>
                      <span className="sidebar__itemDates">{it.dates}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="sidebar__section">
          <button 
            className="sidebar__sectionTitle"
            onClick={() => setIsFavoritesExpanded(!isFavoritesExpanded)}
            aria-label={`즐겨찾기 ${isFavoritesExpanded ? '접기' : '펼치기'}`}
            aria-expanded={isFavoritesExpanded}
          >
            <span className="sidebar__sectionIcon" aria-hidden>⭐</span>
            <span>즐겨찾기</span>
            <svg 
              className={`sidebar__sectionChevron ${isFavoritesExpanded ? 'sidebar__sectionChevron--expanded' : ''}`}
              width="16" 
              height="16" 
              viewBox="0 0 24 24" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <polyline points="6 9 12 15 18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          {isFavoritesExpanded && (
            <ul className="sidebar__list">
              {favorites.length > 0 ? (
                favorites.map((it) => (
                  <li key={it.id}>
                    <button 
                      className="sidebar__item" 
                      onClick={() => onSelect(it.id)}
                      aria-label={`${it.title} 열기`}
                    >
                      <span className="sidebar__itemIcon" aria-hidden>{getCountryFlag(it.country || 'KR')}</span>
                      <div className="sidebar__itemContent">
                        <span className="sidebar__itemTitle">{it.title}</span>
                        <span className="sidebar__itemDates">{it.dates}</span>
                      </div>
                    </button>
                  </li>
                ))
              ) : (
                <li className="sidebar__empty">
                  <span>즐겨찾기한 여행이 없습니다</span>
                </li>
              )}
            </ul>
          )}
        </div>

        <div className="sidebar__section">
          <button 
            className="sidebar__sectionTitle"
            onClick={() => setIsRecommendationsExpanded(!isRecommendationsExpanded)}
            aria-label={`추천 여행지 ${isRecommendationsExpanded ? '접기' : '펼치기'}`}
            aria-expanded={isRecommendationsExpanded}
          >
            <span className="sidebar__sectionIcon" aria-hidden>🔥</span>
            <span>추천 여행지</span>
            <svg 
              className={`sidebar__sectionChevron ${isRecommendationsExpanded ? 'sidebar__sectionChevron--expanded' : ''}`}
              width="16" 
              height="16" 
              viewBox="0 0 24 24" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <polyline points="6 9 12 15 18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          {isRecommendationsExpanded && (
            <ul className="sidebar__list">
              {recommendations.length > 0 ? (
                recommendations.map((it) => (
                  <li key={it.id}>
                    <button 
                      className="sidebar__item" 
                      onClick={() => onSelect(it.id)}
                      aria-label={`${it.title} 열기`}
                    >
                      <span className="sidebar__itemIcon" aria-hidden>{getCountryFlag(it.country || 'KR')}</span>
                      <div className="sidebar__itemContent">
                        <span className="sidebar__itemTitle">{it.title}</span>
                        <span className="sidebar__itemDates">{it.dates}</span>
                      </div>
                    </button>
                  </li>
                ))
              ) : (
                <li className="sidebar__empty">
                  <span>추천 여행지가 없습니다</span>
                </li>
              )}
            </ul>
          )}
        </div>
      </div>

      <div className="sidebar__footer">
        <div className="sidebar__user" aria-label="로그인 정보">
          <div className="sidebar__avatar" aria-hidden>
            <img src="/user-avatar.svg" alt="사용자" width={32} height={32} />
          </div>
          <div className="sidebar__userMeta">
            <div className="sidebar__userName">{user?.name ?? 'Guest'}</div>
            <div className="sidebar__userEmail">{user?.email ?? 'guest@example.com'}</div>
          </div>
        </div>
        {!collapsed && (
          <button className="sidebar__settings" aria-label="설정 열기">
            <span className="sidebar__settingsIcon" aria-hidden>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M19.4 15.5a7.96 7.96 0 0 0 .24-1.99l2-1.16-2-3.46-2 .58a8.03 8.03 0 0 0-1.72-1l-.27-2.06h-4l-.27 2.06c-.6.24-1.18.56-1.72 1l-2-.58-2 3.46 2 1.16c-.03.66.05 1.33.24 1.99l-1.59 1.59 2.83 2.83 1.59-1.59c.62.3 1.29.5 1.99.6l.95 1.94h3l.95-1.94c.7-.1 1.37-.3 1.99-.6l1.59 1.59 2.83-2.83-1.59-1.59Z" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
            </span>
            <span>설정</span>
          </button>
        )}
      </div>
    </aside>
  )}


