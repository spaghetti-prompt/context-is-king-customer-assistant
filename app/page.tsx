'use client'

import { useChat } from '@ai-sdk/react'
import { lastAssistantMessageIsCompleteWithApprovalResponses } from 'ai'
import { useState } from 'react'
import { MessageCard, JsonInspector, ChatInput } from './components'

export default function Chat() {
  const [input, setInput] = useState('')
  const [showJson, setShowJson] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')

  // useChat + approval helpers: https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-chat
  // Tool approval flow: https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-tool-usage
  const { messages, sendMessage, setMessages, addToolApprovalResponse } = useChat({
    onToolCall: (toolCall) => {
      console.log('onToolCall called with:', toolCall)
    },
    onFinish: (message) => {
      console.log('onFinish called with:', message)
    },
    onData: (data) => {
      console.log('onData called with:', data)
    },
    onError: (error) => {
      console.error('useChat error:', error)
    },
    sendAutomaticallyWhen: ({ messages }) => lastAssistantMessageIsCompleteWithApprovalResponses({ messages }),
  })

  const handleEditStart = (messageId: string, currentText: string) => {
    setEditingId(messageId)
    setEditText(currentText)
  }

  const handleEditSave = (messageId: string) => {
    setMessages(
      messages.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              parts: msg.parts?.map((part) => (part.type === 'text' ? { ...part, text: editText } : part)),
            }
          : msg
      )
    )
    setEditingId(null)
    setEditText('')
  }

  const handleEditCancel = () => {
    setEditingId(null)
    setEditText('')
  }

  const handleDelete = (messageId: string) => {
    setMessages(messages.filter((msg) => msg.id !== messageId))
  }

  const handleSendMessage = () => {
    sendMessage({ text: input })
    setInput('')
  }

  const handleApprove = async (approvalId: string) => {
    addToolApprovalResponse({
      id: approvalId,
      approved: true,
      reason: 'User confirmed the return request',
    })
  }

  const handleDeny = async (approvalId: string) => {
    addToolApprovalResponse({
      id: approvalId,
      approved: false,
      reason: 'User cancelled the return request',
    })
  }

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap');

        :root {
          --font-display: 'Space Grotesk', system-ui, sans-serif;
          --font-mono: 'IBM Plex Mono', 'SF Mono', monospace;
        }

        body {
          font-family: var(--font-display);
        }
      `}</style>

      <div className='min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50 text-slate-900'>
        <header className='sticky top-0 z-50 border-b border-indigo-100 bg-white/70 backdrop-blur-xl'>
          <div className='max-w-7xl mx-auto px-6 py-3 flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25'>
                <svg className='w-5 h-5 text-white' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}>
                  <path strokeLinecap='round' strokeLinejoin='round' d='M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4' />
                </svg>
              </div>
              <div>
                <h1 className='text-sm font-bold tracking-tight text-slate-800'>Support Agent</h1>
                <p className='text-[11px] text-slate-500'>Ask me anything about your account</p>
              </div>
            </div>

            <button
              onClick={() => setShowJson(!showJson)}
              className={`
                flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors
                ${
                  showJson
                    ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/25 hover:bg-indigo-600'
                    : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                }
              `}
            >
              <div className={`w-1.5 h-1.5 rounded-full ${showJson ? 'bg-white' : 'bg-slate-400'}`} />
              {showJson ? 'Inspector' : 'Chat Only'}
            </button>
          </div>
        </header>

        <main className='max-w-7xl mx-auto px-6 pb-32 pt-6'>
          {showJson && (
            <div className='flex gap-4 mb-3'>
              <div className='w-1/2'>
                <div className='flex items-center gap-2 text-[10px] font-bold text-indigo-400 uppercase tracking-widest'>
                  <div className='w-1.5 h-1.5 rounded-full bg-indigo-400' />
                  UI Preview
                </div>
              </div>
              <div className='w-1/2'>
                <div className='flex items-center gap-2 text-[10px] font-bold text-violet-400 uppercase tracking-widest'>
                  <div className='w-1.5 h-1.5 rounded-full bg-violet-400' />
                  Data Structure
                </div>
              </div>
            </div>
          )}

          <div className='space-y-4'>
            {messages.map((message) => (
              <div key={message.id} className='flex gap-4'>
                <div className={`${showJson ? 'w-1/2' : 'max-w-3xl mx-auto w-full'}`}>
                  <MessageCard
                    message={message}
                    isEditing={editingId === message.id}
                    editText={editText}
                    onEditStart={handleEditStart}
                    onEditSave={handleEditSave}
                    onEditCancel={handleEditCancel}
                    onEditChange={setEditText}
                    onDelete={handleDelete}
                    onApprove={handleApprove}
                    onDeny={handleDeny}
                  />
                </div>

                {showJson && (
                  <div className='w-1/2'>
                    <JsonInspector message={message} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </main>

        <div className='fixed bottom-0 inset-x-0 pb-4 pt-6 pointer-events-none bg-gradient-to-t from-white via-white/80 to-transparent'>
          <div className='max-w-2xl mx-auto px-6 pointer-events-auto'>
            <ChatInput value={input} onChange={setInput} onSubmit={handleSendMessage} />
          </div>
        </div>
      </div>
    </>
  )
}
