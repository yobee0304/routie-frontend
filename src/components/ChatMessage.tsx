import { useEffect, useState } from 'react'
import { ChatRole, FlightOption } from '../features/chat/types'

export interface ChatMessageProps {
  role: ChatRole
  content: string
  options?: string[]
  flightOptions?: FlightOption[]
  onOptionSelect?: (option: string) => void
  onFlightSelect?: (flightId: string) => void
  onTypingChange?: (isTyping: boolean) => void
}

export function ChatMessage({
  role,
  content,
  options,
  flightOptions,
  onOptionSelect,
  onFlightSelect,
  onTypingChange,
}: ChatMessageProps): JSX.Element {
  const [displayedText, setDisplayedText] = useState('')
  const [isTyping, setIsTyping] = useState(role === 'assistant')
  const [hoveredOption, setHoveredOption] = useState<string | null>(null)
  const [hoveredFlight, setHoveredFlight] = useState<string | null>(null)
  useEffect(() => {
    if (role !== 'assistant') {
      setDisplayedText(content)
      onTypingChange?.(false)
      return
    }

    setIsTyping(true)
    onTypingChange?.(true)
    setDisplayedText('')
    
    let currentIndex = 0
    const typingInterval = setInterval(() => {
      if (currentIndex < content.length) {
        setDisplayedText(content.slice(0, currentIndex + 1))
        currentIndex++
      } else {
        setIsTyping(false)
        clearInterval(typingInterval)
        onTypingChange?.(false)
      }
    }, 30) // 30ms마다 한 글자씩

    return () => {
      clearInterval(typingInterval)
      onTypingChange?.(false)
    }
  }, [content, role, options, onTypingChange])

  // 텍스트에서 **텍스트** 형식을 <strong>태그로 변환
  function formatText(text: string): (string | JSX.Element)[] {
    const parts: (string | JSX.Element)[] = []
    const regex = /\*\*(.*?)\*\*/g
    let lastIndex = 0
    let match
    let key = 0

    while ((match = regex.exec(text)) !== null) {
      // 강조 전 텍스트
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index))
      }
      // 강조된 텍스트
      parts.push(
        <strong key={key++} className="msg__highlight">
          {match[1]}
        </strong>
      )
      lastIndex = regex.lastIndex
    }
    // 남은 텍스트
    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex))
    }

    return parts.length > 0 ? parts : [text]
  }

  return (
    <li className={`msg msg--${role}`}>
      <div className="msg__bubble">
        {role === 'assistant' && isTyping ? (
          <>
            {formatText(displayedText)}
            <span className="msg__cursor">|</span>
          </>
        ) : (
          <>
            {role === 'assistant' ? formatText(content) : content}
            {!isTyping && options && options.length > 0 && (
              <div className="msg__options">
                {options
                  .map((option) => option.trim())
                  .filter((option) => option.length > 0)
                  .map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={`msg__optionButton ${hoveredOption === option ? 'msg__optionButton--hover' : ''}`}
                      onMouseEnter={() => setHoveredOption(option)}
                      onMouseLeave={() => setHoveredOption(null)}
                      onClick={() => onOptionSelect?.(option)}
                    >
                      {option}
                    </button>
                  ))}
              </div>
            )}
            {!isTyping && flightOptions && flightOptions.length > 0 && (
              <div className="msg__flightOptions">
                {flightOptions.map((flight) => (
                  <button
                    key={flight.id}
                    type="button"
                    className={`msg__flightButton ${hoveredFlight === flight.id ? 'msg__flightButton--hover' : ''}`}
                    onMouseEnter={() => setHoveredFlight(flight.id)}
                    onMouseLeave={() => setHoveredFlight(null)}
                    onClick={() => onFlightSelect?.(flight.id)}
                  >
                    <div className="msg__flightHeader">
                      <span className="msg__flightAirline">{flight.airline}</span>
                      <span className="msg__flightPrice">{flight.price}</span>
                    </div>
                    <div className="msg__flightDetails">
                      <div className="msg__flightRoute">
                        <span className="msg__flightLabel">출발</span>
                        <span className="msg__flightTime">{flight.departure}</span>
                      </div>
                      <div className="msg__flightRoute">
                        <span className="msg__flightLabel">귀국</span>
                        <span className="msg__flightTime">{flight.return}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </li>
  )
}

