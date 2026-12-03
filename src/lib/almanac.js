// DEMO MODE ONLY: direct WordPress reads, used when no n8n address is set.
// With n8n configured (see api.js) the app never calls WordPress directly.
// Today's Almanac from the team's WordPress (category "Almanacco").
// If the network fails or nothing is published, the app falls back to
// the built-in content, so the demo never breaks.
import { useEffect, useState } from 'react'

const SITE = 'https://public-api.wordpress.com/wp/v2/sites/linkedelders.wordpress.com/posts'
export const ALMANAC_URL = 'https://linkedelders.wordpress.com/'
const CATEGORY = 2095125

function todayMidnight() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T00:00:00`
}

async function getJson(url, ms = 6000) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ms)
  try {
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) throw new Error(String(res.status))
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

const clean = (s) => (s || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()

// Each paragraph that starts with <strong>Heading</strong> becomes a section.
// The first plain paragraph is the intro, an all-italic paragraph is the note.
export function parsePost(post) {
  const doc = new DOMParser().parseFromString(post.content?.rendered || '', 'text/html')
  const title = clean(new DOMParser().parseFromString(post.title?.rendered || '', 'text/html').body.textContent)
  const out = { title, intro: '', sections: [], note: '', link: post.link }

  doc.querySelectorAll('p').forEach((p) => {
    const strong = p.querySelector('strong')
    const text = clean(p.textContent)
    if (!text) return
    if (strong && p.firstElementChild === strong) {
      const heading = clean(strong.textContent)
      const body = clean(text.slice(text.indexOf(heading) + heading.length))
      out.sections.push({ heading, body })
    } else if (p.children.length === 1 && p.firstElementChild.tagName === 'EM' && clean(p.firstElementChild.textContent) === text) {
      out.note = text
    } else if (!out.intro) {
      out.intro = text
    } else {
      out.sections.push({ heading: '', body: text })
    }
  })
  return out
}

let cache = null

export async function fetchTodayAlmanac() {
  if (cache) return cache
  const base = `${SITE}?categories=${CATEGORY}&_embed`
  let posts = await getJson(`${base}&after=${todayMidnight()}`)
  // nothing published yet today: show the most recent one
  if (!Array.isArray(posts) || posts.length === 0) posts = await getJson(`${base}&per_page=1`)
  if (!Array.isArray(posts) || posts.length === 0) throw new Error('empty')
  cache = parsePost(posts[0])
  return cache
}

// status: 'loading' | 'live' | 'fallback'
export function useAlmanac() {
  const [state, setState] = useState({ status: cache ? 'live' : 'loading', data: cache })
  useEffect(() => {
    if (cache) return
    let alive = true
    fetchTodayAlmanac()
      .then((data) => alive && setState({ status: 'live', data }))
      .catch(() => alive && setState({ status: 'fallback', data: null }))
    return () => {
      alive = false
    }
  }, [])
  return state
}

// ---------------------------------------------------------------------------
// Tagged posts: the whole neighbourhood feed.
// Section tags decide where a post goes; badge tags add labels.
export const SECTION_TAGS = ['anti-truffe', 'notizie', 'attivita', 'gruppi', 'parrocchia', 'benessere', 'buongiorno']
export const BADGE_TAGS = ['urgente', 'al-chiuso', 'all-aperto']
const TAGS = `${SITE.replace('/posts', '')}/tags`

function stripLabel(s) {
  return s.replace(/[:\s]+$/, '').toLowerCase()
}

function toItem(post, idToSlug) {
  const parsed = parsePost(post)
  const tags = (post.tags || []).map((id) => idToSlug[id]).filter(Boolean)
  const pick = (word) => parsed.sections.find((x) => stripLabel(x.heading).startsWith(word))
  const when = pick('quando')
  const where = pick('dove')
  return {
    id: 'wp-' + post.id,
    date: post.date,
    link: post.link,
    excerpt: parsed.intro,
    tags,
    title: parsed.title,
    intro: parsed.intro,
    when: when?.body || '',
    where: where?.body || '',
    sections: parsed.sections.filter((x) => x !== when && x !== where),
    note: parsed.note,
  }
}

let feedCache = null

export async function fetchFeed() {
  if (feedCache) return feedCache
  const all = [...SECTION_TAGS, ...BADGE_TAGS]
  const tagList = await getJson(`${TAGS}?slug=${all.join(',')}&per_page=50`)
  const idToSlug = {}
  tagList.forEach((t) => (idToSlug[t.id] = t.slug))
  const sectionIds = tagList.filter((t) => SECTION_TAGS.includes(t.slug) || t.slug === 'urgente').map((t) => t.id)
  if (sectionIds.length === 0) throw new Error('no tags')
  const posts = await getJson(`${SITE}?tags=${sectionIds.join(',')}&per_page=40`)
  feedCache = posts.map((p) => toItem(p, idToSlug))
  return feedCache
}

export function useFeed() {
  const [state, setState] = useState({ status: feedCache ? 'live' : 'loading', items: feedCache || [] })
  useEffect(() => {
    if (feedCache) return
    let alive = true
    fetchFeed()
      .then((items) => alive && setState({ status: 'live', items }))
      .catch(() => alive && setState({ status: 'fallback', items: [] }))
    return () => {
      alive = false
    }
  }, [])
  return state
}

export const has = (item, ...tags) => tags.some((t) => item.tags.includes(t))
