// App state. The screen state lives here (and in localStorage, so two windows
// stay in sync in demo mode). Every real action is also sent to n8n through
// api.js: check-in, help requests, SOS and scam reports.

import { useSyncExternalStore } from 'react'
import { notifyN8n } from './n8n'
import { postCheckin, postRequest, postRequestDone } from './api'

const KEY = 'crd-state-v7'
export const CHECKIN_DEADLINE = '13:00'
export const ELDER_ID = 'p1' // Maria Rossi, user_id 1 in Supabase

function todayAt(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toDateString()
}

function seed() {
  return {
    settings: { textSize: 1, contrast: false, lang: 'it', voice: 'female', city: 'Roma', block: 'San Lorenzo, Isolato 4' },
    clockOverride: null, // "HH:MM" to simulate the time in the demo
    guests: [
      {
        id: 'p1',
        name: 'Maria Rossi',
        address: 'Via dei Glicini 8',
        city: 'Roma',
        block: 'Isolato 4',
        family: { name: 'Anna', rel: 'daughter' },
        angel: 'Giulia',
        lastCheckIn: null,
        paused: false,
        escalationStep: -1,
      },
      {
        id: 'p2',
        name: 'Giuseppe Esposito',
        address: 'Via del Tufo 3',
        city: 'Roma',
        block: 'Isolato 2',
        family: { name: 'Paolo', rel: 'son' },
        angel: 'Giulia',
        lastCheckIn: todayAt('08:41'),
        paused: false,
        escalationStep: -1,
      },
    ],
    coordinator: 'Marco',
    checkinSync: null, // 'sent' | 'failed' | 'demo'
    requests: [
      {
        id: 'r0',
        guestId: 'p2',
        text: 'Mi servirebbe una mano a portare su la spesa.',
        createdAt: todayAt('08:55'),
        status: 'accepted',
        volunteer: 'Giulia',
        eta: 'eta.15',
      },
    ],
    scams: [],
    emergencies: [],
    joined: [],
    // this week's neighbourhood activity (demo data, resets every Monday)
    rosaWeekBase: 1,
    neighbours: [
      { id: 'luca', name: 'Luca B.', count: 5 },
      { id: 'teresa', name: 'Teresa M.', count: 4 },
      { id: 'giuseppe', name: 'Giuseppe E.', count: 3 },
      { id: 'franca', name: 'Franca D.', count: 2 },
      { id: 'sergio', name: 'Sergio T.', count: 1 },
    ],
    congrats: [],
    // days Rosa opened the app (for the geranium), seeded with 3 earlier days
    checkinDays: [daysAgo(1), daysAgo(2), daysAgo(4)],
  }
}

let state = load()
const listeners = new Set()

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* storage not available: fall back to memory */
  }
  return seed()
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
}

function emit() {
  listeners.forEach((fn) => fn())
}

export function update(fn) {
  state = fn(structuredClone(state))
  save()
  emit()
}

export function resetDemo() {
  state = seed()
  save()
  emit()
}

// Sync between windows (elder window <-> coordinator window)
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      state = load()
      emit()
    }
  })
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useStore() {
  return useSyncExternalStore(subscribe, () => state)
}

// ---------- time helpers ----------

export function now(s = state) {
  if (!s.clockOverride) return new Date()
  return new Date(todayAt(s.clockOverride))
}

export function isToday(iso) {
  if (!iso) return false
  const d = new Date(iso)
  const t = new Date()
  return d.toDateString() === t.toDateString()
}

export function hhmm(iso) {
  return new Date(iso).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
}

// ok | waiting | missed | paused
export function guestStatus(guest, s = state) {
  if (guest.paused) return 'paused'
  if (isToday(guest.lastCheckIn)) return 'ok'
  const n = now(s)
  const deadline = new Date(todayAt(CHECKIN_DEADLINE))
  return n < deadline ? 'waiting' : 'missed'
}

// ---------- actions ----------

function guestInfo(id) {
  const g = state.guests.find((x) => x.id === id)
  if (!g) return { id }
  return {
    id: g.id,
    name: g.name,
    address: [g.address, g.block, g.city].filter(Boolean).join(', '),
    family: g.family.name,
    familyRelation: g.family.rel,
    neighbourOnWatch: g.angel,
  }
}

