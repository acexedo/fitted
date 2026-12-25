import type { Job } from './job.ts'
import type { Profile } from './profile.ts'
import { alike, roles, rolesIn, type Role } from './roles.ts'
import { find, skills } from './skills.ts'
import { degreeIn, lines, yearsIn, type Line, type Part } from './text.ts'

const weight: Record<Part, number> = { need: 1, do: 0.5, other: 0.3, nice: 0.3, skip: 0 }
export type Read = { job: Job; lines: (Line & { skills: string[]; years?: number; degree: number })[]; asks: Map<string, number>; roles: Role[]; years?: number; bag: Map<string, number> }

const stop = new Set('the and for with you our are will that this your have from who their they has its can not but all more into about other work team role experience years strong ability skills using within across including such what how job company based must well new also any use when where which than them were been being out over per etc join help make best great good high level time full part remote'.split(' '))
function bag(text: string) { const m = new Map<string, number>(); for (const w of text.toLowerCase().match(/[a-z][a-z+#.]{2,}/g) ?? []) { const t = w.replace(/\.+$/, '').replace(/(ing|ers|er|ed|es|s)$/, ''); if (t.length > 2 && !stop.has(w)) m.set(t, (m.get(t) ?? 0) + 1) } return m }

/** Reads one job once: what it asks for, how firmly, how many years, and what kind of work it is. */
export function read(job: Job): Read {
  const asks = new Map<string, number>()
  const add = (s: string, w: number) => asks.set(s, Math.max(asks.get(s) ?? 0, w))
  for (const h of find(job.title)) add(h.name, 1.4)
  const ls = lines(job.text).map((l) => {
    const names = l.part === 'skip' ? [] : [...new Set(find(l.text).map((h) => h.name))]
    names.forEach((n) => add(n, weight[l.part]))
    return { ...l, skills: names, years: l.part === 'skip' || l.part === 'nice' ? undefined : yearsIn(/experience|years['’]? (?:in|of|as)/i.test(l.text) ? l.text : ''), degree: l.part === 'skip' ? 0 : degreeIn(l.text) }
  })
  for (const [s, w] of asks) if (skills.get(s)!.group === 'soft') asks.set(s, w * 0.2)
  const firm = ls.filter((l) => l.years !== undefined && l.part === 'need').map((l) => l.years!)
  const any = ls.filter((l) => l.years !== undefined).map((l) => l.years!)
  return { job, lines: ls, asks, roles: rolesIn(job.title), years: firm.length ? Math.max(...firm.slice(0, 2)) : any[0], bag: bag(`${job.title} ${job.title} ${ls.filter((l) => l.part !== 'skip').map((l) => l.text).join(' ')}`) }
}

const floor: Record<string, number> = { 'Entry-level': 0, 'Mid-level': 2, Senior: 5, Manager: 5, Director: 8, Executive: 10 }
export type Fit = {
  read: Read; score: number; have: string[]; near: { ask: string; own: string }[]; lack: string[]
  asked: number; wants?: number; short: number; role: number; language?: string
}
export type Table = { reads: Read[]; rare: Map<string, number>; idf: Map<string, number> }
export function table(jobs: Job[]): Table {
  const reads = jobs.map(read)
  const df = new Map<string, number>(), dw = new Map<string, number>()
  for (const r of reads) { for (const s of r.asks.keys()) df.set(s, (df.get(s) ?? 0) + 1); for (const w of r.bag.keys()) dw.set(w, (dw.get(w) ?? 0) + 1) }
  const n = Math.max(reads.length, 10)
  /* A skill few jobs ask for says more about a job than one that every job lists. */
  return { reads, rare: new Map([...df].map(([s, c]) => [s, 0.6 + (0.8 * Math.log(n / c)) / Math.log(n)])), idf: new Map([...dw].map(([w, c]) => [w, Math.log(1 + n / c)])) }
}
function cosine(a: Map<string, number>, b: Map<string, number>, idf: Map<string, number>) {
  let dot = 0, x = 0, y = 0
  for (const [w, n] of a) { const i = idf.get(w); if (!i) continue; const v = (1 + Math.log(n)) * i; x += v * v; const m = b.get(w); if (m) dot += v * (1 + Math.log(m)) * i }
  for (const [w, n] of b) { const v = (1 + Math.log(n)) * (idf.get(w) ?? 0); y += v * v }
  return x && y ? dot / Math.sqrt(x * y) : 0
}

/** How well each job fits, best first. The parts that make up the score are kept, so the page can show its working. */
export function fit(t: Table, p: Profile): Fit[] {
  const own = new Set(p.skills)
  const mine = p.roles.map((n) => roles.find((r) => r.name === n)!).filter(Boolean)
  const me = bag(p.text)
  return t.reads.map((r) => one(r, own, mine, me, p, t)).sort((a, b) => b.score - a.score || b.read.job.at - a.read.job.at)
}
function one(r: Read, own: Set<string>, mine: Role[], me: Map<string, number>, p: Profile, t: Table): Fit {
  let got = 0, all = 0
  const have: string[] = [], lack: [string, number][] = [], near: Fit['near'] = []
  let language: string | undefined
  for (const [s, w] of r.asks) {
    const k = skills.get(s)!, v = w * (t.rare.get(s) ?? 1)
    if (k.group === 'language' && w >= 1 && !own.has(s)) language = s
    all += v
    if (own.has(s)) { got += v; if (k.group !== 'soft') have.push(s) }
    else {
      const n = k.near.find((x) => own.has(x))
      if (n) { got += v * 0.5; near.push({ ask: s, own: n }) } else if (k.group === 'soft') got += v * 0.6; else lack.push([s, v])
    }
  }
  /* A job that names only a skill or two is weak evidence either way, so it is pulled towards the middle. */
  const cover = (got + 0.45 * 1.3) / (all + 1.3)
  const role = !mine.length || !r.roles.length ? 0.4 : Math.max(...r.roles.slice(0, 2).map((x, i) => Math.max(...mine.map((m, j) => alike(m, x) * (1 - 0.06 * j)))* (1 - 0.1 * i)))
  const level = r.job.level.map((l) => floor[l]).filter((x) => x !== undefined)
  const wants = r.years ?? (level.length ? Math.min(...level) : undefined)
  const short = wants !== undefined && p.years !== undefined ? Math.max(0, wants - p.years) : 0
  let reach = p.years === undefined || wants === undefined ? 0.75 : short ? Math.max(0, 1 - short / (wants * 0.75 + 0.75)) : 1
  if (wants !== undefined && p.years !== undefined && r.job.level.includes('Entry-level') && p.years > 3) reach = p.years > 6 ? 0.6 : 0.8
  const words = Math.min(1, cosine(me, r.bag, t.idf) / 0.3)
  let s = 0.5 * cover + 0.28 * role + 0.14 * reach + 0.08 * words
  if (role < 0.3) s = Math.min(s, 0.42 + 0.2 * role)
  if (language) s = Math.min(s, 0.45)
  if (reach < 0.2) s = Math.min(s, 0.6)
  return { read: r, score: Math.round(Math.min(0.99, s) * 100), have, near, lack: lack.sort((a, b) => b[1] - a[1]).map(([x]) => x), asked: have.length + near.length + lack.length, wants, short, role, language }
}

export const GOOD = 70
/** Which single skill would bring the most jobs within reach. */
export function gains(t: Table, p: Profile, now: Fit[]): { skill: string; jobs: number }[] {
  const base = now.filter((f) => f.score >= GOOD).length
  const often = new Map<string, number>()
  now.filter((f) => f.role >= 0.5 && f.score >= 45).forEach((f) => f.lack.concat(f.near.map((n) => n.ask)).forEach((s) => { if (skills.get(s)!.group !== 'soft') often.set(s, (often.get(s) ?? 0) + 1) }))
  return [...often].sort((a, b) => b[1] - a[1]).slice(0, 24).map(([skill]) => ({ skill, jobs: fit(t, { ...p, skills: [...p.skills, skill] }).filter((f) => f.score >= GOOD).length - base })).filter((g) => g.jobs > 0).sort((a, b) => b.jobs - a.jobs).slice(0, 5)
}

export type Mark = 'yes' | 'part' | 'no' | ''
/** One line of a job against the CV: does it hold, and which line of the CV shows it. */
export function weigh(l: Read['lines'][number], p: Profile): { mark: Mark; proof?: string } {
  const own = new Set(p.skills)
  const hard = l.skills.filter((s) => skills.get(s)!.group !== 'soft')
  const parts: number[] = hard.map((s) => (own.has(s) ? 1 : skills.get(s)!.near.some((n) => own.has(n)) ? 0.5 : 0))
  if (l.years !== undefined && p.years !== undefined) parts.push(p.years >= l.years ? 1 : p.years >= l.years * 0.7 ? 0.5 : 0)
  if (l.degree && p.degree) parts.push(p.degree >= l.degree || /or equivalent|equivalent experience/i.test(l.text) ? 1 : 0.5)
  if (!parts.length) return { mark: '' }
  /* "React, Vue or Angular" is met by any one of them. */
  const either = hard.length > 1 && /\bor\b|\betc\b|e\.g\.|such as|similar|like\b/i.test(l.text)
  const sum = either ? Math.max(...parts.slice(0, hard.length)) : parts.reduce((a, b) => a + b, 0) / parts.length
  const s = hard.find((x) => own.has(x))
  return { mark: sum >= 0.99 ? 'yes' : sum > 0 ? 'part' : 'no', proof: s && p.seen[s] !== l.text ? p.seen[s] : undefined }
}
