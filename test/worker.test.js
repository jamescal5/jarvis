import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../worker.js'

test('health endpoint reports AI binding status and model', async () => {
  const response = await worker.fetch(new Request('https://calyx.test/api/health'), { AI: {}, ASSETS: {} })
  const body = await response.json()
  assert.equal(response.status, 200)
  assert.equal(body.ok, true)
  assert.equal(body.aiConfigured, true)
  assert.equal(body.model, '@cf/meta/llama-3.1-8b-instruct-fast')
})

test('chat endpoint returns generated text from Workers AI', async () => {
  let receivedModel
  let receivedMessages
  const env = {
    AI: {
      run: async (model, input) => {
        receivedModel = model
        receivedMessages = input.messages
        return { response: 'Hello from CALYX.' }
      },
    },
    ASSETS: { fetch: async () => new Response('assets') },
  }
  const request = new Request('https://calyx.test/api/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ system: 'You are CALYX.', messages: [{ role: 'user', content: 'Say hello.' }] }),
  })
  const response = await worker.fetch(request, env)
  const body = await response.json()
  assert.equal(response.status, 200)
  assert.equal(body.text, 'Hello from CALYX.')
  assert.equal(receivedModel, '@cf/meta/llama-3.1-8b-instruct-fast')
  assert.deepEqual(receivedMessages, [
    { role: 'system', content: 'You are CALYX.' },
    { role: 'user', content: 'Say hello.' },
  ])
})

test('chat endpoint rejects malformed JSON', async () => {
  const request = new Request('https://calyx.test/api/chat', { method: 'POST', body: '{bad json' })
  const response = await worker.fetch(request, { AI: { run: async () => ({ response: 'no' }) } })
  assert.equal(response.status, 400)
  assert.equal((await response.json()).error, 'Request body must be valid JSON.')
})

test('chat endpoint rejects requests without a final user message', async () => {
  const request = new Request('https://calyx.test/api/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'assistant', content: 'Hi.' }] }),
  })
  const response = await worker.fetch(request, { AI: { run: async () => ({ response: 'no' }) } })
  assert.equal(response.status, 400)
})

test('non-API requests are served from the static asset binding', async () => {
  const env = { ASSETS: { fetch: async (request) => new Response(new URL(request.url).pathname) } }
  const response = await worker.fetch(new Request('https://calyx.test/'), env)
  assert.equal(response.status, 200)
  assert.equal(await response.text(), '/')
})
