interface ChatInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
}

export function ChatInput({ value, onChange, onSubmit }: ChatInputProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!value.trim()) return
    onSubmit()
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className='flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-indigo-200 shadow-lg shadow-indigo-500/10'>
        <input
          className='flex-1 px-2 py-1.5 bg-transparent text-slate-800 text-sm placeholder-slate-400 focus:outline-none'
          value={value}
          placeholder='Type a message...'
          onChange={(e) => onChange(e.currentTarget.value)}
        />
        <button
          type='submit'
          disabled={!value.trim()}
          className={`
            flex items-center justify-center w-7 h-7 rounded-full transition-colors
            ${value.trim() ? 'bg-indigo-500 text-white hover:bg-indigo-600' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}
          `}
        >
          <svg className='w-4 h-4' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}>
            <path strokeLinecap='round' strokeLinejoin='round' d='M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75' />
          </svg>
        </button>
      </div>
    </form>
  )
}
