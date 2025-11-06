import React from 'react'
import './App.css'
import ChatPage from './components/ChatPage'

export default function App(): JSX.Element {
  return (
    <div className="app" style={{ width: '100%' }}>
      <ChatPage />
    </div>
  )
}

