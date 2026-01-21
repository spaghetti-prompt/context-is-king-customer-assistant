import type { UIMessage } from '@ai-sdk/react'
import { OrderCards } from './OrderCards'

type Order = {
  orderId: string
  userId: string
  items: { productId: string; name: string; quantity: number; price: number }[]
  total: number
  status: 'shipped' | 'delivered' | 'processing'
  orderDate: string
  shippingAddress: string
}

type ToolApprovalRequest = {
  type: string
  state: 'approval-requested'
  input: {
    orderId?: string
    items?: { productId: string; name: string; quantity: number; reason: string }[]
    refundMethod?: string
  }
  approval: {
    id: string
  }
}

function getOrdersFromPart(part: unknown): Order[] | null {
  const toolPart = part as { type: string; toolName?: string; result?: unknown; output?: { orders?: unknown[] } }

  // Handle standard tool-result type
  if (toolPart.type === 'tool-result' && toolPart.toolName === 'getUserOrders') {
    const result = toolPart.result as { orders?: unknown[] }
    if (result?.orders && Array.isArray(result.orders)) {
      return result.orders as Order[]
    }
  }

  // Handle custom tool types like 'tool-getUserOrders'
  if (toolPart.type === 'tool-getUserOrders' && toolPart.output?.orders) {
    return toolPart.output.orders as Order[]
  }

  return null
}

function getApprovalRequestsFromPart(part: unknown): ToolApprovalRequest | null {
  const p = part as ToolApprovalRequest & { type: string }
  // Check for tool parts with approval-requested state
  if (p.type?.startsWith('tool-') && p.state === 'approval-requested' && p.approval?.id) {
    return p
  }
  return null
}

type ReturnResult = {
  success: boolean
  returnId: string
  orderId: string
  items: { productId: string; name: string; quantity: number; reason: string }[]
  refundMethod: string
  estimatedRefund: number
  returnLabel: string
  instructions: string[]
}

function getReturnResultFromPart(part: unknown): ReturnResult | null {
  const toolPart = part as { type: string; toolName?: string; result?: ReturnResult }

  // Handle tool-result type for returnItems
  if (toolPart.type === 'tool-result' && toolPart.toolName === 'returnItems') {
    const result = toolPart.result
    if (result?.success && result?.returnId) {
      return result
    }
  }

  return null
}

function ReturnResultCard({ result }: { result: ReturnResult }) {
  return (
    <div className='rounded-lg border-2 border-emerald-300 bg-emerald-50 p-4 space-y-3'>
      <div className='flex items-center gap-2'>
        <div className='w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center'>
          <svg className='w-5 h-5 text-white' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}>
            <path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' />
          </svg>
        </div>
        <div>
          <h3 className='font-semibold text-emerald-900'>Return Confirmed</h3>
          <p className='text-xs text-emerald-700'>Your return has been processed</p>
        </div>
      </div>

      <div className='bg-white rounded-md p-3 border border-emerald-200 space-y-2'>
        <div className='flex justify-between'>
          <div>
            <div className='text-xs text-slate-500'>Return ID</div>
            <div className='font-mono text-sm font-medium text-slate-800'>{result.returnId}</div>
          </div>
          <div className='text-right'>
            <div className='text-xs text-slate-500'>Estimated Refund</div>
            <div className='text-sm font-bold text-emerald-600'>${result.estimatedRefund.toFixed(2)}</div>
          </div>
        </div>

        <div className='text-xs text-slate-500 mt-3'>Items Being Returned</div>
        <div className='space-y-1'>
          {result.items.map((item, idx) => (
            <div key={idx} className='flex justify-between text-sm bg-slate-50 rounded p-2'>
              <span className='font-medium text-slate-800'>{item.name}</span>
              <span className='text-slate-500'>Qty: {item.quantity}</span>
            </div>
          ))}
        </div>

        <div className='text-xs text-slate-500 mt-3'>Next Steps</div>
        <ol className='list-decimal list-inside text-sm text-slate-700 space-y-1'>
          {result.instructions.map((instruction, idx) => (
            <li key={idx}>{instruction}</li>
          ))}
        </ol>

        <a
          href={result.returnLabel}
          target='_blank'
          rel='noopener noreferrer'
          className='mt-3 flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-medium text-sm transition-colors'
        >
          <svg className='w-4 h-4' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}>
            <path strokeLinecap='round' strokeLinejoin='round' d='M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2z' />
          </svg>
          Print Return Label
        </a>
      </div>
    </div>
  )
}

