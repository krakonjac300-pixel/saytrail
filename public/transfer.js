import { backupData, mergeBackup, readBackup, maxBackup } from './backup.js'

export function transfer({ phone, request, modal, dialog, refresh, toast }) {
  let pending
  const report = (msg) => {
    const notice = modal.querySelector('#fileStatus')
    if (notice) notice.textContent = msg
    else toast(msg)
  }
  const fail = () => report('Cannot open this backup. Check that it is a Saytrail JSON file under 8 MB.')
  async function preview(text) {
    pending = null
    try {
      if (text.length > maxBackup) return fail()
      const data = readBackup(JSON.parse(text))
      const state = await request('state')
      const result = mergeBackup(state, data)
      if (!modal.open) return
      pending = data
      dialog(
        'Merge progress',
        `<p>This adds ${result.added.length} practice sessions and ${result.prefs.saved.length - state.prefs.saved.length} bookmarks. Starting points are imported for courses without an existing placement. Existing sessions, course choices and reminder settings stay in place.</p>
        <button class="primary wide" id="merge">Merge backup</button><small id="fileStatus" role="status"></small>`,
      )
      modal.querySelector('#merge').onclick = async (e) => {
        if (!pending) return
        e.target.disabled = true
        try {
          const next = await request('restore', pending)
          pending = null
          modal.close()
          refresh(next)
          toast('Progress merged.')
        } catch {
          e.target.disabled = false
          report('Merge failed. Check free space and try again.')
        }
      }
    } catch {
      fail()
    }
  }
  if (phone) {
    window.onFileResult = (message, text) => {
      if (typeof text === 'string' && modal.open && modal.querySelector('#fileStatus')) preview(text)
      else if (message) report(message)
    }
  }
  modal.addEventListener('close', () => {
    if (!modal.open) pending = null
  })
  return async (action) => {
    if (action === 'export') {
      const json = JSON.stringify(backupData(await request('state')))
      const blob = new Blob([json], { type: 'application/json' })
      if (blob.size > maxBackup) return report('Progress exceeds the 8 MB transfer limit.')
      if (phone) return phone.writeBackup(json)
      const link = document.createElement('a')
      link.download = 'saytrail-' + new Date().toISOString().slice(0, 10) + '.json'
      link.href = URL.createObjectURL(blob)
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    } else if (phone) phone.readBackup()
    else {
      const file = document.createElement('input')
      file.type = 'file'
      file.accept = 'application/json,.json'
      file.onchange = async () => {
        const f = file.files[0]
        if (!f || f.size > maxBackup) return fail()
        try {
          await preview(await f.text())
        } catch {
          fail()
        }
      }
      file.click()
    }
  }
}
