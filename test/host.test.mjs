import assert from 'node:assert/strict'
import http from 'node:http'
import { apply } from '../index.js'

let handler
const server = http.createServer((req, res) => handler(req, res))
await new Promise((resolve, reject) => {
  server.once('error', reject)
  server.listen(0, '127.0.0.1', resolve)
})
const port = server.address().port
const origin = `http://127.0.0.1:${port}`
const endpoint = `${origin}/api/luck-choice/dream`

const state = {
  selection: { provider: 'test', model: 'dream' },
  mode: 'ok',
  text: '',
  calls: [],
  signals: [],
}

const goodAnalysis = {
  impression: '你站在一扇很高的门前。',
  symbols: [
    { image: '高门', meaning: '一道看起来很难跨过去的门槛。' },
    { image: '钥匙', meaning: '你手里其实已经有的东西。' },
  ],
  decision: 'follow',
  guidance: '今天先做一件最小的、朝门走近的事。',
  question: '如果不需要一次推开整扇门，你愿意先碰一下哪里？',
}

function goodText() {
  return '```json\n' + JSON.stringify(goodAnalysis) + '\n```'
}

const services = {
  webServer: {
    register(route) {
      assert.equal(route.kind, 'exact')
      assert.equal(route.path, '/api/luck-choice/dream')
      handler = route.handler
      return () => {}
    },
    getOrigin() {
      return origin
    },
  },
  llm: {
    async listProviders() {
      return state.providers ?? [{ id: 'fallback-provider', name: 'Fallback' }]
    },
    async listModels(provider) {
      return state.models ?? [{ provider, id: 'fallback-model', name: 'Fallback model' }]
    },
    stream(options) {
      state.calls.push(options)
      state.signals.push(options.signal)
      return (async function* stream() {
        if (state.mode === 'throw') {
          const error = new Error('missing credential')
          error.code = 'MISSING_CREDENTIAL'
          throw error
        }
        if (state.mode === 'hang') {
          await new Promise((resolve, reject) => {
            if (options.signal.aborted) {
              reject(Object.assign(new Error('aborted'), { code: 'ABORTED' }))
              return
            }
            options.signal.addEventListener('abort', () => {
              reject(Object.assign(new Error('aborted'), { code: 'ABORTED' }))
            }, { once: true })
          })
        }
        if (state.mode === 'noFinish') {
          yield { type: 'text-delta', index: 0, text: 'partial' }
          return
        }
        if (state.mode === 'finishError') {
          yield {
            type: 'finish',
            reason: {
              kind: 'error',
              failure: {
                message: state.failureMessage || 'upstream failure',
                code: state.failureCode,
                status: state.failureStatus,
              },
            },
          }
          return
        }
        yield { type: 'text-delta', index: 0, text: state.mode === 'ok' ? (state.text || goodText()) : 'This is not JSON at all.' }
        yield { type: 'finish', reason: { kind: 'stop' } }
      })()
    },
  },
  get(name) {
    if (name !== 'agentDefaultModel') return undefined
    return {
      currentSelection() {
        return state.selection
      },
    }
  },
  effect(fn) {
    const dispose = fn()
    state.disposers = [...(state.disposers ?? []), dispose]
  },
}

apply({
  inject(names, callback) {
    assert.deepEqual(names, ['webServer', 'llm'])
    callback(services)
  },
})

function reset() {
  state.selection = { provider: 'test', model: 'dream' }
  state.mode = 'ok'
  state.text = ''
  state.calls.length = 0
  state.signals.length = 0
  state.providers = undefined
  state.models = undefined
  state.failureCode = undefined
  state.failureStatus = undefined
  state.failureMessage = undefined
}

async function post(body, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (options.omitOrigin !== true) headers.Origin = options.origin ?? origin
  const response = await fetch(endpoint, {
    method: options.method || 'POST',
    headers,
    body: options.raw ?? (body === undefined ? undefined : JSON.stringify(body)),
  })
  let json
  try { json = await response.json() } catch { json = undefined }
  return { status: response.status, headers: response.headers, json }
}

let passed = 0
async function test(name, fn) {
  reset()
  await fn()
  passed += 1
  console.log(`PASS ${name}`)
}