function ReturnApprovalCard({
  approvalRequest,
  onApprove,
  onDeny,
}: {
  approvalRequest: ToolApprovalRequest
  onApprove: (approvalId: string) => void
  onDeny: (approvalId: string) => void
}) {
  const { input, approval } = approvalRequest
  const { orderId, items, refundMethod } = input
  const approvalId = approval.id

  return (
    <div className='rounded-lg border-2 border-amber-300 bg-amber-50 p-4 space-y-3'>
      <div className='flex items-center gap-2'>
        <div className='w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center'>
          <svg className='w-5 h-5 text-white' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}>
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
            />
          </svg>
        </div>
        <div>
          <h3 className='font-semibold text-amber-900'>Confirm Return Request</h3>
          <p className='text-xs text-amber-700'>Please review and confirm</p>
        </div>
      </div>

      <div className='bg-white rounded-md p-3 border border-amber-200 space-y-2'>
        <div className='text-xs text-slate-500'>Order ID</div>
        <div className='font-mono text-sm font-medium text-slate-800'>{orderId}</div>

        {items && items.length > 0 && (
          <>
            <div className='text-xs text-slate-500 mt-3'>Items to Return</div>
            <div className='space-y-2'>
              {items.map((item, idx) => (
                <div key={idx} className='flex justify-between items-start text-sm bg-slate-50 rounded p-2'>
                  <div>
                    <div className='font-medium text-slate-800'>{item.name}</div>
                    <div className='text-xs text-slate-500'>
                      Qty: {item.quantity} • {item.reason}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className='text-xs text-slate-500 mt-3'>Refund Method</div>
        <div className='text-sm font-medium text-slate-800 capitalize'>{refundMethod?.replace('_', ' ')}</div>
      </div>

      <div className='flex gap-2 pt-1'>
        <button
          onClick={() => onApprove(approvalId)}
          className='flex-1 py-2 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-medium text-sm transition-colors shadow-sm'
        >
          Confirm Return
        </button>
        <button
          onClick={() => onDeny(approvalId)}
          className='flex-1 py-2 px-4 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium text-sm transition-colors'
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

function MessageContent({
  message,
  onApprove,
  onDeny,
}: {
  message: UIMessage
  onApprove?: (approvalId: string) => void
  onDeny?: (approvalId: string) => void
}) {
  // Check if there are any order tool parts
  const ordersParts = message.parts?.filter((part) => getOrdersFromPart(part) !== null) ?? []
  const hasOrders = ordersParts.length > 0

  // Get all orders from tool parts
  const allOrders = ordersParts.flatMap((part) => getOrdersFromPart(part) ?? [])

  // Get approval request parts
  const approvalRequests =
    message.parts?.map((part) => getApprovalRequestsFromPart(part)).filter((p): p is ToolApprovalRequest => p !== null) ?? []

  // Get return results
  const returnResults =
    message.parts?.map((part) => getReturnResultFromPart(part)).filter((p): p is ReturnResult => p !== null) ?? []

  // Get text parts - skip them if we have orders (since the text just describes the orders)
  const textParts = message.parts?.filter((part) => part.type === 'text') ?? []

  return (
    <div className='space-y-3'>
      {/* Always show text content */}
      {textParts.length > 0 && (
        <div className='text-sm text-slate-700 leading-relaxed whitespace-pre-wrap'>
          {textParts.map((part, i) => (
            <span key={`${message.id}-text-${i}`}>{part.type === 'text' ? part.text : ''}</span>
          ))}
        </div>
      )}

      {/* Show order cards below the text */}
      {hasOrders && allOrders.length > 0 && <OrderCards orders={allOrders} />}

      {/* Show approval requests */}
      {approvalRequests.length > 0 && onApprove && onDeny && (
        <div className='space-y-3'>
          {approvalRequests.map((req) => (
            <ReturnApprovalCard key={req.approval.id} approvalRequest={req} onApprove={onApprove} onDeny={onDeny} />
          ))}
        </div>
      )}

      {/* Show return results */}
      {returnResults.length > 0 && (
        <div className='space-y-3'>
          {returnResults.map((result) => (
            <ReturnResultCard key={result.returnId} result={result} />
          ))}
        </div>
      )}
    </div>
  )
}

const ROLE_CONFIG = {
  user: {
    label: 'User',
    short: 'U',
    bg: 'bg-sky-100',
    text: 'text-sky-700',
    card: 'bg-sky-50/60 border-sky-200',
  },
  assistant: {
    label: 'Assistant',
    short: 'A',
    bg: 'bg-violet-100',
    text: 'text-violet-700',
    card: 'bg-violet-50/60 border-violet-200',
  },
  system: {
    label: 'System',
    short: 'S',
    bg: 'bg-amber-100',
    text: 'text-amber-700',
    card: 'bg-amber-50/60 border-amber-200',
  },
} as const

interface MessageCardProps {
  message: UIMessage
  isEditing: boolean
  editText: string
  onEditStart: (messageId: string, text: string) => void
  onEditSave: (messageId: string) => void
  onEditCancel: () => void
  onEditChange: (text: string) => void
  onDelete: (messageId: string) => void
  onApprove?: (approvalId: string) => void
  onDeny?: (approvalId: string) => void
}

export function MessageCard({
  message,
  isEditing,
  editText,
  onEditStart,
  onEditSave,
  onEditCancel,
  onEditChange,
  onDelete,
  onApprove,
  onDeny,
}: MessageCardProps) {
  const textPart = message.parts?.find((part) => part.type === 'text')
  const messageText = textPart?.type === 'text' ? textPart.text : ''
  const role = ROLE_CONFIG[message.role as keyof typeof ROLE_CONFIG] || ROLE_CONFIG.user

  return (
    <div className={`relative rounded-xl p-3 border ${role.card}`}>
      <div className='flex items-center justify-between mb-3'>
        <div className='flex items-center gap-2'>
          <div className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold ${role.bg} ${role.text}`}>
            {role.short}
          </div>
          <span className='text-sm font-medium text-slate-700'>{role.label}</span>
          <span className='text-xs text-slate-400 font-mono'>id: {message.id}</span>
        </div>

        <div className='flex items-center gap-1'>
          {!isEditing ? (
            <>
              <button
                onClick={() => onEditStart(message.id, messageText)}
                className='p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors'
                title='Edit message'
              >
                <svg className='w-3.5 h-3.5' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    d='M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z'
                  />
                </svg>
              </button>
              <button
                onClick={() => onDelete(message.id)}
                className='p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors'
                title='Delete message'
              >
                <svg className='w-3.5 h-3.5' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
                  />
                </svg>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onEditSave(message.id)}
                className='px-2.5 py-1 rounded-md text-xs font-medium text-emerald-700 bg-emerald-100 hover:bg-emerald-200 transition-colors'
              >
                Save
              </button>
              <button
                onClick={onEditCancel}
                className='px-2.5 py-1 rounded-md text-xs font-medium text-slate-500 hover:text-slate-700 transition-colors'
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>

      {isEditing ? (
        <input
          className='w-full px-3 py-2 rounded-lg bg-white border-2 border-violet-300 text-slate-900 text-sm focus:outline-none focus:border-violet-500 transition-colors'
          value={editText}
          onChange={(e) => onEditChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              onEditSave(message.id)
            } else if (e.key === 'Escape') {
              onEditCancel()
            }
          }}
          autoFocus
        />
      ) : (
        <MessageContent message={message} onApprove={onApprove} onDeny={onDeny} />
      )}
    </div>
  )
}