const uid = () => Math.random().toString(36).slice(2, 9)

const patchGuest = (id, fn) =>
  update((s) => {
    s.guests = s.guests.map((g) => (g.id === id ? fn(g) : g))
    return s
  })

export function checkIn(id) {
  notifyN8n('checkin', { guest: guestInfo(id) })
  if (id === ELDER_ID) {
    postCheckin().then((r) =>
      update((s) => {
        s.checkinSync = r.ok && !r.demo ? 'sent' : null // stay quiet until /checkin exists
        return s
      }),
    )
  }
  update((s) => {
    s.guests = s.guests.map((g) => (g.id === id ? { ...g, lastCheckIn: new Date().toISOString(), escalationStep: -1 } : g))
    const today = new Date().toDateString()
    if (id === ELDER_ID && !s.checkinDays.includes(today)) s.checkinDays.push(today)
    return s
  })
}

// Geranium: one growth step per day Rosa opened the app in the last 7 days,
// plus one per activity she joined. Flowers at 7. It never shrinks or dies.
export const GERANIUM_FULL = 7
export function geraniumGrowth(s = state) {
  const week = Date.now() - 7 * 864e5
  const days = s.checkinDays.filter((d) => new Date(d).getTime() >= week).length
  return Math.min(GERANIUM_FULL, days + s.joined.length)
}

export function addGrowthDay() {
  update((s) => {
    for (let n = 1; n < 7; n++) {
      const d = daysAgo(n)
      if (!s.checkinDays.includes(d)) {
        s.checkinDays.push(d)
        break
      }
    }
    return s
  })
}

export function checkInIfNeeded(id) {
  const g = state.guests.find((x) => x.id === id)
  if (g && !isToday(g.lastCheckIn)) checkIn(id)
}

export function clearCheckIn(id) {
  patchGuest(id, (g) => ({ ...g, lastCheckIn: null, escalationStep: -1 }))
}

export function setPaused(id, paused) {
  patchGuest(id, (g) => ({ ...g, paused }))
}

export function nextEscalation(id) {
  const g = state.guests.find((x) => x.id === id)
  if (g) notifyN8n('missed_checkin', { guest: guestInfo(id), step: g.escalationStep + 1 })
  patchGuest(id, (g) => ({ ...g, escalationStep: Math.min(g.escalationStep + 1, ESCALATION.length - 1) }))
}

export function setSettings(patch) {
  update((s) => {
    s.settings = { ...s.settings, ...patch }
    return s
  })
}

export function setClock(value) {
  update((s) => {
    s.clockOverride = value
    return s
  })
}

export function sendRequest(guestId, text) {
  notifyN8n('help_request', { guest: guestInfo(guestId), request: text })
  const id = uid()
  update((s) => {
    s.requests.unshift({ id, guestId, text, createdAt: new Date().toISOString(), status: 'open' })
    return s
  })
  postRequest('help', text).then((r) => {
    if (r && r.id != null) {
      update((s) => {
        s.requests = s.requests.map((x) => (x.id === id ? { ...x, serverId: r.id } : x))
        return s
      })
    }
  })
}

export function acceptRequest(id, volunteer, eta) {
  const r = state.requests.find((x) => x.id === id)
  if (r) notifyN8n('help_accepted', { guest: guestInfo(r.guestId), request: r.text, volunteer })
  update((s) => {
    s.requests = s.requests.map((r) => (r.id === id ? { ...r, status: 'accepted', volunteer, eta } : r))
    return s
  })
}

export function closeRequest(id) {
  const r = state.requests.find((x) => x.id === id)
  if (r && r.serverId != null) postRequestDone(r.serverId)
  update((s) => {
    s.requests = s.requests.map((r) => (r.id === id ? { ...r, status: 'done' } : r))
    return s
  })
}

export function reportScam(guestId, kind) {
  notifyN8n('scam_report', { guest: guestInfo(guestId), kind })
  postRequest('scam', kind)
  update((s) => {
    s.scams.unshift({ id: uid(), guestId, kind, createdAt: new Date().toISOString(), status: 'new' })
    return s
  })
}

