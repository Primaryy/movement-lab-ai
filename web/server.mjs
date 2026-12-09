import http from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { resolve, extname, sep } from 'node:path'
import { createGzip } from 'node:zlib'

const DIST = resolve(process.env.DIST_DIR || new URL('./dist', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))
const PORT = Number(process.env.PORT || 8080)
const HOST = process.env.HOST || '0.0.0.0'
const LOCALES = new Set(['en', 'es', 'fr', 'de', 'pt', 'ja', 'ko'])

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
}

const COMPRESSIBLE = new Set([
  '.html', '.js', '.mjs', '.css', '.json', '.webmanifest', '.xml', '.txt', '.svg', '.wasm', '.glb',
])

function readBody(req, maxBytes = 256 * 1024) {
  return new Promise((resolveBody, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > maxBytes) {
        reject(new Error('Payload too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolveBody(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

async function handleAiProxy(req, res) {
  const baseUrl = (process.env.LLM_BASE_URL || '').trim().replace(/\/$/, '')
  const apiKey = (process.env.LLM_API_KEY || '').trim()
  if (!baseUrl || !apiKey) {
    res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ error: 'Server AI proxy not configured (set LLM_BASE_URL and LLM_API_KEY).' }))
    return
  }
  try {
    const raw = await readBody(req)
    const parsed = JSON.parse(raw || '{}')
    const upstreamUrl = baseUrl.endsWith('/chat/completions') ? baseUrl : `${baseUrl}/chat/completions`
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 50000)
    try {
      const upstream = await fetch(upstreamUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.LLM_MODEL || parsed.model || 'gpt-4o-mini',
          temperature: typeof parsed.temperature === 'number' ? parsed.temperature : 0.4,
          messages: parsed.messages,
          ...(parsed.response_format ? { response_format: parsed.response_format } : {}),
        }),
        signal: controller.signal,
      })
      const text = await upstream.text()
      res.writeHead(upstream.status, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(text)
    } finally {
      clearTimeout(timer)
    }
  } catch (err) {
    res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ error: err?.message || 'Upstream AI error' }))
  }
}

function resolve404(pathname) {
  const seg = pathname.split('/')[1]
  if (LOCALES.has(seg)) {
    const locFile = resolve(DIST, seg, '404.html')
    if (existsSync(locFile)) return locFile
  }
  return resolve(DIST, '404.html')
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
  let pathname
  try {
    pathname = decodeURIComponent(url.pathname)
  } catch {
    res.writeHead(400).end('Bad Request')
    return
  }

  if (pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('ok')
    return
  }

  if (pathname === '/api/ai/chat/completions' && req.method === 'POST') {
    handleAiProxy(req, res)
    return
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405).end('Method Not Allowed')
    return
  }

  const candidate = resolve(DIST, '.' + pathname)
  if (candidate !== DIST && !candidate.startsWith(DIST + sep)) {
    res.writeHead(403).end('Forbidden')
    return
  }

  // Redirect directory requests without trailing slash so relative ./ assets resolve properly
  let file = candidate
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!pathname.endsWith('/')) {
      res.writeHead(301, { Location: `${pathname}/${url.search}` })
      res.end()
      return
    }
    file = resolve(file, 'index.html')
  }

  let status = 200
  if (!existsSync(file) || !statSync(file).isFile()) {
    status = 404
    file = resolve404(pathname)
  }

  const ext = extname(file).toLowerCase()
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
  }

  if (status === 200) {
    if (pathname.startsWith('/assets/')) {
      headers['Cache-Control'] = 'public, max-age=31536000, immutable'
    } else if (/^\/(models|draco|previews)\//.test(pathname)) {
      headers['Cache-Control'] = 'public, max-age=604800'
    } else if (ext === '.html' || ext === '.xml' || ext === '.txt' || pathname === '/sw.js') {
      headers['Cache-Control'] = 'public, max-age=0, must-revalidate'
    }
  } else {
    headers['Cache-Control'] = 'no-store'
  }

  const acceptsGzip = COMPRESSIBLE.has(ext) && /\bgzip\b/i.test(req.headers['accept-encoding'] || '')
  if (acceptsGzip) {
    headers['Content-Encoding'] = 'gzip'
    headers['Vary'] = 'Accept-Encoding'
  }

  res.writeHead(status, headers)
  if (req.method === 'HEAD') {
    res.end()
    return
  }

  const stream = createReadStream(file)
  stream.on('error', () => { if (!res.headersSent) res.writeHead(500); res.end() })
  if (acceptsGzip) stream.pipe(createGzip()).pipe(res)
  else stream.pipe(res)
})

server.listen(PORT, HOST, () => {
  console.log(`Movement Lab AI static server listening on http://${HOST}:${PORT} (dist: ${DIST})`)
})
