// Sends app events to an n8n workflow (one webhook, n8n routes by "event").
// Set the address in a file called .env.local in the project folder:
//   VITE_N8N_WEBHOOK_URL=https://your-n8n/webhook/casa-riposo
// If it is empty, nothing is sent and the app works exactly the same.

export const N8N_URL = import.meta.env.VITE_N8N_WEBHOOK_URL || ''

export const lastSent = { event: '', at: '', ok: null }

export function notifyN8n(event, data = {}) {
  if (!N8N_URL) return
  const body = { event, at: new Date().toISOString(), ...data }
  fetch(N8N_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
    .then((r) => Object.assign(lastSent, { event, at: body.at, ok: r.ok }))
    .catch(() => Object.assign(lastSent, { event, at: body.at, ok: false }))
}
