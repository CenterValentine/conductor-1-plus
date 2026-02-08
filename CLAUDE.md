# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js application showcasing the AI SDK with multiple examples of AI provider integrations (OpenAI, Anthropic, Google, DeepSeek, xAI, etc.) and various AI patterns including tool use, MCP (Model Context Protocol) integration, streaming, and agent architectures.

## Development Commands

- **Install dependencies**: `pnpm install`
- **Run development server**: `pnpm dev` (starts Next.js on http://localhost:3000)
- **Build for production**: `pnpm build`
- **Start production server**: `pnpm start`
- **Lint code**: `pnpm lint`

## Required Environment Variables

Create a `.env.local` file based on `.env.local.example`:

- `OPENAI_API_KEY` - Required for OpenAI examples
- `ASSISTANT_ID` - Required for OpenAI Assistant examples
- `BLOB_READ_WRITE_TOKEN` - Required for file attachments (Vercel Blob)
- `FIREWORKS_API_KEY` - Required for reasoning examples
- `REDIS_URL` - Required for resumable streams

Additional provider API keys may be needed depending on which examples you're working with.

## Architecture

### Directory Structure

- **`/app`** - Next.js App Router with 80+ example routes. Each route demonstrates a specific AI SDK pattern or provider integration.
  - **`/app/api`** - API routes that implement chat endpoints, streaming responses, and agent handlers
  - **`/app/[example-name]`** - Page routes for each example with corresponding UI

- **`/agent`** - Agent definitions using `ToolLoopAgent` from AI SDK. Each agent file configures:
  - Model provider and model ID
  - Provider-specific options (reasoning effort, reasoning summary, etc.)
  - Tools and callbacks

- **`/tool`** - Custom tool definitions (weather, PDF fetch, image generation, etc.) that can be composed into agents

- **`/components`** - React components for rendering UI
  - **`/components/tool`** - Specialized views for rendering tool outputs (shell, code execution, web search, etc.)
  - **`/components/ui`** - Base UI components
  - **`/components/ai-elements`** - AI-specific UI components

- **`/util`** - Utility functions
  - **`chat-store.ts`** - File-based chat persistence (demo implementation)
  - **`/mcp`** - MCP server utilities for integrating Model Context Protocol

- **`/lib`** - Helper libraries
  - **`apply-diff.ts`** - Diff application utilities
  - **`apply-patch-file-editor.ts`** - Patch file editing
  - **`utils.ts`** - General utilities

### Key Patterns

#### 1. Agent Pattern

Agents are defined in `/agent` using the `ToolLoopAgent` class:

```typescript
import { ToolLoopAgent } from 'ai';
import { providerName } from '@ai-sdk/provider-name';

export const myAgent = new ToolLoopAgent({
  model: providerName('model-id'),
  providerOptions: { /* provider-specific options */ },
  onStepFinish: ({ request }) => { /* logging/debugging */ },
});
```

#### 2. API Route Pattern

API routes in `/app/api/[route-name]/route.ts` follow this pattern:

```typescript
import { streamText, convertToModelMessages } from 'ai';
import { provider } from '@ai-sdk/provider';

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: provider('model-id'),
    messages: await convertToModelMessages(messages),
    // tools, system prompts, etc.
  });

  return result.toUIMessageStreamResponse();
}
```

For agent-based routes, use `agent.chat()` instead of `streamText()`.

#### 3. MCP Integration

MCP servers are initialized in `/util/mcp/handler.ts` using stateless transport:

- Each POST request creates a new server instance for isolation
- Tools are registered via `server.tool()` with Zod schemas
- The handler converts Next.js Request to IncomingMessage for MCP transport

#### 4. Tool Definition

Custom tools in `/tool` define:
- Input schema (using Zod or Valibot)
- Execute function that returns tool results
- Optional approval requirements

#### 5. Chat Persistence

The `util/chat-store.ts` provides file-based persistence:
- `createChat()` - Creates a new chat with unique ID
- `saveChat()` - Saves entire message array
- `loadChat()` - Loads chat by ID
- `appendMessageToChat()` - Appends single message

This is a demo implementation; production should use a database.

### TypeScript Configuration

- Path aliases: `@/*` maps to repository root, `@component/*` and `@util/*` for specific directories
- Composite project with references to AI SDK packages (../../packages/*)
- Strict mode enabled

### Styling

- TailwindCSS for styling
- shadcn/ui component library (configured via `components.json`)
- Custom animations via `tailwindcss-animate`

## Working with Examples

Each example in the `/app` directory is self-contained and demonstrates a specific pattern:

- **chat-*** - Chat-based examples with various providers and features
- **use-chat-*** - Frontend hook usage examples (useChat from @ai-sdk/react)
- **use-object-*** - Object streaming examples
- **mcp-*** - Model Context Protocol examples
- **test-*** - Provider-specific test cases

When adding new examples:
1. Create a new route in `/app/[example-name]`
2. Add corresponding API route in `/app/api/[example-name]/route.ts`
3. Define agent in `/agent` if using agent pattern
4. Create custom tools in `/tool` if needed
5. Add specialized UI components in `/components/tool` if needed

## MCP (Model Context Protocol)

The MCP integration uses stateless transport for serverless environments:

- Each request creates an isolated MCP server instance
- No session state is maintained between requests
- Tools are registered on each initialization
- Uses StreamableHTTPServerTransport for Next.js compatibility

## Testing Provider Integrations

When testing different AI providers:

1. Set the appropriate API key in `.env.local`
2. Navigate to the corresponding example route (e.g., `/chat-anthropic-tools`)
3. Check console logs for request/response debugging (many agents log with `console.dir`)
4. Use browser DevTools Network tab to inspect streaming responses
