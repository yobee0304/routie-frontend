export type ChatRole = 'user' | 'assistant'

export type ChatStep = 'country' | 'city' | 'days' | 'flight' | 'notes' | 'result'

export interface FlightOption {
  id: string
  airline: string
  departure: string
  return: string
  price: string
}

export interface ChatMessageData {
  id: string
  role: ChatRole
  content: string
  createdAt: number
  options?: string[]
  flightOptions?: FlightOption[]
}
