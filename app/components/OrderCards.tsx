import type { z } from 'zod'
import type { OrderSchema } from '../mock/orders'

type Order = z.infer<typeof OrderSchema>

interface OrderCardsProps {
  orders: Order[]
}

const STATUS_CONFIG = {
  processing: {
    label: 'Processing',
    bg: 'bg-amber-100',
    text: 'text-amber-700',
    icon: '⏳',
  },
  shipped: {
    label: 'Shipped',
    bg: 'bg-blue-100',
    text: 'text-blue-700',
    icon: '🚚',
  },
  delivered: {
    label: 'Delivered',
    bg: 'bg-emerald-100',
    text: 'text-emerald-700',
    icon: '✅',
  },
} as const

function getProductEmoji(productName: string): string {
  const name = productName.toLowerCase()
  if (name.includes('headphone')) return '🎧'
  if (name.includes('cable') || name.includes('usb')) return '🔌'
  if (name.includes('stand')) return '📐'
  if (name.includes('keyboard')) return '⌨️'
  if (name.includes('mouse')) return '🖱️'
  if (name.includes('pad')) return '🖱️'
  if (name.includes('monitor')) return '🖥️'
  if (name.includes('webcam')) return '📹'
  if (name.includes('microphone')) return '🎤'
  if (name.includes('hub')) return '🔌'
  if (name.includes('laptop') || name.includes('sleeve')) return '💻'
  if (name.includes('organizer')) return '📦'
  return '📦'
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}

export function OrderCards({ orders }: OrderCardsProps) {
  return (
    <div className='grid gap-2'>
      {orders.map((order) => {
        const status = STATUS_CONFIG[order.status]
        return (
          <div key={order.orderId} className='bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden'>
            {/* Header */}
            <div className='flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-slate-200'>
              <div className='flex items-center gap-2'>
                <span className='font-semibold text-slate-800 text-xs'>{order.orderId}</span>
                <span className='text-[10px] text-slate-500'>{formatDate(order.orderDate)}</span>
              </div>
              <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${status.bg} ${status.text}`}>
                <span className='text-xs'>{status.icon}</span>
                {status.label}
              </div>
            </div>

            {/* Items */}
            <div className='px-3 py-2'>
              <div className='space-y-1.5'>
                {order.items.map((item) => (
                  <div key={item.productId} className='flex items-center justify-between text-xs'>
                    <div className='flex items-center gap-1.5'>
                      <div className='w-6 h-6 bg-slate-100 rounded flex items-center justify-center text-sm'>
                        {getProductEmoji(item.name)}
                      </div>
                      <div>
                        <span className='text-slate-700'>{item.name}</span>
                        {item.quantity > 1 && <span className='text-slate-400 ml-1 text-[10px]'>×{item.quantity}</span>}
                      </div>
                    </div>
                    <span className='text-slate-600 font-medium'>{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className='flex items-center justify-between px-3 py-2 bg-slate-50 border-t border-slate-100'>
              <div className='flex items-center gap-1 text-[10px] text-slate-500'>
                <span>📍</span>
                <span className='truncate max-w-[200px]'>{order.shippingAddress}</span>
              </div>
              <div className='text-xs font-semibold text-slate-800'>Total: {formatCurrency(order.total)}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
