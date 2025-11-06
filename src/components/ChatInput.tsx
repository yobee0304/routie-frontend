import React, { useState, useRef, useEffect, useImperativeHandle, forwardRef } from 'react'

export interface ChatInputProps {
  onSend: (text: string) => void
}

export interface ChatInputRef {
  setValue: (value: string) => void
}

export const ChatInput = forwardRef<ChatInputRef, ChatInputProps>(({ onSend }, ref) => {
  const [value, setValue] = useState('')
  const isSubmittingRef = useRef(false)
  const isComposingRef = useRef(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    e.stopPropagation()
    
    // 이미 전송 중이면 무시
    if (isSubmittingRef.current) return
    
    const text = value.trim()
    if (!text) return
    
    isSubmittingRef.current = true
    onSend(text)
    setValue('')
    
    // 다음 이벤트 루프에서 플래그 리셋
    setTimeout(() => {
      isSubmittingRef.current = false
    }, 0)
  }
  
  // textarea의 높이를 리셋하는 함수
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  
  useImperativeHandle(ref, () => ({
    setValue: (newValue: string) => {
      setValue(newValue)
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
        textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
        textareaRef.current.focus()
      }
    }
  }))
  
  useEffect(() => {
    if (textareaRef.current && value === '') {
      textareaRef.current.style.height = 'auto'
    }
  }, [value])

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      // 한글 입력(IME) 중이면 전송하지 않음
      if (isComposingRef.current) {
        return
      }
      
      e.preventDefault()
      e.stopPropagation()
      
      // 이미 전송 중이면 무시
      if (isSubmittingRef.current) return
      
      const text = value.trim()
      if (!text) return
      
      isSubmittingRef.current = true
      onSend(text)
      setValue('')
      
      // textarea도 초기화
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
      
      // 다음 이벤트 루프에서 플래그 리셋
      setTimeout(() => {
        isSubmittingRef.current = false
      }, 0)
    }
    // Shift + Enter는 기본 동작(줄바꿈) 허용하므로 아무것도 하지 않음
  }

  function handleCompositionStart() {
    isComposingRef.current = true
  }

  function handleCompositionEnd() {
    isComposingRef.current = false
  }

  return (
    <form className="chat__input" onSubmit={handleSubmit}>
      <button 
        type="button"
        className="chat__inputIcon chat__inputIcon--left" 
        aria-label="파일 첨부"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </button>
      <textarea
        ref={textareaRef}
        className="chat__textbox"
        placeholder="무엇이든 물어보세요"
        value={value}
        onChange={(e) => {
          setValue(e.target.value)
          // 자동 높이 조절
          e.target.style.height = 'auto'
          e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`
        }}
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        aria-label="메시지 입력"
        rows={1}
      />
      <div className="chat__inputActions">
        <button 
          type="button"
          className="chat__inputIcon" 
          aria-label="음성 입력"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
            <line x1="12" y1="19" x2="12" y2="23"></line>
            <line x1="8" y1="23" x2="16" y2="23"></line>
          </svg>
        </button>
        <button 
          className="chat__inputIcon chat__inputIcon--send" 
          type="submit" 
          aria-label="전송"
          disabled={!value.trim()}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </div>
    </form>
  )
})

