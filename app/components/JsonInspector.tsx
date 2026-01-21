import { SyntaxHighlightedJson } from './SyntaxHighlightedJson'
import type { UIMessage } from '@ai-sdk/react'

interface JsonInspectorProps {
  message: UIMessage
}

export function JsonInspector({ message }: JsonInspectorProps) {
  const isUser = message.role === 'user'
  const isAssistant = message.role === 'assistant'
  const isSystem = message.role === 'system'

  return (
    <div className='rounded-xl bg-slate-900 overflow-hidden h-full'>
      <div className='flex items-center gap-2 px-3 py-2 bg-slate-800/50 border-b border-slate-700/50'>
        <div
          className={`w-2 h-2 rounded-full ${isUser ? 'bg-sky-400' : ''} ${isAssistant ? 'bg-violet-400' : ''} ${isSystem ? 'bg-amber-400' : ''}`}
        />
        <span className='text-[11px] text-slate-400 font-mono'>{message.role}.json</span>
      </div>

      <div className='p-3 overflow-x-auto'>
        <pre className='text-xs leading-relaxed font-mono'>
          <SyntaxHighlightedJson data={message} />
        </pre>
      </div>
    </div>
  )
}
