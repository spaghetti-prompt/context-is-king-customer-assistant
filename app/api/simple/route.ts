import { 
  // createUIMessageStream, 
  // createUIMessageStreamResponse, 
  simulateReadableStream
} from 'ai'



/* Simulate a mocked tool call to showcase unit testing with Vercel AI SDK using `simulateReadableStream` built-in utility */
export async function POST() {
  return new Response(
    simulateReadableStream({
      initialDelayInMs: 1000, // Delay before the first chunk
      chunkDelayInMs: 30, // Delay between chunks
      chunks: [
        `data: {"type":"start","messageId":"msg-123"}\n\n`,
        `data: {"type":"text-start","id":"text-1"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":"This"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":" is an"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":" example."}\n\n`,
        `data: {"type":"text-end","id":"text-1"}\n\n`,
        `data: {"type":"finish"}\n\n`,
        `data: [DONE]\n\n`,
      ],
    }).pipeThrough(new TextEncoderStream()),
    {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'x-vercel-ai-ui-message-stream': 'v1',
      },
    }
  )
}

/* Manual data mocking using createUIMessageStream for full control */
// export async function POST() {
//   // UI message streaming docs: https://ai-sdk.dev/docs/ai-sdk-ui/streaming-data
//   const stream = createUIMessageStream({
//     async execute({ writer }) {
//       // Start message
//       writer.write({ type: 'start' })

//       // Start step
//       writer.write({ type: 'start-step' })

//       const toolCallId = 'call_Z4YfbuL94IpDp4u26P9w1KWK'
//       const toolName = 'getUserOrders'

//       // Start tool input
//       writer.write({ type: 'tool-input-start', toolCallId, toolName })

//       // Stream tool input deltas (exact sequence from example)
//       const inputDeltas = [
//         '{"',
//         'user',
//         'Id',
//         '":"',
//         '1',
//         'ab',
//         '71',
//         'ce',
//         '7',
//         '-',
//         '70',
//         'b',
//         '1',
//         '-',
//         '4',
//         'd',
//         '7',
//         'a',
//         '-',
//         '886',
//         '3',
//         '-',
//         '4',
//         'e',
//         '162',
//         'd',
//         '616',
//         'aaa',
//         '","',
//         'limit',
//         '":',
//         '5',
//         ',"',
//         'for',
//         'Returns',
//         '":',
//         'false',
//         '}',
//       ]

//       for (const delta of inputDeltas) {
//         await new Promise((resolve) => setTimeout(resolve, 50))
//         writer.write({ type: 'tool-input-delta', toolCallId, inputTextDelta: delta })
//       }

//       // Tool input available
//       writer.write({
//         type: 'tool-input-available',
//         toolCallId,
//         toolName,
//         input: {
//           userId: '1ab71ce7-70b1-4d7a-8863-4e162d616aaa',
//           limit: 5,
//           forReturns: false,
//         },
//         providerMetadata: {
//           openai: {
//             itemId: 'fc_01bc1ff55366be55016967d6d92cfc8197ba6ad83f61f0aeab',
//           },
//         },
//       })

//       // Simulate tool execution delay
//       await new Promise((resolve) => setTimeout(resolve, 500))

//       // Tool output available
//       writer.write({
//         type: 'tool-output-available',
//         toolCallId,
//         output: {
//           userId: '1ab71ce7-70b1-4d7a-8863-4e162d616aaa',
//           orders: [
//             {
//               orderId: 'ORD-2026-7K3M9X',
//               userId: '1ab71ce7-70b1-4d7a-8863-4e162d616aaa',
//               items: [
//                 { productId: 'PROD-101', name: 'Wireless Headphones', quantity: 1, price: 89.99 },
//                 { productId: 'PROD-102', name: 'USB-C Cable', quantity: 2, price: 18.5 },
//               ],
//               total: 126.99,
//               status: 'processing',
//               orderDate: '2026-01-13',
//               shippingAddress: 'Via Roma 15, 20121 Milano, Italia',
//             },
//             {
//               orderId: 'ORD-2026-4P8Q2W',
//               userId: '1ab71ce7-70b1-4d7a-8863-4e162d616aaa',
//               items: [{ productId: 'PROD-103', name: 'Laptop Stand', quantity: 1, price: 45 }],
//               total: 45,
//               status: 'shipped',
//               orderDate: '2026-01-11',
//               shippingAddress: 'Via Roma 15, 20121 Milano, Italia',
//             },
//             {
//               orderId: 'ORD-2025-9B5N1T',
//               userId: '1ab71ce7-70b1-4d7a-8863-4e162d616aaa',
//               items: [{ productId: 'PROD-104', name: 'Mechanical Keyboard', quantity: 1, price: 139.99 }],
//               total: 139.99,
//               status: 'delivered',
//               orderDate: '2025-11-29',
//               shippingAddress: 'Via dei Fori Imperiali 42, 00184 Roma, Italia',
//             },
//             {
//               orderId: 'ORD-2024-8H4J6L',
//               userId: '1ab71ce7-70b1-4d7a-8863-4e162d616aaa',
//               items: [{ productId: 'PROD-108', name: 'Gaming Mouse Pad', quantity: 1, price: 22.99 }],
//               total: 22.99,
//               status: 'delivered',
//               orderDate: '2024-11-05',
//               shippingAddress: 'Via dei Fori Imperiali 42, 00184 Roma, Italia',
//             },
//             {
//               orderId: 'ORD-2024-2F6R8Y',
//               userId: '1ab71ce7-70b1-4d7a-8863-4e162d616aaa',
//               items: [{ productId: 'PROD-105', name: 'Wireless Mouse', quantity: 1, price: 27.5 }],
//               total: 27.5,
//               status: 'delivered',
//               orderDate: '2024-08-15',
//               shippingAddress: 'Via Roma 15, 20121 Milano, Italia',
//             },
//           ],
//           totalOrders: 10,
//           showing: 5,
//         },
//       })

//       // Finish step
//       writer.write({ type: 'finish-step' })

//       // Start next step
//       writer.write({ type: 'start-step' })

//       const textId = 'msg_01bc1ff55366be55016967d6dba0848197a03aa967a039ff30'

//       // Start text
//       writer.write({
//         type: 'text-start',
//         id: textId,
//         providerMetadata: {
//           openai: {
//             itemId: textId,
//           },
//         },
//       })

//       // Stream text deltas (exact sequence from example)
//       const textDeltas = [
//         "I've",
//         ' found',
//         ' your',
//         ' recent',
//         ' orders',
//         '.',
//         ' If',
//         ' you',
//         ' need',
//         ' any',
//         ' specific',
//         ' details',
//         ' or',
//         ' assistance',
//         ',',
//         ' just',
//         ' let',
//         ' me',
//         ' know',
//         '!',
//       ]

//       for (const delta of textDeltas) {
//         await new Promise((resolve) => setTimeout(resolve, 100))
//         writer.write({ type: 'text-delta', id: textId, delta })
//       }

//       // End text
//       writer.write({
//         type: 'text-end',
//         id: textId,
//         providerMetadata: {
//           openai: {
//             itemId: textId,
//           },
//         },
//       })

//       // Finish step
//       writer.write({ type: 'finish-step' })

//       // Finish message
//       writer.write({ type: 'finish', finishReason: 'stop' })
//     },
//   })

//   return createUIMessageStreamResponse({ stream })
// }