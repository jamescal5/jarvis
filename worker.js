const MODEL = '@cf/meta/llama-3.1-8b-instruct-fast'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (url.pathname === '/api/chat' && request.method === 'POST') {
      if (!env.AI) {
        return json({ error: 'Cloudflare AI is not enabled for this Worker yet.' }, 503)
      }

      try {
        const body = await request.json()
        const system = typeof body.system === 'string' ? body.system.slice(0, 12000) : ''
        const incoming = Array.isArray(body.messages) ? body.messages.slice(-12) : []
        const messages = incoming
          .filter((message) =>
            message &&
            (message.role === 'user' || message.role === 'assistant') &&
            typeof message.content === 'string'
          )
          .map((message) => ({
            role: message.role,
            content: message.content.slice(0, 6000),
          }))

        if (!messages.length || messages[messages.length - 1].role !== 'user') {
          return json({ error: 'A user message is required.' }, 400)
        }

        const result = await env.AI.run(MODEL, {
          messages: [
            ...(system ? [{ role: 'system', content: system }] : []),
            ...messages,
          ],
          max_tokens: 700,
          temperature: 0.65,
        })

        const answer = typeof result?.response === 'string'
          ? result.response
          : result?.choices?.[0]?.message?.content

        if (typeof answer !== 'string' || !answer.trim()) {
          return json({ error: 'The AI model returned an empty response.' }, 502)
        }

        return json({ text: answer.trim(), model: MODEL })
      } catch (error) {
        return json({
          error: error instanceof Error ? error.message : 'Cloudflare AI request failed.',
        }, 502)
      }
    }

    return env.ASSETS.fetch(request)
  },
}

function json(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}
