// The ONLY place the app talks to the outside world.
// With an n8n address set, every call goes to n8n (which reads Supabase and
// WordPress). Without it, the app runs in demo mode on built-in data, with a
// read-only look at the public WordPress feed.
//
// Set the address in .env.local (or in N8N_BASE below):
//   VITE_N8N_BASE_URL=https://<your-n8n>/webhook
import { useEffect, useState } from 'react'
import { fetchTodayAlmanac, fetchFeed, ALMANAC_URL } from './almanac'

export const N8N_BASE = (import.meta.env.VITE_N8N_BASE_URL || 'https://clementoni.app.n8n.cloud/webhook').replace(/\/$/, '')
const DEFAULT_USER_ID = Number(import.meta.env.VITE_USER_ID || 1)
const DEFAULT_ANGIOLETTO_ID = Number(import.meta.env.VITE_ANGIOLETTO_ID || 3)
export const LIVE = Boolean(N8N_BASE)

// Paths agreed with n8n (change here if the webhook names differ)
export const ENDPOINTS = {
  login: '/login',
  cities: '/cities',
  home: '/home',
  checkin: '/checkin',
  request: '/request',
  requests: '/requests',
  requestDone: '/request/done',
  sentinelle: '/sentinelle',
}

async function call(path, { method = 'GET', query, body, ms = 8000 } = {}) {
  const url = new URL(N8N_BASE + path)
  if (query) Object.entries(query).forEach(([k, v]) => url.searchParams.set(k, v))
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ms)
  try {
    const res = await fetch(url, {
      method,
      signal: ctrl.signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`)
    const text = await res.text()
    return text ? JSON.parse(text) : {}
  } finally {
    clearTimeout(timer)
  }
}

// ---------- session (fake login for the hackathon) ----------
// Kept per browser tab (sessionStorage), so the demo can show the guest app
// in one window and the coordinator in another at the same time.

const SESSION_KEY = 'crd-session'

// The logged-in "user" is saved in localStorage (as agreed with n8n) and also
// per tab, so two windows can show two different people during the demo.
export function getSession() {
  try {
    const tab = sessionStorage.getItem(SESSION_KEY)
    if (tab) return JSON.parse(tab)
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    return user ? toSession(user) : null
  } catch {
    return null
  }
}

// Until n8n's /login also returns "role", use the roles of the demo people
// in Supabase (3 = Giulia, angioletto · 4 = Marco, coordinatore).
const ROLE_FALLBACK = { 3: 'angioletto', 4: 'coordinatore' }

function toSession(user) {
  return {
    user_id: user.id,
    role: user.role || ROLE_FALLBACK[user.id] || 'ospite',
    name: user.name || '',
    surname: user.surname || '',
    city_id: user.city_id ?? null,
  }
}

function saveSession(user) {
  try {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(toSession(user)))
    } else {
      localStorage.removeItem('user')
      sessionStorage.removeItem(SESSION_KEY)
    }
  } catch {
    /* ignore */
  }
}

export function currentUserId() {
  return getSession()?.user_id ?? DEFAULT_USER_ID
}

function currentAngiolettoId() {
  const s = getSession()
  return s?.role === 'angioletto' ? s.user_id : DEFAULT_ANGIOLETTO_ID
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// returns { ok: true, ...session } or { ok: false, error }
export async function login(email, password) {
  const mail = email.trim().toLowerCase()
  let user = null
  let error = ''
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 9000)
    const res = await fetch(N8N_BASE + ENDPOINTS.login, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: mail, password }),
      signal: ctrl.signal,
    })
    clearTimeout(timer)
    const data = await res.json().catch(() => ({}))
    if (data.authenticated && data.user) user = data.user
    else error = 'wrong'
  } catch {
    error = 'network'
  }
  if (!user) return { ok: false, error }
  saveSession(user)
  homeCache = null
  homePromise = null
  sentCache = null
  return { ok: true, ...toSession(user) }
}

export function logout() {
  saveSession(null)
  homeCache = null
  homePromise = null
}

// ---------- demo data (same shape n8n returns) ----------

const DEMO_CITIES = [{ id: 1, name: 'Roma' }]

const DEMO_GROUPS = [
  {
    id: 1,
    title: 'Passeggiata del mercoledì',
    description: 'Giro a piedi per San Lorenzo, ritrovo in piazza dell’Immacolata alle 10.',
    link: '',
  },
  {
    id: 2,
    title: 'Burraco al circolo',
    description: 'Partite a carte il venerdì pomeriggio, si gioca a coppie.',
    link: '',
  },
]

async function demoHome() {
  const out = { user: null, almanac: null, news: [], social_groups: DEMO_GROUPS, open_requests: [], mode: 'demo' }
  const [alm, feed] = await Promise.allSettled([fetchTodayAlmanac(), fetchFeed()])
  if (alm.status === 'fulfilled') {
    out.almanac = { title: alm.value.title, excerpt: alm.value.intro, link: alm.value.link || ALMANAC_URL }
  }
  if (feed.status === 'fulfilled') out.news = feed.value
  return out
}

// ---------- normalise what n8n sends ----------

function normNews(n) {
  return {
    id: 'n8n-' + (n.id ?? Math.random().toString(36).slice(2)),
    title: n.title || '',
    excerpt: n.excerpt || '',
    link: n.link || '',
    tags: Array.isArray(n.tags) ? n.tags : [],
    when: n.when || '',
    where: n.where || '',
  }
}

function normHome(h) {
  return {
    user: h.user || null,
    almanac: h.almanac || null,
    news: (h.news || []).map(normNews),
    social_groups: h.social_groups || [],
    open_requests: h.open_requests || [],
    mode: 'live',
  }
}

// ---------- public functions ----------

export async function getCities() {
  if (!LIVE) return DEMO_CITIES
  try {
    const r = await call(ENDPOINTS.cities)
    return Array.isArray(r) ? r : r.cities || DEMO_CITIES
  } catch {
    return DEMO_CITIES
  }
}

export async function getHome(userId = currentUserId()) {
  if (!LIVE) {
    const [d] = await Promise.all([demoHome(), wait(500)])
    return d
  }
  try {
    return normHome(await call(ENDPOINTS.home, { query: { user_id: userId }, ms: 5000 }))
  } catch {
    const d = await demoHome()
    return { ...d, mode: 'offline' }
  }
}

// returns { ok, at } ; never throws
export async function postCheckin(userId = currentUserId()) {
  if (!LIVE) return { ok: true, at: new Date().toISOString(), demo: true }
  try {
    return await call(ENDPOINTS.checkin, { method: 'POST', body: { user_id: userId } })
  } catch {
    return { ok: false }
  }
}

// type: 'help' | 'sos' | 'scam' ; returns { ok, id } ; never throws
export async function postRequest(type, notes, userId = currentUserId()) {
  if (!LIVE) return { ok: true, id: null, demo: true }
  try {
    return await call(ENDPOINTS.request, { method: 'POST', body: { user_id: userId, type, notes } })
  } catch {
    return { ok: false }
  }
}

export async function getOpenRequests(angiolettoId = currentAngiolettoId()) {
  if (!LIVE) return null // demo mode: dashboard uses local data
  try {
    const r = await call(ENDPOINTS.requests, { query: { angioletto_id: angiolettoId, done: 'false' } })
    return Array.isArray(r) ? r : r.requests || []
  } catch {
    return null
  }
}

export async function postRequestDone(id) {
  if (!LIVE) return { ok: true, demo: true }
  try {
    return await call(ENDPOINTS.requestDone, { method: 'POST', body: { id } })
  } catch {
    return { ok: false }
  }
}

// ---------- React hooks ----------

let homeCache = null
let homePromise = null
const homeListeners = new Set()

export function refreshHome() {
  homePromise = getHome().then((h) => {
    homeCache = h
    homeListeners.forEach((fn) => fn(h))
    return h
  })
  return homePromise
}

export function useHome() {
  const [home, setHome] = useState(homeCache)
  useEffect(() => {
    homeListeners.add(setHome)
    if (!homeCache && !homePromise) refreshHome()
    else if (homeCache) setHome(homeCache)
    return () => homeListeners.delete(setHome)
  }, [])
  return home // null while loading
}

let citiesCache = null
export function useCities() {
  const [cities, setCities] = useState(citiesCache || DEMO_CITIES)
  useEffect(() => {
    if (citiesCache) return
    getCities().then((c) => {
      citiesCache = c
      setCities(c)
    })
  }, [])
  return cities
}

// ---------- sentinel neighbours (angioletti) ----------
// GET /sentinelle?user_id=1 -> [{ id, name, surname, status_note, contact, ... }]
// Only the safe fields below are kept in the app.
const DEMO_SENTINELLE = [
  { id: 3, name: 'Giulia', surname: 'Bianchi', note: 'Vicina di pianerottolo di Maria, disponibile la sera.', contact: 'giulia.bianchi@example.org' },
]

function safeSentinel(x) {
  return {
    id: x.id,
    name: x.name || '',
    surname: x.surname || '',
    note: x.status_note || x.note || '',
    contact: x.contact || '',
  }
}

export async function getSentinelle(userId = currentUserId()) {
  if (!LIVE) return DEMO_SENTINELLE
  try {
    const r = await call(ENDPOINTS.sentinelle, { query: { user_id: userId }, ms: 6000 })
    const list = Array.isArray(r) ? r : r.sentinelle || []
    return list.map(safeSentinel)
  } catch {
    return DEMO_SENTINELLE
  }
}

let sentCache = null
const sentListeners = new Set()
let sentLoading = false
export function useSentinelle() {
  const [list, setList] = useState(sentCache)
  useEffect(() => {
    sentListeners.add(setList)
    if (!sentCache && !sentLoading) {
      sentLoading = true
      getSentinelle().then((l) => {
        sentCache = l
        sentLoading = false
        sentListeners.forEach((fn) => fn(l))
      })
    }
    return () => sentListeners.delete(setList)
  }, [])
  return list // null while loading
}

export function resetSentinelle() {
  sentCache = null
}
