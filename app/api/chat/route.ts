import { companyPolicies } from '@/app/mock/companyPolicies'
import { OrdersSchema } from '@/app/mock/orders'
import { getUserInfo, getUserOrders } from '@/app/utils'
import { devToolsMiddleware } from '@ai-sdk/devtools'
import { convertToModelMessages, gateway, stepCountIs, streamText, tool, ToolSet, UIMessage, wrapLanguageModel } from 'ai'
import { z } from 'zod'

// AI SDK Devtools middleware: https://ai-sdk.dev/docs/ai-sdk-core/devtools
const model = wrapLanguageModel({
  model: gateway('openai/gpt-4o-mini'),
  middleware: devToolsMiddleware(),
})

const OrdersResultSchema = z.object({
  userId: z.string(),
  orders: OrdersSchema,
  totalOrders: z.number(),
  showing: z.number(),
})

export async function POST(req: Request) {
  // UIMessage shape: https://ai-sdk.dev/docs/reference/ai-sdk-ui/ui-message
  const { messages }: { messages: UIMessage[] } = await req.json()

  const coreMessages = await convertToModelMessages(messages)
  const user = getUserInfo()

  // streamText docs: https://ai-sdk.dev/docs/reference/ai-sdk-core/stream-text
  const result = streamText({
    stopWhen: stepCountIs(50),
    model,
    system: [
      'you are a friendly customer support assistant and respond in a concise way',

      /* Without this the model will hallucinate answers */
      `today is ${new Date().toISOString()}`,

      /* Letting the model know about the current user is as simple as injecting context */
      `You are talking to the user ${JSON.stringify(user)}`,

      /* Inject static data in the context */
      `There are the Company Policies, make sure to enforce them <COMPANY_POLICIES>${companyPolicies}</COMPANY_POLICIES>`,

      /* Force behavior in tool usage */
      'When using getUserOrders: set forReturns=true ONLY if the user asks about returns/refunds. For general order queries, do NOT set forReturns.',

      'When the user wants to return items, first use getUserOrders with forReturns=true to show eligible orders, then use returnItems to process the return. The returnItems tool requires user confirmation before processing.',

      /* Prevent showing double data, as we will get the data from the tool output instead of parsing text */
      'IMPORTANT: When you use tools, NEVER list order IDs, item names, prices, or any data from the tool output in your text. The tool output is automatically displayed as visual cards to the user. Your text should ONLY be a brief acknowledgment like "Here are your returnable items" or "I found 2 orders you can return". Do NOT enumerate or describe the orders in text.',

      /* Prevent abuse as general purpose AI assistant */
      'You are a support assistant, only respond with information that are related to your capabilities stay in your role, asked something outside of it gently refuse',
    ].join('\n'),
    messages: coreMessages,
    tools,
  })

  return result.toUIMessageStreamResponse()
}

// Tool calling docs: https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling
const tools: ToolSet = {
  getUserOrders: {
    description: 'Get orders for a specific user',
    inputSchema: z.object({
      userId: z.string().optional().describe('The ID of the user to get orders for (defaults to the current user)'),
      limit: z.number().int().positive().optional().describe('Maximum number of orders to return (default: 5)'),
      forReturns: z
        .boolean()
        .optional()
        .describe(
          'Set to true ONLY when checking returnable items. When true, automatically filters to delivered orders within return window.'
        ),
    }),
    outputSchema: OrdersResultSchema,
    execute: async ({ userId, limit = 5, forReturns = false }: { userId?: string; limit?: number; forReturns?: boolean }) => {
      const resolvedUserId = userId ?? getUserInfo().id
      const allOrders = await getUserOrders(resolvedUserId)
      // Sort by date descending (latest first)
      const sortedOrders = allOrders.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())

      let filteredOrders = sortedOrders
      if (forReturns) {
        // Get user info to check Prime status
        const user = getUserInfo()
        const returnDays = user.isPrime ? 60 : 30
        const cutoffDate = new Date()
        cutoffDate.setDate(cutoffDate.getDate() - returnDays)
        // Filter to delivered orders within return window
        filteredOrders = sortedOrders.filter((order) => {
          if (order.status !== 'delivered') return false
          if (new Date(order.orderDate) < cutoffDate) return false
          return true
        })
      }

      const orders = filteredOrders.slice(0, limit)
      return {
        userId: resolvedUserId,
        orders,
        totalOrders: filteredOrders.length,
        showing: orders.length,
      }
    },
  },
  returnItems: tool({
    description: [
      'Process a return request for items from an order and generate a return label.',
      'Requires refundMethod and explicit user approval before execution.',
      'Return plain text only (no markdown).',
    ].join(' '),
    inputSchema: z.object({
      orderId: z.string().describe('The order ID to return items from'),
      items: z
        .array(
          z.object({
            productId: z.string().describe('The product ID to return'),
            name: z.string().describe('The name of the product'),
            quantity: z.number().int().positive().describe('The quantity to return'),
            reason: z.string().describe('The reason for return'),
          })
        )
        .describe('List of items to return'),
      refundMethod: z.enum(['original_payment', 'store_credit']).describe('How the refund should be processed'),
    }),
    needsApproval: () => true,
    execute: async ({ orderId, items, refundMethod }) => {
      // Simulate processing the return
      const returnId = `RET-${Date.now().toString(36).toUpperCase()}`
      const estimatedRefund = items.reduce((sum, item) => {
        // In a real app, we'd look up the price from the order
        return sum + item.quantity * 25 // Placeholder calculation
      }, 0)

      return {
        success: true,
        returnId,
        orderId,
        items: items.map((item) => ({
          productId: item.productId,
          name: item.name,
          quantity: item.quantity,
          reason: item.reason,
        })),
        refundMethod,
        estimatedRefund,
        returnLabel: `https://returns.example.com/label/${returnId}`,
        instructions: [
          'Print the return label',
          'Pack items securely in original packaging if possible',
          'Drop off at any authorized shipping location',
          'Refund will be processed within 5-7 business days after receipt',
        ],
      }
    },
  }),
}
