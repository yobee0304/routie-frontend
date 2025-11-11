import React, { useState, useRef, useEffect, useImperativeHandle, forwardRef } from 'react'
import { PlusIcon, MicIcon, SendIcon } from './icons'

export interface ChatInputProps {
  onSend: (text: string) => void
  isSendDisabled?: boolean
}

export interface ChatInputRef {
  setValue: (value: string) => void
}

export const ChatInput = forwardRef<ChatInputRef, ChatInputProps>(({ onSend, isSendDisabled = false }, ref) => {
  const [value, setValue] = useState('')
  const isSubmittingRef = useRef(false)
  const isComposingRef = useRef(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    e.stopPropagation()
    
    // 이미 전송 중이면 무시
    if (isSubmittingRef.current || isSendDisabled) return
    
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
      if (isSubmittingRef.current || isSendDisabled) return
      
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
        <PlusIcon size={16} />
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
          disabled={isSendDisabled}
        >
          <MicIcon size={16} />
        </button>
        <button 
          className="chat__inputIcon chat__inputIcon--send" 
          type="submit" 
          aria-label="전송"
          disabled={isSendDisabled || !value.trim()}
        >
          <SendIcon size={16} />
        </button>
      </div>
    </form>
  )
})

