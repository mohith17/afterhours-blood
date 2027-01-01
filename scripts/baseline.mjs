// Run with the path to the installed reference checkout and a disposable localhost server.
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { once } from 'node:events'
import assert from 'node:assert/strict'
const { io } = createRequire(resolve(process.argv[2], 'package.json'))(
  'socket.io-client',
)
function guest() {
  const socket = io('http://127.0.0.1:4000', {
    transports: ['websocket'],
    reconnection: false,
  })
  socket.on('room:sync', (state) => (socket.snapshot = state))
  return socket
}
const a = guest(),
  b = guest()
const token = crypto.randomUUID()
const ack = (peer, event, data) => peer.timeout(3000).emitWithAck(event, data)
async function measure(label, action) {
  const start = performance.now()
  await action()
  console.log(label, (performance.now() - start).toFixed(1), 'ms')
}
async function sync(peer, predicate) {
  const signal = AbortSignal.timeout(5000)
  while (!predicate(peer.snapshot)) await once(peer, 'room:sync', { signal })
}
try {
  const { code } = await ack(a, 'room:create', {
    gameId: 'mafia',
    playerName: 'One',
    playerToken: crypto.randomUUID(),
    startInLounge: true,
  })
  await measure('Join by code', async () => {
    assert.ok(
      (
        await ack(b, 'room:join', {
          code,
          playerName: 'Two',
          playerToken: token,
        })
      ).ok,
    )
    await sync(b, (s) => s?.room.players.length === 2)
  })
  for (const p of [a, b]) assert.ok(await ack(p, 'voice:relay', true))
  await measure('First relay packet', async () => {
    const packet = once(b, 'voice:audio', { signal: AbortSignal.timeout(5000) })
    a.emit('voice:audio', Buffer.alloc(1280, 1))
    assert.equal((await packet)[1].length, 1280)
  })
  await measure('Poison Cup challenge to both boards', async () => {
    a.emit('duo:challenge', {
      targetId: b.snapshot.selfId,
      gameId: 'poison-cup',
      privateBooth: false,
    })
    await sync(b, (s) => s.duo.incomingChallenges.length)
    b.emit('duo:respondChallenge', {
      challengeId: b.snapshot.duo.incomingChallenges[0].id,
      accept: true,
    })
    await Promise.all(
      [a, b].map((p) =>
        sync(p, (s) => s.duo.activeMatch?.gameId === 'poison-cup'),
      ),
    )
  })
  b.disconnect()
  b.snapshot = null
  await measure('Reconnect to active duel', async () => {
    b.connect()
    assert.ok((await ack(b, 'room:reconnect', { code, playerToken: token })).ok)
    await sync(b, (s) => s?.duo?.activeMatch?.gameId === 'poison-cup')
  })
} finally {
  a.disconnect()
  b.disconnect()
}
