import { spawn } from 'node:child_process'
import { randomUUID, randomBytes } from 'node:crypto'
import { createServer } from 'vite'
import { AccessToken, TrackSource } from 'livekit-server-sdk'
const host = '127.0.0.1',
  port = 5173
const origin = 'http://' + host + ':' + port
const children = []
const secret = randomBytes(32).toString('hex')
let web,
  closing = false
async function stop(code) {
  if (closing) return
  closing = true
  for (const child of children) child.kill()
  await web?.close()
  process.exitCode = code
}
function start(command, args = [], env = process.env) {
  const child = spawn(command, args, {
    env,
    stdio: ['ignore', 'inherit', 'inherit'],
  })
  children.push(child)
  child.on('error', (err) => {
    console.error(err.message)
    stop(1)
  })
  child.on('exit', () => stop(1))
}
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => stop(0))
// Sandbox-only voice table. Rotate the signing secret every time this process starts.
async function voice(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (
    req.method !== 'POST' ||
    req.headers.origin !== origin ||
    req.headers.host !== host + ':' + port ||
    req.headers['content-type'] !== 'application/json'
  ) {
    res.writeHead(403).end()
    return
  }
  try {
    let data = ''
    for await (const chunk of req) {
      data += chunk
      if (data.length > 512) throw Error()
    }
    const { name } = JSON.parse(data)
    if (typeof name !== 'string' || !name.trim() || name.length > 24)
      throw Error()
    const token = new AccessToken('local', secret, {
      identity: randomUUID(),
      name: name.trim(),
      ttl: '5m',
    })
    token.addGrant({
      roomJoin: true,
      room: 'rooftop',
      canPublishSources: [TrackSource.MICROPHONE],
      canPublishData: false,
    })
    res.setHeader('Content-Type', 'application/json')
    res.end(
      JSON.stringify({
        token: await token.toJwt(),
        url: 'ws://127.0.0.1:7880',
      }),
    )
  } catch {
    res.writeHead(400).end()
  }
}
try {
  web = await createServer({
    server: {
      host,
      port,
      strictPort: true,
      proxy: {
        '/api/health': {
          target: 'http://127.0.0.1:4100',
          rewrite: () => '/health',
        },
      },
    },
    plugins: [
      {
        name: 'local-table',
        configureServer(server) {
          server.middlewares.use('/api/voice', voice)
        },
      },
    ],
  })
  start('./build/rooftop')
  start('./.tools/livekit-server', ['--bind', host], {
    ...process.env,
    LIVEKIT_KEYS: 'local: ' + secret,
    LIVEKIT_CONFIG: JSON.stringify({
      rtc: {
        tcp_port: 7881,
        udp_port: 7882,
        enable_loopback_candidate: true,
        use_external_ip: false,
      },
    }),
  })
  await web.listen()
  web.printUrls()
} catch (e) {
  console.error(e)
  await stop(1)
}
