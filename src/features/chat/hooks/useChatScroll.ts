import { RefObject, useCallback, useEffect, useRef, useState } from 'react'
import { ChatMessageData } from '../types'

interface UseChatScrollOptions {
  messages: ChatMessageData[]
}

interface UseChatScrollResult {
  containerRef: RefObject<HTMLDivElement>
  showScrollToBottom: boolean
  scrollToBottom: () => void
  resetScroll: () => void
}

export function useChatScroll({ messages }: UseChatScrollOptions): UseChatScrollResult {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const prevScrollHeightRef = useRef<number>(0)
  const resizeObserverRef = useRef<ResizeObserver | null>(null)
  const [isUserScrolling, setIsUserScrolling] = useState(false)
  const [showScrollToBottom, setShowScrollToBottom] = useState(false)

  const scrollToBottom = useCallback(() => {
    const el = containerRef.current
    if (!el) return

    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    setIsUserScrolling(false)
    setShowScrollToBottom(false)
  }, [])

  const resetScroll = useCallback(() => {
    const el = containerRef.current
    if (el) {
      el.scrollTop = 0
      prevScrollHeightRef.current = el.scrollHeight
    } else {
      prevScrollHeightRef.current = 0
    }
    setIsUserScrolling(false)
    setShowScrollToBottom(false)
  }, [])

  // 사용자 스크롤 감지 및 자동 스크롤 제어
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    if (prevScrollHeightRef.current === 0) {
      prevScrollHeightRef.current = el.scrollHeight
    }

    let lastScrollTop = el.scrollTop
    let scrollTimeout: number | null = null
    let wheelTimeout: number | null = null

    const checkIfAtBottom = () => {
      const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
      return distanceFromBottom <= 50
    }

    const handleScroll = () => {
      const currentScrollTop = el.scrollTop
      const isAtBottom = checkIfAtBottom()

      if (isAtBottom) {
        setShowScrollToBottom(false)
      }

      if (currentScrollTop < lastScrollTop) {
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
        if (scrollTimeout) {
          clearTimeout(scrollTimeout)
        }
        scrollTimeout = window.setTimeout(() => {
          if (checkIfAtBottom() && !wheelTimeout) {
            setIsUserScrolling(false)
          }
          scrollTimeout = null
        }, 300)
      }

      lastScrollTop = currentScrollTop
    }

    const handleWheel = (e: WheelEvent) => {
      setIsUserScrolling(true)

      if (scrollTimeout) {
        clearTimeout(scrollTimeout)
        scrollTimeout = null
      }
      if (wheelTimeout) {
        clearTimeout(wheelTimeout)
      }

      if (e.deltaY < 0) {
        setShowScrollToBottom(true)
        return
      }

      wheelTimeout = window.setTimeout(() => {
        wheelTimeout = null
        const atBottom = checkIfAtBottom()
        if (atBottom) {
          setShowScrollToBottom(false)
          scrollTimeout = window.setTimeout(() => {
            if (checkIfAtBottom() && !wheelTimeout) {
              setIsUserScrolling(false)
            }
            scrollTimeout = null
          }, 300)
        }
      }, 500)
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
    }
  }, [messages])

  // 새 메시지가 추가될 때 자동 스크롤
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const currentScrollHeight = el.scrollHeight
        const distanceFromBottom = currentScrollHeight - el.scrollTop - el.clientHeight
        const isNewMessage = currentScrollHeight > prevScrollHeightRef.current

        if (isNewMessage) {
          if (!isUserScrolling) {
            el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
          } else if (distanceFromBottom < 100) {
            el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
          }
        }

        prevScrollHeightRef.current = currentScrollHeight
      })
    })
  }, [messages, isUserScrolling])

  // 타이핑 애니메이션 중에도 스크롤 유지
  useEffect(() => {
    if (isUserScrolling) return

    let lastScrollHeight = 0
    const intervalId = window.setInterval(() => {
      const el = containerRef.current
      if (!el) return

      const currentScrollHeight = el.scrollHeight
      const distanceFromBottom = currentScrollHeight - el.scrollTop - el.clientHeight
      const heightChanged = currentScrollHeight !== lastScrollHeight

      if (heightChanged || distanceFromBottom < 100) {
        el.scrollTo({ top: currentScrollHeight, behavior: 'auto' })
      }

      lastScrollHeight = currentScrollHeight
    }, 50)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [messages, isUserScrolling])

  // 옵션/버튼 등장으로 높이가 변할 때 자동 스크롤
  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof ResizeObserver === 'undefined') {
      return
    }

    resizeObserverRef.current?.disconnect()

    const observer = new ResizeObserver(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const container = containerRef.current
          if (!container) return

          const currentScrollHeight = container.scrollHeight
          const distanceFromBottom = currentScrollHeight - container.scrollTop - container.clientHeight
          const hasExpanded = currentScrollHeight > prevScrollHeightRef.current

          if (hasExpanded) {
            if (!isUserScrolling || distanceFromBottom < 120) {
              container.scrollTo({ top: currentScrollHeight, behavior: 'smooth' })
            }
          }

          prevScrollHeightRef.current = currentScrollHeight
        })
      })
    })

    observer.observe(el)
    const messageElements = el.querySelectorAll('.msg')
    messageElements.forEach((msgEl) => observer.observe(msgEl))

    resizeObserverRef.current = observer

    return () => {
      observer.disconnect()
      if (resizeObserverRef.current === observer) {
        resizeObserverRef.current = null
      }
    }
  }, [messages, isUserScrolling])

  return {
    containerRef,
    showScrollToBottom,
    scrollToBottom,
    resetScroll,
  }
}
