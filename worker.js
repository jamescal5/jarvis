const MODEL = '@cf/meta/llama-3.1-8b-instruct-fast'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (url.pathname.startsWith('/api/gmail/')) {
      try { return await gmailRoute(request, env, url) }
      catch (error) {
        console.error('CALYX Gmail error:', error)
        return json({ error: 'Gmail request failed. Check the Gmail configuration and try again.' }, 502)
      }
    }

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return json({ ok: true, service: 'calyx-ai', aiConfigured: Boolean(env.AI), model: MODEL })
    }

    if (url.pathname === '/api/chat' && request.method === 'POST') {
      if (!env.AI) return json({ error: 'Cloudflare Workers AI binding is missing. Deploy this app with wrangler.jsonc.' }, 503)
      let body
      try { body = await request.json() } catch { return json({ error: 'Request body must be valid JSON.' }, 400) }
      const system = typeof body?.system === 'string' ? body.system.slice(0, 12000) : ''
      const incoming = Array.isArray(body?.messages) ? body.messages.slice(-12) : []
      const messages = incoming.filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string').map((m) => ({ role: m.role, content: m.content.slice(0, 6000) }))
      if (!messages.length || messages[messages.length - 1].role !== 'user') return json({ error: 'A user message is required.' }, 400)
      try {
        const result = await env.AI.run(MODEL, { messages: [...(system ? [{ role: 'system', content: system }] : []), ...messages], max_tokens: 700, temperature: 0.65 })
        const answer = typeof result?.response === 'string' ? result.response : result?.choices?.[0]?.message?.content
        if (typeof answer !== 'string' || !answer.trim()) return json({ error: 'The AI model returned an empty response.' }, 502)
        return json({ text: answer.trim(), model: MODEL })
      } catch (error) {
        console.error('CALYX Workers AI request failed:', error)
        return json({ error: error instanceof Error ? error.message : 'Cloudflare AI request failed.' }, 502)
      }
    }
    return env.ASSETS.fetch(request)
  },
}

