import { useState } from 'react'
import { ChevronDownIcon, SettingsIcon, CollapseIcon, MyTripsIcon, FavoritesIcon, RecommendationsIcon } from './icons'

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
              <img className="sidebar__logo" src="/logo-mark.svg?v=4" alt="Routie 로고" width={40} height={40} />
            </button>
          ) : (
            <img className="sidebar__logoWithText" src="/logo-with-text.svg" alt="Routie" height={40} />
          )}
        </div>
        {!collapsed && (
          <button
            className="sidebar__collapse"
            onClick={onToggleCollapse}
            aria-label="사이드바 접기"
          >
            <CollapseIcon size={20} />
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
            <span className="sidebar__sectionIcon" aria-hidden>
              <MyTripsIcon size={30} />
            </span>
            <span>내 여행</span>
            <ChevronDownIcon
              size={16}
              expanded={isTripsExpanded}
              className={`sidebar__sectionChevron ${isTripsExpanded ? 'sidebar__sectionChevron--expanded' : ''}`}
            />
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
            <span className="sidebar__sectionIcon" aria-hidden>
              <FavoritesIcon size={30} />
            </span>
            <span>즐겨찾기</span>
            <ChevronDownIcon
              size={16}
              expanded={isFavoritesExpanded}
              className={`sidebar__sectionChevron ${isFavoritesExpanded ? 'sidebar__sectionChevron--expanded' : ''}`}
            />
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
            <span className="sidebar__sectionIcon" aria-hidden>
              <RecommendationsIcon size={30} />
            </span>
            <span>추천 여행지</span>
            <ChevronDownIcon
              size={16}
              expanded={isRecommendationsExpanded}
              className={`sidebar__sectionChevron ${isRecommendationsExpanded ? 'sidebar__sectionChevron--expanded' : ''}`}
            />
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
              <SettingsIcon size={16} />
            </span>
            <span>설정</span>
          </button>
        )}
      </div>
    </aside>
  )}


