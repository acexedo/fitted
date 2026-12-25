import { useSyncExternalStore } from 'react'
import type { Job, Place, Type } from './engine/job.ts'
import type { Profile } from './engine/profile.ts'
import { roles } from './engine/roles.ts'

/** What to show: hours, remote or not, and where. An empty word means any. */
export type Want = { type: Type | 'unsaid'; place: Place; city: string; /** posted within this many days */ days: 0 | 1 | 3 | 7 }
export const any: Want = { type: '', place: '', city: '', days: 0 }
export type Mark = 'kept' | 'applied' | 'hidden'
type State = { me?: Profile; want: Want; more: string; marks: Record<string, Mark>; jobs?: Job[]; missed: string[]; bad: string; busy: boolean }
const KEY = 'fitted'
const saved = (): Partial<State> => { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} } }
let state: State = { want: any, more: '', marks: {}, missed: [], bad: '', busy: false, ...saved() }
state.want = { ...any, ...state.want } // plans saved before a filter existed do not have it
const ears = new Set<() => void>()
export const set = (v: Partial<State>) => {
  state = { ...state, ...v }
  if ('me' in v || v.marks || v.want) try { localStorage.setItem(KEY, JSON.stringify({ me: state.me, marks: state.marks, want: state.want })) } catch { /* it still works until the tab is closed */ }
  ears.forEach((f) => f())
}
export const useStore = () => useSyncExternalStore((f) => { ears.add(f); return () => ears.delete(f) }, () => state)
export const me = (v: Partial<Profile>) => set({ me: { ...state.me!, ...v } })
export const mark = (id: string, m: Mark) => { const { [id]: old, ...rest } = state.marks; set({ marks: old === m ? rest : { ...rest, [id]: m } }) }

/** Only the country and the names of the kinds of work are sent. The CV is not. */
export const query = (p: Profile) => new URLSearchParams([['country', p.country], ...p.roles.slice(0, 3).map((n) => ['q', roles.find((r) => r.name === n)?.search ?? ''])].filter(([, v]) => v)).toString()
let last = ''
const got = new Set<string>()
export async function load(p: Profile, again = false) {
  const q = query(p)
  if (q === last && !again) return
  last = q; got.clear()
  set({ busy: true, more: '', bad: '', jobs: undefined })
  try {
    const r = await fetch(`/api/jobs?${q}`)
    const d = await r.json()
    if (q !== last) return
    if (!r.ok || !d.jobs?.length) throw 0
    set({ jobs: d.jobs, missed: d.missed ?? [], busy: false })
  } catch { if (q === last) { last = ''; set({ busy: false, bad: navigator.onLine ? 'The job feeds are not answering right now.' : 'You are offline.' }) } }
}

/** Part-time jobs, contracts and internships are rare, so choosing one asks the feeds for more of exactly that. */
export async function fetchMore(p: Profile, type: Type) {
  const q = query(p)
  if (!state.jobs || got.has(type)) return
  got.add(type)
  set({ more: type })
  try {
    const d = await fetch(`/api/jobs?${q}&type=${encodeURIComponent(type)}`).then((r) => (r.ok ? r.json() : { jobs: [] }))
    if (q === last && state.jobs) { const has = new Set(state.jobs.map((j) => j.id)); const fresh = (d.jobs as Job[]).filter((j) => !has.has(j.id)); if (fresh.length) set({ jobs: [...state.jobs, ...fresh] }) }
  } catch { got.delete(type) }
  if (state.more === type) set({ more: '' })
}
