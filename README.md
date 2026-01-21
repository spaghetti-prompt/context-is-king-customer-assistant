# Context Is King - Customer Support Assistant

A Next.js app used in the course to teach the Vercel AI SDK with tool calling, approvals, and UI message streaming.

## What this demo covers
- `useChat` with tool calls + approval responses
- `streamText` API route with tools and a mocked data layer
- UI message parts inspector for debugging and teaching
- A simpler `/simple` page that streams a mocked tool call to showcase unit testing with Vercel AI SDK

## setup

By default the examples expect a .env file in the root of the project with AI_GATEWAY_API_KEY
A key can be obtained at [https://vercel.com/ai-gateway](https://vercel.com/ai-gateway) with a $5/month free credit.

## Quickstart
1. `pnpm install`
2. `cp .env.example .env.local`
3. Add `AI_GATEWAY_API_KEY` (or swap the model provider in `app/api/chat/route.ts`)
4. `pnpm dev`
5. Open `http://localhost:3000` and `http://localhost:3000/simple`

Ask the assistant to get the user's orders, return items, or anything else you can think of.

Note: `/simple` uses a mocked UI message stream and does not call a model.

## Project map
- `app/page.tsx` — full UI + approval flow + JSON inspector
- `app/api/chat/route.ts` — `streamText` + tool calling
- `app/simple/page.tsx` — minimal `useChat` example
- `app/api/simple/route.ts` — mocked UI message stream
- `app/components/*` — message + order rendering

## AI SDK docs (quick links)
- useChat: https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-chat
- Tool calling: https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling
- Tool approvals in chat UIs: https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-tool-usage
- streamText: https://ai-sdk.dev/docs/reference/ai-sdk-core/stream-text
- UI message streams: https://ai-sdk.dev/docs/ai-sdk-ui/streaming-data
- UIMessage type: https://ai-sdk.dev/docs/reference/ai-sdk-ui/ui-message
- Choosing a provider / AI Gateway: https://ai-sdk.dev/docs/ai-sdk-core/choosing-a-provider
- Devtools: https://ai-sdk.dev/docs/ai-sdk-core/devtools

## Scripts
- `pnpm dev` — local dev server
- `pnpm devtools` — launch AI SDK Devtools
