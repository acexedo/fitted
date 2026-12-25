import { getStore } from '@netlify/blobs'
import { gather, rare, type Keep } from '../../src/engine/feeds.ts'
import { countries } from '../../src/engine/geo.ts'
import { MONTH, type Job, type Type } from '../../src/engine/job.ts'
import { roles } from '../../src/engine/roles.ts'

/* Collects the openings on the server. It only accepts countries and kinds of work it knows, so it cannot be used to fetch
   anything else, and Netlify keeps each answer for an hour, so the feeds are asked rarely however many people visit. */
const known = new Set(roles.map((r) => r.search))
const get = async (url: string, headers: Record<string, string> = {}) => {
  const r = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'Fitted (job matching site)', ...headers }, signal: AbortSignal.timeout(8000) })
  if (!r.ok) throw new Error(`${r.status}`)
  return r.json()
}

/* Netlify's own storage when it is there, and this process's memory when it is not, as while developing. */
const memory = new Map<string, unknown>()
const store = {
  async read(k: string): Promise<unknown> { try { return await getStore('fitted').get(k, { type: 'json' }) } catch { return memory.get(k) } },
  async write(k: string, v: unknown) { memory.set(k, v); try { await getStore('fitted').setJSON(k, v) } catch { /* memory has it */ } },
}
const keep: Keep = async <T>(name: string, hours: number, make: () => Promise<T>) => {
  const key = `feed-2-${name}`, had = (await store.read(key)) as { at: number; data: T } | null | undefined
  if (had && Date.now() - had.at < hours * 3600e3) return had.data
  try { const data = await make(); await store.write(key, { at: Date.now(), data }); return data } catch (e) {
    if (had && Date.now() - had.at < 48 * 3600e3) return had.data
    throw e
  }
}

/** A short name for a text, so what was seen can be remembered without keeping the post itself. */
export function short(s: string) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36) }
type Seen = Record<string, [first: number, last: number]>
/** Some sites give an old post a new date to look fresh. Remembering when each one was first seen shows it. */
export function remember(seen: Seen, jobs: Job[], today: number): Seen {
  const out: Seen = {}
  for (const k in seen) if (today - seen[k][1] < 150) out[k] = seen[k]
  for (const j of jobs) {
    const keys = [short(j.id), short(`${j.company}|${j.title}|${j.cities.join()}|${j.text.slice(0, 600)}`.toLowerCase())]
    /* A post that was gone for six weeks and is back may be a new opening, so it starts again. */
    const old = keys.map((k) => out[k]).filter((x) => x && today - x[1] <= 42)
    const first = Math.min(Math.floor(j.at / 86400), today, ...old.map((x) => x[0]))
    for (const k of keys) out[k] = [first, today]
    if (first * 86400 < j.at - 2 * 86400) j.first = first * 86400
  }
  return out
}

export default async (req: Request) => {
  const q = new URL(req.url).searchParams
  const country = q.get('country') ?? countries[0], searches = [...new Set(q.getAll('q'))].filter((x) => known.has(x)).slice(0, 3).sort()
  const type = (q.get('type') ?? '') as Type
  if (type && !rare[type]) return Response.json({ error: 'Unknown type of job.' }, { status: 400 })
  if (!countries.includes(country) || !searches.length) return Response.json({ error: 'Unknown country or kind of work.' }, { status: 400 })
  const out = await gather(country, searches, get, { key: process.env.HIMALAYAS_API_KEY, type, keep })
  try { await store.write('seen', remember(((await store.read('seen')) ?? {}) as Seen, out.jobs, Math.floor(Date.now() / 86400e3))) } catch { /* the answer is still good without it */ }
  out.jobs = out.jobs.filter((j) => Date.now() / 1000 - j.at < MONTH)
  /* Finding no part-time jobs is an answer; finding no jobs at all means the feeds are down. */
  const fine = out.jobs.length > 0 || (!!type && !out.missed.length)
  const whole = fine && !out.missed.length
  return Response.json(out, { status: fine ? 200 : 502, headers: { 'Cache-Control': 'public, max-age=0, must-revalidate', ...(fine && { 'Netlify-CDN-Cache-Control': whole ? 'public, durable, s-maxage=3600, stale-while-revalidate=21600' : 'public, s-maxage=600', 'Netlify-Vary': 'query=country|q|type' }) } })
}
export const config = { path: '/api/jobs' }
