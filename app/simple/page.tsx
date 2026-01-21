'use client'

import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useState } from 'react'

export default function SimpleChatPage() {
  const [input, setInput] = useState('')

  // useChat transport config: https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-chat
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: '/api/simple' }),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage({ text: input })
    setInput('')
  }

  return (
    <div className='max-w-2xl mx-auto p-8'>
      <h1 className='text-2xl font-bold mb-6'>Simple useChat Example</h1>

      <div className='mb-4 text-sm text-gray-500'>
        Status: <span className='font-mono'>{status}</span>
      </div>

      <div className='space-y-4 mb-8'>
        {messages.map((message) => (
          <div key={message.id} className={`p-4 rounded-lg ${message.role === 'user' ? 'bg-blue-100 ml-8' : 'bg-gray-100 mr-8'}`}>
            <div className='text-xs text-gray-500 mb-2'>{message.role}</div>
            <div className='space-y-3'>
              {message.parts.map((part, i) => {
                if (part.type === 'text') {
                  return <p key={i}>{part.text}</p>
                }
                // Tool parts have type like 'tool-getWeather'
                if (part.type.startsWith('tool-')) {
                  const toolPart = part as {
                    type: string
                    toolCallId: string
                    state: 'input-streaming' | 'call' | 'result'
                    input: unknown
                    output?: unknown
                  }
                  const toolName = toolPart.type.replace('tool-', '')
                  return (
                    <div key={i} className='border border-gray-300 rounded-lg p-3 bg-white'>
                      <div className='flex items-center gap-2 mb-2'>
                        <span className='text-xs font-semibold px-2 py-0.5 bg-purple-100 text-purple-700 rounded'>Tool Call</span>
                        <span className='font-mono text-sm font-medium'>{toolName}</span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded ${
                            toolPart.state === 'result'
                              ? 'bg-green-100 text-green-700'
                              : toolPart.state === 'call'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {toolPart.state}
                        </span>
                      </div>

                      <div className='text-xs mb-2'>
                        <span className='text-gray-500'>Input:</span>
                        <pre className='mt-1 p-2 bg-gray-50 rounded text-xs overflow-auto'>{JSON.stringify(toolPart.input, null, 2)}</pre>
                      </div>

                      {toolPart.state === 'result' && toolPart.output !== undefined && (
                        <div className='text-xs'>
                          <span className='text-gray-500'>Output:</span>
                          <pre className='mt-1 p-2 bg-green-50 rounded text-xs overflow-auto'>
                            {JSON.stringify(toolPart.output, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  )
                }
                return null
              })}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className='flex gap-2'>
        <input
          type='text'
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Type a message...'
          className='flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
        />
        <button type='submit' className='px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors'>
          Send
        </button>
      </form>
    </div>
  )
}