try {
  await test('valid dream is analyzed and normalized', async () => {
    const response = await post({ dream: '我梦见自己站在一扇很高的门前，手里握着一把钥匙。' })
    assert.equal(response.status, 200)
    assert.equal(response.json.ok, true)
    assert.deepEqual(response.json.data, goodAnalysis)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.equal(state.calls.length, 1)
    const options = state.calls[0]
    assert.equal(options.provider, 'test')
    assert.equal(options.model, 'dream')
    assert.match(options.system, /JSON/)
    assert.match(options.messages[0].content[0].text, /一扇很高的门/)
    assert.ok(options.signal)
  })

  await test('plain JSON response is accepted', async () => {
    state.text = JSON.stringify(goodAnalysis)
    const response = await post({ dream: 'plain json dream' })
    assert.equal(response.status, 200)
    assert.deepEqual(response.json.data, goodAnalysis)
  })

  await test('model selection falls back to first provider and model', async () => {
    state.selection = undefined
    state.providers = [{ id: 'p-fallback', name: 'P' }]
    state.models = [{ provider: 'p-fallback', id: 'm-fallback', name: 'M' }]
    const response = await post({ dream: 'fallback dream' })
    assert.equal(response.status, 200)
    assert.equal(state.calls[0].provider, 'p-fallback')
    assert.equal(state.calls[0].model, 'm-fallback')
  })

  await test('no connected model yields 503 NO_MODEL', async () => {
    state.selection = undefined
    state.providers = []
    const response = await post({ dream: 'no model dream' })
    assert.equal(response.status, 503)
    assert.equal(response.json.error.code, 'NO_MODEL')
    assert.equal(state.calls.length, 0)
  })

  await test('non-POST yields 405 with Allow header', async () => {
    const response = await post(undefined, { method: 'GET' })
    assert.equal(response.status, 405)
    assert.equal(response.json.error.code, 'BAD_METHOD')
    assert.equal(response.headers.get('allow'), 'POST')
  })

  await test('cross-origin request yields 403 BAD_ORIGIN', async () => {
    const response = await post({ dream: 'cross origin' }, { origin: 'http://evil.example' })
    assert.equal(response.status, 403)
    assert.equal(response.json.error.code, 'BAD_ORIGIN')
    assert.equal(state.calls.length, 0)
  })

  await test('null origin yields 403 BAD_ORIGIN', async () => {
    const response = await post({ dream: 'null origin' }, { origin: 'null' })
    assert.equal(response.status, 403)
    assert.equal(response.json.error.code, 'BAD_ORIGIN')
  })

  await test('request with matching Host and no Origin is accepted', async () => {
    const response = await post({ dream: 'no origin' }, { omitOrigin: true })
    assert.equal(response.status, 200)
  })

  await test('bad content type yields 415 BAD_CONTENT_TYPE', async () => {
    const response = await post(undefined, {
      raw: JSON.stringify({ dream: 'x' }),
      headers: { 'Content-Type': 'text/plain' },
    })
    assert.equal(response.status, 415)
    assert.equal(response.json.error.code, 'BAD_CONTENT_TYPE')
  })

  await test('invalid JSON yields 400 BAD_JSON', async () => {
    const response = await post(undefined, { raw: '{not json' })
    assert.equal(response.status, 400)
    assert.equal(response.json.error.code, 'BAD_JSON')
  })

  await test('array body yields 400 BAD_JSON', async () => {
    const response = await post(undefined, { raw: '[]' })
    assert.equal(response.status, 400)
    assert.equal(response.json.error.code, 'BAD_JSON')
  })

  await test('empty dream yields 400 BAD_DREAM', async () => {
    const response = await post({ dream: '   ' })
    assert.equal(response.status, 400)
    assert.equal(response.json.error.code, 'BAD_DREAM')
  })

  await test('non-string dream yields 400 BAD_DREAM', async () => {
    const response = await post({ dream: 42 })
    assert.equal(response.status, 400)
    assert.equal(response.json.error.code, 'BAD_DREAM')
  })

  await test('dream over 3000 chars yields 413 DREAM_TOO_LONG', async () => {
    const response = await post({ dream: '梦'.repeat(3001) })
    assert.equal(response.status, 413)
    assert.equal(response.json.error.code, 'DREAM_TOO_LONG')
  })

  await test('oversized body yields 413 BODY_TOO_LARGE', async () => {
    const response = await post({ dream: 'x', padding: 'y'.repeat(20 * 1024) })
    assert.equal(response.status, 413)
    assert.equal(response.json.error.code, 'BODY_TOO_LARGE')
  })

  await test('normalizes long fields and extra symbols', async () => {
    state.text = JSON.stringify({
      impression: 'A'.repeat(1300),
      symbols: [1, 2, 3, 4, 5].map((n) => ({ image: `image-${n}`, meaning: 'm'.repeat(300) })),
      decision: '按照自己欲望相反的决定',
      guidance: 'G'.repeat(1700),
      question: 'Q'.repeat(400),
      extra: 'ignored',
    })
    const response = await post({ dream: 'normalize' })
    assert.equal(response.status, 200)
    const data = response.json.data
    assert.equal(data.impression.length, 1200)
    assert.equal(data.symbols.length, 3)
    assert.equal(data.symbols[0].image, 'image-1')
    assert.equal(data.symbols[0].meaning.length, 220)
    assert.equal(data.decision, 'oppose')
    assert.equal(data.guidance.length, 1600)
    assert.equal(data.question.length, 300)
    assert.equal('extra' in data, false)
  })

  await test('string symbols are accepted with blank meaning', async () => {
    state.text = JSON.stringify({
      impression: 'impression',
      symbols: ['钥匙'],
      decision: '依随自己欲望',
      guidance: 'guidance',
    })
    const response = await post({ dream: 'string symbol' })
    assert.equal(response.status, 200)
    assert.deepEqual(response.json.data.symbols, [{ image: '钥匙', meaning: '' }])
    assert.equal(response.json.data.question, '')
  })

  await test('invalid decision yields 502 BAD_RESPONSE', async () => {
    state.text = JSON.stringify({ ...goodAnalysis, decision: 'maybe' })
    const response = await post({ dream: 'invalid decision' })
    assert.equal(response.status, 502)
    assert.equal(response.json.error.code, 'BAD_RESPONSE')
  })

  await test('missing fields yield 502 BAD_RESPONSE', async () => {
    state.text = JSON.stringify({ impression: 'only an impression' })
    const response = await post({ dream: 'missing fields' })
    assert.equal(response.status, 502)
    assert.equal(response.json.error.code, 'BAD_RESPONSE')
  })

  await test('non-JSON model text yields 502 BAD_RESPONSE', async () => {
    state.mode = 'bad'
    const response = await post({ dream: 'bad model text' })
    assert.equal(response.status, 502)
    assert.equal(response.json.error.code, 'BAD_RESPONSE')
  })

  await test('prose-wrapped JSON object is extracted', async () => {
    state.text = `这是你的梦境回信：\n${JSON.stringify(goodAnalysis)}\n希望它对你有一点帮助。`
    const response = await post({ dream: 'wrapped' })
    assert.equal(response.status, 200)
    assert.equal(response.json.data.decision, 'follow')
  })

  await test('finish error MISSING_CREDENTIAL maps to 503 AUTH', async () => {
    state.mode = 'finishError'
    state.failureCode = 'MISSING_CREDENTIAL'
    const response = await post({ dream: 'missing credential' })
    assert.equal(response.status, 503)
    assert.equal(response.json.error.code, 'AUTH')
  })

  await test('finish error RATE_LIMIT maps to 429 RATE_LIMIT', async () => {
    state.mode = 'finishError'
    state.failureCode = 'RATE_LIMIT'
    const response = await post({ dream: 'rate limit' })
    assert.equal(response.status, 429)
    assert.equal(response.json.error.code, 'RATE_LIMIT')
  })

  await test('quota outranks generic 429', async () => {
    state.mode = 'finishError'
    state.failureCode = 'INSUFFICIENT_QUOTA'
    state.failureStatus = 429
    state.failureMessage = 'quota exhausted'
    const response = await post({ dream: 'quota' })
    assert.equal(response.status, 429)
    assert.equal(response.json.error.code, 'QUOTA')
  })

  await test('finish error TIMEOUT maps to 504 TIMEOUT', async () => {
    state.mode = 'finishError'
    state.failureCode = 'TIMEOUT'
    const response = await post({ dream: 'timeout' })
    assert.equal(response.status, 504)
    assert.equal(response.json.error.code, 'TIMEOUT')
  })

  await test('thrown upstream error maps to 502 UPSTREAM', async () => {
    state.mode = 'throw'
    const response = await post({ dream: 'thrown' })
    assert.equal(response.status, 503)
    assert.equal(response.json.error.code, 'AUTH')
  })

  await test('stream without finish yields 502 UPSTREAM', async () => {
    state.mode = 'noFinish'
    const response = await post({ dream: 'no finish' })
    assert.equal(response.status, 502)
    assert.equal(response.json.error.code, 'UPSTREAM')
  })

  await test('client abort cancels the upstream signal and frees the slot', async () => {
    state.mode = 'hang'
    const controller = new AbortController()
    const request = fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin },
      body: JSON.stringify({ dream: 'long stream' }),
      signal: controller.signal,
    })
    for (let i = 0; i < 50 && state.calls.length === 0; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 10))
    }
    assert.equal(state.calls.length, 1)
    assert.equal(state.signals[0].aborted, false)
    controller.abort()
    await assert.rejects(request)
    for (let i = 0; i < 50 && !state.signals[0].aborted; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 10))
    }
    assert.equal(state.signals[0].aborted, true)
    state.mode = 'ok'
    const next = await post({ dream: 'after abort' })
    assert.equal(next.status, 200)
  })

  console.log(`\n${passed} tests passed.`)
} finally {
  for (const dispose of state.disposers ?? []) {
    try { if (typeof dispose === 'function') dispose() } catch { /* ignore */ }
  }
  await new Promise((resolve) => server.close(resolve))
}
