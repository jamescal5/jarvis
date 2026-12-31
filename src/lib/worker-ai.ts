import { SYSTEM_PROMPT } from '../config'
import type { AskHandlers, Msg } from './anthropic'

let active: AbortController | null = null

function plainText(content: Msg['content']): string {
  if (typeof content === 'string') return content
  return content
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join('\n')
}

export async function ask(
  history: Msg[],
  handlers: AskHandlers,
): Promise<{ text: string; tools: string[] }> {
  active?.abort()
  const controller = new AbortController()
  active = controller

  try {
    const messages = history
      .slice(-12)
      .map((message) => ({
        role: message.role,
        content: plainText(message.content),
      }))
      .filter((message) => message.content.trim())

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ system: SYSTEM_PROMPT, messages }),
      signal: controller.signal,
    })

    const payload = await response.json() as { text?: string; error?: string }
    if (!response.ok) {
      throw new Error(payload.error || `CALYX AI request failed (${response.status}).`)
    }
    if (!payload.text) throw new Error('CALYX AI returned an empty response.')

    if (!controller.signal.aborted) handlers.onText(payload.text)
    return { text: payload.text, tools: [] }
  } finally {
    if (active === controller) active = null
  }
}

export function cancel(): void {
  active?.abort()
  active = null
}

export function connectedLabels(): string[] {
  return ['Cloudflare AI']
}
