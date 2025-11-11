import { useCallback, useMemo, useRef, useState } from 'react'
import { ChatMessageData, ChatStep } from '../types'
import {
  createInitialMessages,
  resolveFlightSelection,
  resolveUserMessage,
  getFlightOptions,
} from '../services/chatFlowEngine'
import { generateId } from '../utils'

interface UseChatFlowResult {
  messages: ChatMessageData[]
  currentStep: ChatStep
  sendUserMessage: (text: string) => void
  selectCity: (city: string) => void
  selectFlight: (flightId: string) => void
  resetConversation: () => void
}

export function useChatFlow(): UseChatFlowResult {
  const initialMessages = useMemo(() => createInitialMessages(), [])
  const [messages, setMessages] = useState<ChatMessageData[]>(initialMessages)
  const [currentStep, setCurrentStep] = useState<ChatStep>('country')
  const [selectedCity, setSelectedCity] = useState<string>('')
  const [selectedDays, setSelectedDays] = useState<string>('')
  const pendingReplyTimers = useRef<number[]>([])

  const clearPendingReplies = useCallback(() => {
    pendingReplyTimers.current.forEach((timerId) => {
      clearTimeout(timerId)
    })
    pendingReplyTimers.current = []
  }, [])

  const appendMessage = useCallback((message: ChatMessageData) => {
    setMessages((prev) => [...prev, message])
  }, [])

  const scheduleAssistantMessage = useCallback(
    (message: ChatMessageData | null, delayMs: number = 0) => {
      if (!message) return

      if (delayMs <= 0) {
        appendMessage(message)
        return
      }

      const timerId = window.setTimeout(() => {
        appendMessage({ ...message, createdAt: Date.now() })
        pendingReplyTimers.current = pendingReplyTimers.current.filter((id) => id !== timerId)
      }, delayMs)

      pendingReplyTimers.current.push(timerId)
    },
    [appendMessage]
  )

  const applyEngineResponse = useCallback(
    (response: Awaited<ReturnType<typeof resolveUserMessage>>) => {
      if (!response) return

      if (response.nextStep) {
        setCurrentStep(response.nextStep)
      }

      if (response.selectedCity !== undefined) {
        setSelectedCity(response.selectedCity)
      }

      if (response.selectedDays !== undefined) {
        setSelectedDays(response.selectedDays)
      }

      scheduleAssistantMessage(response.message, response.delayMs ?? 0)
    },
    [scheduleAssistantMessage]
  )

  const sendUserMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim()
      if (!trimmed) return

      // 사용자 메시지 추가
      const userMessage: ChatMessageData = {
        id: generateId(),
        role: 'user',
        content: trimmed,
        createdAt: Date.now(),
      }
      appendMessage(userMessage)

      resolveUserMessage(trimmed, {
        step: currentStep,
        selectedCity,
        selectedDays,
      }).then(applyEngineResponse)
    },
    [appendMessage, applyEngineResponse, currentStep, selectedCity, selectedDays]
  )

  const selectCity = useCallback(
    (city: string) => {
      sendUserMessage(city)
    },
    [sendUserMessage]
  )

  const selectFlight = useCallback(
    (flightId: string) => {
      const flight = getFlightOptions().find((option) => option.id === flightId)
      if (!flight) return

      const userMessage: ChatMessageData = {
        id: generateId(),
        role: 'user',
        content: `${flight.airline} 선택`,
        createdAt: Date.now(),
      }
      appendMessage(userMessage)

      resolveFlightSelection(flightId).then((response) => {
        if (!response) return
        if (response.nextStep) {
          setCurrentStep(response.nextStep)
        }
        scheduleAssistantMessage(response.message, response.delayMs ?? 0)
      })
    },
    [appendMessage, scheduleAssistantMessage]
  )

  const resetConversation = useCallback(() => {
    clearPendingReplies()
    setMessages(createInitialMessages())
    setCurrentStep('country')
    setSelectedCity('')
    setSelectedDays('')
  }, [clearPendingReplies])

  return {
    messages,
    currentStep,
    sendUserMessage,
    selectCity,
    selectFlight,
    resetConversation,
  }
}