async function gmailRoute(request, env, url) {
  if (!env.GMAIL_DB || !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.GMAIL_TOKEN_KEY) {
    return json({ error: 'Gmail is not configured yet. Add the GMAIL_DB binding and Google OAuth secrets in Cloudflare.' }, 503)
  }
  const path = url.pathname
  if (path === '/api/gmail/status' && request.method === 'GET') {
    const row = await env.GMAIL_DB.prepare('SELECT email FROM gmail_tokens WHERE id = 1').first()
    return json({ connected: Boolean(row), email: row?.email ?? null })
  }
  if (path === '/api/gmail/connect' && request.method === 'GET') {
    const state = randomToken()
    await env.GMAIL_DB.prepare('INSERT OR REPLACE INTO gmail_oauth_states (state, expires_at) VALUES (?, ?)').bind(state, Date.now() + 10 * 60 * 1000).run()
    const redirect = gmailRedirectUri(url, env)
    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: redirect,
      response_type: 'code',
      access_type: 'offline',
      prompt: 'consent',
      scope: 'openid email https://www.googleapis.com/auth/gmail.modify https://www.googleapis.com/auth/gmail.compose',
      state,
    })
    return Response.redirect('https://accounts.google.com/o/oauth2/v2/auth?' + params.toString(), 302)
  }
  if (path === '/api/gmail/callback' && request.method === 'GET') {
    const state = url.searchParams.get('state')
    const code = url.searchParams.get('code')
    if (!state || !code) return json({ error: 'Google did not return an authorization code.' }, 400)
    const valid = await env.GMAIL_DB.prepare('SELECT state FROM gmail_oauth_states WHERE state = ? AND expires_at > ?').bind(state, Date.now()).first()
    await env.GMAIL_DB.prepare('DELETE FROM gmail_oauth_states WHERE state = ?').bind(state).run()
    if (!valid) return json({ error: 'The Gmail connection expired. Start again from CALYX.' }, 400)
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: gmailRedirectUri(url, env), grant_type: 'authorization_code' }),
    })
    const tokens = await tokenResponse.json()
    if (!tokenResponse.ok || !tokens.refresh_token) return json({ error: 'Google did not provide a refresh token. Disconnect CALYX in Google account permissions and reconnect.' }, 400)
    const profile = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', { headers: { authorization: 'Bearer ' + tokens.access_token } }).then((r) => r.json())
    const encrypted = await encryptToken(tokens.refresh_token, env.GMAIL_TOKEN_KEY)
    await env.GMAIL_DB.prepare('INSERT OR REPLACE INTO gmail_tokens (id, email, refresh_token, updated_at) VALUES (1, ?, ?, ?)').bind(profile.email ?? 'Google account', encrypted, Date.now()).run()
    const session = randomToken()
    await env.GMAIL_DB.prepare('INSERT INTO gmail_sessions (token_hash, expires_at) VALUES (?, ?)').bind(await sha256(session), Date.now() + 30 * 24 * 60 * 60 * 1000).run()
    return new Response(null, { status: 302, headers: { location: new URL('/?gmail=connected', url.origin).toString(), 'set-cookie': 'calyx_gmail_session=' + session + '; HttpOnly; Secure; SameSite=Lax; Path=/api/gmail; Max-Age=2592000' } })
  }
  const cookie = request.headers.get('cookie') ?? ''
  const session = cookie.match(/(?:^|;\\s*)calyx_gmail_session=([a-f0-9]{64})(?:;|$)/)?.[1]
  const sessionRow = session ? await env.GMAIL_DB.prepare('SELECT token_hash FROM gmail_sessions WHERE token_hash = ? AND expires_at > ?').bind(await sha256(session), Date.now()).first() : null
  if (!sessionRow) return json({ error: 'Gmail session expired. Reconnect your account.' }, 401)
  if (request.method === 'POST' && request.headers.get('origin') !== url.origin) return json({ error: 'Cross-origin Gmail request blocked.' }, 403)
  if (path === '/api/gmail/disconnect' && request.method === 'POST') {
    await env.GMAIL_DB.prepare('DELETE FROM gmail_tokens WHERE id = 1').run()
    await env.GMAIL_DB.prepare('DELETE FROM gmail_sessions').run()
    return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json', 'set-cookie': 'calyx_gmail_session=; HttpOnly; Secure; SameSite=Lax; Path=/api/gmail; Max-Age=0', 'cache-control': 'no-store' } })
  }
  const accessToken = await gmailAccessToken(env)
  if (!accessToken) return json({ error: 'Connect Gmail first.' }, 401)
  if (path === '/api/gmail/messages' && request.method === 'GET') {
    const q = (url.searchParams.get('q') ?? 'in:inbox').slice(0, 300)
    const list = await googleApi('https://gmail.googleapis.com/gmail/v1/users/me/messages?' + new URLSearchParams({ q, maxResults: '15' }), accessToken)
    const messages = await Promise.all((list.messages ?? []).slice(0, 15).map(async (item) => {
      const m = await googleApi('https://gmail.googleapis.com/gmail/v1/users/me/messages/' + item.id + '?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Subject&metadataHeaders=Date', accessToken)
      const headers = Object.fromEntries((m.payload?.headers ?? []).map((h) => [h.name.toLowerCase(), h.value]))
      return { id: m.id, threadId: m.threadId, snippet: m.snippet ?? '', from: headers.from ?? '', to: headers.to ?? '', subject: headers.subject ?? '(no subject)', date: headers.date ?? '', unread: (m.labelIds ?? []).includes('UNREAD') }
    }))
    return json({ messages })
  }
  if (path === '/api/gmail/message' && request.method === 'GET') {
    const id = url.searchParams.get('id')
    if (!id || !/^[a-zA-Z0-9_-]{1,200}$/.test(id)) return json({ error: 'A valid message id is required.' }, 400)
    const m = await googleApi('https://gmail.googleapis.com/gmail/v1/users/me/messages/' + id + '?format=full', accessToken)
    return json({ id: m.id, snippet: m.snippet ?? '', body: extractText(m.payload), labels: m.labelIds ?? [] })
  }
  if (path === '/api/gmail/drafts' && request.method === 'POST') {
    const body = await request.json()
    const to = String(body?.to ?? '').trim()
    const subject = String(body?.subject ?? '').trim()
    const text = String(body?.body ?? '').trim()
    if (!to || !subject || !text || to.length > 320 || subject.length > 500 || text.length > 12000) return json({ error: 'Recipient, subject and message are required.' }, 400)
    const raw = 'To: ' + to + '\r\nSubject: ' + subject.replace(/[\r\n]/g, ' ') + '\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n' + text
    const draft = await googleApi('https://gmail.googleapis.com/gmail/v1/users/me/drafts', accessToken, { method: 'POST', body: JSON.stringify({ message: { raw: base64url(raw) } }) })
    return json({ ok: true, draftId: draft.id })
  }
  if (path === '/api/gmail/archive' && request.method === 'POST') {
    const body = await request.json()
    if (!body?.id || !/^[a-zA-Z0-9_-]{1,200}$/.test(body.id)) return json({ error: 'A valid message id is required.' }, 400)
    await googleApi('https://gmail.googleapis.com/gmail/v1/users/me/messages/' + body.id + '/modify', accessToken, { method: 'POST', body: JSON.stringify({ removeLabelIds: ['INBOX'] }) })
    return json({ ok: true })
  }
  return json({ error: 'Unknown Gmail endpoint.' }, 404)
}

