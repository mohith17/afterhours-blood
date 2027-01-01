// The SDK touches capture devices only after an explicit unmute.
export function initVoice() {
  const el = (id) => document.getElementById(id)
  const form = el('join'),
    mic = el('mic'),
    status = el('status')
  let room
  el('voice').onclick = () => el('table').showModal()
  function update() {
    form.hidden = !!room
    el('call').hidden = !room
    const on = room?.localParticipant.isMicrophoneEnabled
    el('voice').querySelector('span').textContent = room
      ? on
        ? 'Mic on'
        : 'Muted'
      : 'Voice table'
    mic.textContent = on ? 'Mute' : 'Unmute'
    const list = room
      ? [room.localParticipant, ...room.remoteParticipants.values()]
      : []
    el('people').replaceChildren(
      ...list.map((p) => {
        const item = document.createElement('li')
        item.textContent =
          (p.name || 'Guest') +
          (p === room.localParticipant ? ' (you)' : '') +
          (p.isMicrophoneEnabled ? ' · mic on' : ' · muted')
        return item
      }),
    )
  }
  form.onsubmit = async (e) => {
    e.preventDefault()
    const name = el('name').value.trim()
    if (!name) {
      status.textContent = 'Enter a nickname.'
      return
    }
    form.querySelector('button').disabled = true
    status.textContent = 'Joining…'
    let next
    try {
      const response = await fetch('/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      if (!response.ok) throw Error('Voice service unavailable')
      const { token, url } = await response.json()
      const { Room, RoomEvent, Track } = await import('livekit-client')
      next = new Room()
      next.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === Track.Kind.Audio)
          document.body.append(track.attach())
      })
      next.on(RoomEvent.TrackUnsubscribed, (track) =>
        track.detach().forEach((node) => node.remove()),
      )
      for (const key of [
        'ParticipantConnected',
        'ParticipantDisconnected',
        'TrackMuted',
        'TrackUnmuted',
        'TrackPublished',
        'LocalTrackPublished',
      ])
        next.on(RoomEvent[key], update)
      next.on(RoomEvent.Disconnected, () => {
        if (room !== next) return
        room = null
        update()
        status.textContent = 'Left the table.'
      })
      await next.connect(url, token)
      room = next
      status.textContent = ''
      update()
    } catch {
      await next?.disconnect()
      status.textContent =
        'Voice is unavailable. Start the local server with npm run dev to use the table.'
    } finally {
      form.querySelector('button').disabled = false
    }
  }
  mic.onclick = async () => {
    mic.disabled = true
    status.textContent = ''
    try {
      const me = room.localParticipant
      if (
        !me.isMicrophoneEnabled &&
        (
          await navigator.permissions
            ?.query({ name: 'microphone' })
            .catch(() => null)
        )?.state === 'denied'
      )
        throw Error('Microphone permission denied')
      await me.setMicrophoneEnabled(!me.isMicrophoneEnabled)
    } catch {
      status.textContent = 'Microphone unavailable. You can still listen.'
    } finally {
      mic.disabled = false
      update()
    }
  }
  el('leave').onclick = () => room?.disconnect()
  window.addEventListener('pagehide', () => room?.disconnect())
}