export function broadcastScam(id) {
  const x = state.scams.find((y) => y.id === id)
  if (x) notifyN8n('scam_broadcast', { kind: x.kind, city: guestInfo(x.guestId).address })
  update((s) => {
    s.scams = s.scams.map((x) => (x.id === id ? { ...x, status: 'broadcast' } : x))
    return s
  })
}

export function toggleJoin(activityId) {
  update((s) => {
    s.joined = s.joined.includes(activityId)
      ? s.joined.filter((a) => a !== activityId)
      : [...s.joined, activityId]
    return s
  })
}

// Escalation steps (text lives in i18n.js as esc.0 ... esc.3)
export function sendCongrats(id) {
  notifyN8n('congrats', { from: guestInfo(ELDER_ID).name, to: id })
  update((s) => {
    if (!s.congrats.includes(id)) s.congrats.push(id)
    return s
  })
}

export const ESCALATION = ['esc.0', 'esc.1', 'esc.2', 'esc.3']

// City (required) and block (optional) for Rosa: saved in settings and on her guest record.
export function setLocation(patch) {
  update((s) => {
    s.settings = { ...s.settings, ...patch }
    s.guests = s.guests.map((g) =>
      g.id === ELDER_ID ? { ...g, city: s.settings.city, block: s.settings.block } : g,
    )
    return s
  })
}

// SOS: a short message to all the guest's angioletti (n8n POST /request).
// Returns the n8n result so the screen can confirm only when it really arrived.
export function raiseEmergency(guestId, message = '') {
  const text = message.trim() || 'SOS'
  notifyN8n('sos', { guest: guestInfo(guestId), message: text })
  update((s) => {
    const open = s.emergencies.find((e) => e.guestId === guestId && e.status !== 'closed')
    if (open) {
      s.emergencies = s.emergencies.map((e) => (e === open ? { ...e, message: text, createdAt: new Date().toISOString(), status: 'open' } : e))
    } else {
      s.emergencies.unshift({ id: uid(), guestId, message: text, createdAt: new Date().toISOString(), status: 'open' })
    }
    return s
  })
  return postRequest('sos', 'SOS: ' + text)
}

export function setEmergency(id, status) {
  update((s) => {
    s.emergencies = s.emergencies.map((e) => (e.id === id ? { ...e, status } : e))
    return s
  })
}

// Fill the guest's details from n8n's GET /home "user" object.
const REL = { figlia: 'daughter', figlio: 'son', nipote: 'grandson' }
export function applyUser(user) {
  if (!user) return
  update((s) => {
    s.guests = s.guests.map((g) => {
      if (g.id !== ELDER_ID) return g
      const fam = Array.isArray(user.family) && user.family[0]
      return {
        ...g,
        name: [user.name, user.surname].filter(Boolean).join(' ') || g.name,
        city: user.city || g.city,
        block: user.block ?? g.block,
        address: user.address ?? g.address,
        angel: user.angioletto?.name || g.angel,
        family: fam ? { name: fam.name, rel: REL[fam.relation] || fam.relation || 'daughter' } : g.family,
        paused: typeof user.paused === 'boolean' ? user.paused : g.paused,
        lastCheckIn: user.last_checkin && isToday(user.last_checkin) ? user.last_checkin : g.lastCheckIn,
      }
    })
    if (user.city) s.settings = { ...s.settings, city: user.city }
    return s
  })
}

export function setAngelName(name) {
  const me = state.guests.find((g) => g.id === ELDER_ID)
  if (!me || me.angel === name) return
  update((s) => {
    s.guests = s.guests.map((g) => (g.id === ELDER_ID ? { ...g, angel: name } : g))
    return s
  })
}

// Show the logged-in person (name from the login answer, family from demo data).
const DEMO_FAMILY = { 1: { name: 'Anna', rel: 'daughter' }, 2: { name: 'Paolo', rel: 'son' } }
export function applySession(session) {
  if (!session) return
  update((s) => {
    s.guests = s.guests.map((g) =>
      g.id === ELDER_ID
        ? {
            ...g,
            name: [session.name, session.surname].filter(Boolean).join(' ') || g.name,
            family: DEMO_FAMILY[session.user_id] || { name: '', rel: 'other' },
            address: session.user_id === 1 ? g.address : '',
            block: session.user_id === 1 ? g.block : '',
          }
        : g,
    )
    return s
  })
}