function gmailRedirectUri(url, env) { return env.GOOGLE_REDIRECT_URI || (url.origin + '/api/gmail/callback') }
async function gmailAccessToken(env) {
  const row = await env.GMAIL_DB.prepare('SELECT refresh_token FROM gmail_tokens WHERE id = 1').first()
  if (!row) return null
  const refresh = await decryptToken(row.refresh_token, env.GMAIL_TOKEN_KEY)
  const response = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, refresh_token: refresh, grant_type: 'refresh_token' }) })
  const tokens = await response.json()
  if (!response.ok || !tokens.access_token) throw new Error('Google token refresh failed')
  return tokens.access_token
}
async function googleApi(url, token, init = {}) {
  const response = await fetch(url, { ...init, headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json', ...(init.headers ?? {}) } })
  const data = await response.json()
  if (!response.ok) throw new Error('Gmail API request failed: ' + (data.error?.message ?? response.status))
  return data
}
function extractText(part) {
  if (!part) return ''
  if (part.mimeType === 'text/plain' && part.body?.data) return decodeBase64url(part.body.data)
  for (const child of part.parts ?? []) { const found = extractText(child); if (found) return found }
  return ''
}
function base64url(value) { const bytes = new TextEncoder().encode(value); let binary = ''; bytes.forEach((b) => binary += String.fromCharCode(b)); return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
function decodeBase64url(value) { const normal = value.replace(/-/g, '+').replace(/_/g, '/'); const binary = atob(normal); return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))) }
function randomToken() { const bytes = crypto.getRandomValues(new Uint8Array(32)); return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('') }
async function sha256(value) { const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)); return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('') }
async function tokenKey(encoded) { const raw = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)); if (raw.length !== 32) throw new Error('GMAIL_TOKEN_KEY must be base64-encoded 32-byte key'); return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']) }
async function encryptToken(value, encoded) { const key = await tokenKey(encoded); const iv = crypto.getRandomValues(new Uint8Array(12)); const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(value)); const out = new Uint8Array(iv.length + encrypted.byteLength); out.set(iv); out.set(new Uint8Array(encrypted), iv.length); return btoa(String.fromCharCode(...out)) }
async function decryptToken(value, encoded) { const key = await tokenKey(encoded); const bytes = Uint8Array.from(atob(value), (c) => c.charCodeAt(0)); const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12)); return new TextDecoder().decode(plain) }
function json(value, status = 200) { return new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }) }
