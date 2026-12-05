const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '../ssb-browser-demo/dist')
const key = process.env.ARCHERLOG_PREVIEW_KEY
if (!key || !/^[A-Za-z0-9+/]{43}=$/.test(key)) {
  throw new Error('Set ARCHERLOG_PREVIEW_KEY to the SSB preview public key (base64)')
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  .replace(/<head([^>]*)>/i, '<head$1><script>window.archerlogPreviewKey=' +
    JSON.stringify(key) + '</script>')
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript',
  '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf'
}
const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end()
  let pathname
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname) }
  catch { return res.writeHead(400).end() }
  res.setHeader('Cache-Control', 'no-store')
  if (pathname === '/' || pathname === '/index.html') {
    return res.writeHead(200, { 'Content-Type': types['.html'] }).end(html)
  }
  // Do not cache a preview-specific peer identity via the service worker.
  if (pathname === '/sw.js') {
    return res.writeHead(200, { 'Content-Type': types['.js'] })
      .end("self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(self.registration.unregister()));")
  }
  const file = path.resolve(root, '.' + pathname)
  if (!file.startsWith(root + path.sep) || file.includes('\0')) return res.writeHead(404).end()
  const stream = fs.createReadStream(file)
  stream.once('error', () => {
    if (res.headersSent) res.destroy()
    else res.writeHead(404).end()
  })
  stream.once('open', () => {
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream')
    stream.pipe(res)
  })
})
server.on('upgrade', (req, socket, head) => {
  if (req.url !== '/ssb' || String(req.headers.upgrade).toLowerCase() !== 'websocket') {
    return socket.destroy()
  }
  socket.on('error', () => socket.destroy())
  const upstream = http.request({ hostname: '127.0.0.1', port: 19000, path: '/',
    headers: { ...req.headers, host: '127.0.0.1:19000' } })
  upstream.on('response', response => { response.resume(); socket.destroy() })
  upstream.on('error', () => socket.destroy())
  upstream.on('upgrade', (response, peer, first) => {
    peer.on('error', () => socket.destroy())
    socket.on('close', () => peer.destroy())
    peer.on('close', () => socket.destroy())
    const headers = []
    for (let i = 0; i < response.rawHeaders.length; i += 2) {
      headers.push(response.rawHeaders[i] + ': ' + response.rawHeaders[i + 1])
    }
    socket.write('HTTP/1.1 101 Switching Protocols\r\n' + headers.join('\r\n') + '\r\n\r\n')
    if (first.length) socket.write(first)
    if (head.length) peer.write(head)
    socket.pipe(peer).pipe(socket)
  })
  upstream.end()
})
server.listen(Number(process.env.PORT || 4321), '0.0.0.0')
