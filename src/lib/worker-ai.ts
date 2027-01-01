import { SYSTEM_PROMPT } from '../config'
import type { AskHandlers, Msg } from './anthropic'

let active: AbortController | null = null

function plainText(content: Msg['content']): string {
  if (typeof content === 'string') return content
  return content
    .map((part) => part.type === 'text' ? part.text : '')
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

    const raw = await response.text()
    let payload: { text?: string; error?: string }
    try {
      payload = JSON.parse(raw) as { text?: string; error?: string }
    } catch {
      throw new Error(
        response.status === 404
          ? 'CALYX AI is not deployed on this website yet. The site must be served by the Cloudflare Worker, not GitHub Pages.'
          : 'CALYX received a non-JSON response from its AI server. Check that the Cloudflare Worker is deployed and the /api/chat route is active.',
      )
    }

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
