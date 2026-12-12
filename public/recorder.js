// Each pronunciation panel owns one temporary clip. Never persist or upload it.
export function compareVoice(root, stopSpeech, host = window) {
  const button = root.querySelector('[data-record]')
  const player = root.querySelector('audio')
  const status = root.querySelector('[role=status]')
  const remove = root.querySelector('[data-remove]')
  let alive = true,
    recorder,
    timer,
    url,
    stream
  function discard() {
    player.pause()
    player.removeAttribute('src')
    if (url) host.URL.revokeObjectURL(url)
    url = null
    player.hidden = remove.hidden = true
  }
  function release() {
    host.clearTimeout(timer)
    stream?.getTracks().forEach((track) => track.stop())
    stream = null
  }
  function reset(text) {
    button.disabled = false
    button.textContent = url ? 'Record again' : 'Record my voice'
    status.textContent = text
    recorder = null
    release()
  }
  function stop() {
    if (recorder?.state === 'recording') {
      button.disabled = true
      recorder.stop()
    }
    release()
  }
  player.onplay = stopSpeech
  remove.onclick = () => {
    discard()
    reset('Recording deleted.')
  }
  if (!host.navigator.mediaDevices?.getUserMedia || !host.MediaRecorder) {
    button.hidden = true
    status.textContent = 'Recording is unavailable here. Repeat the example aloud.'
  }
  button.onclick = async () => {
    if (recorder) return stop()
    stopSpeech()
    discard()
    button.disabled = true
    status.textContent = 'Waiting for microphone access…'
    try {
      stream = await host.navigator.mediaDevices.getUserMedia({ audio: true })
      if (!alive || !root.isConnected) return release()
      if (host.document.hidden) return reset('Recording paused. Try again when ready.')
      const current = new host.MediaRecorder(stream)
      recorder = current
      const chunks = []
      current.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      current.onerror = () => reset('Recording failed. Try again.')
      current.onstop = () => {
        if (!alive || recorder !== current) return
        if (!chunks.length) return reset('No sound recorded. Try again.')
        url = host.URL.createObjectURL(new Blob(chunks, { type: current.mimeType || chunks[0].type }))
        player.src = url
        player.hidden = remove.hidden = false
        reset('Play your voice, then compare it with the example.')
      }
      current.start()
      button.disabled = false
      button.textContent = 'Stop recording'
      status.textContent = 'Recording · Stops after 15 seconds'
      timer = host.setTimeout(stop, 15000)
    } catch {
      reset('Microphone unavailable. Check your permissions or practice aloud.')
    }
  }
  return {
    stop() {
      stop()
      player.pause()
    },
    close() {
      alive = false
      stop()
      discard()
    },
  }
}
