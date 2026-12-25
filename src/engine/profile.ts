import { roles, rolesIn } from './roles.ts'
import { find, skills } from './skills.ts'
import { degreeIn, yearsIn } from './text.ts'

export type Profile = {
  text: string; skills: string[]; /** the line of the CV that shows each skill */ seen: Record<string, string>
  roles: string[]; years?: number; degree: number; country: string
}
const months = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?'
const when = `(?:(${months})\\.?,?\\s+|(\\d{1,2})[/.])?((?:19|20)\\d{2})`
const span = new RegExp(`${when}\\s*(?:-|–|—|to|until)\\s*(?:${when}|(present|now|current|date|today|till date|ongoing))`, 'gi')
const order = months.split('|').map((m) => m.slice(0, 3))
const school = /\b(university|polytechnic|college|b\.?sc|m\.?sc|bachelor|master|degree|school|secondary|diploma|hnd|ond|certificate|waec|education)\b/i

/** Years of work: dated jobs added up without counting overlaps, or what the CV says outright if that is more. */
export function years(text: string, today = new Date()): number | undefined {
  const all: [number, number][] = []
  const end = today.getFullYear() * 12 + today.getMonth()
  const ls = text.split('\n')
  let study = false
  ls.forEach((l, i) => {
    if (/^\W*(education|academic|qualifications|certifications?|training|courses)\b/i.test(l) && l.length < 45) study = true
    else if (/^\W*(work|professional|employment|experience|career|projects?|volunteer)\b/i.test(l) && l.length < 45) study = false
    /* A line that is only a date belongs to the lines around it. */
    const near = l.replace(span, '').trim().length < 14 ? `${ls[i - 1] ?? ''} ${l} ${ls[i + 1] ?? ''}` : l
    for (const m of l.matchAll(span)) {
      if (study || (school.test(l) && !rolesIn(l).length) || (school.test(near) && !rolesIn(near).length)) continue
      const at = (mon?: string, num?: string, y?: string, last = false) => +y! * 12 + (mon ? order.findIndex((o) => mon.toLowerCase().startsWith(o)) : num ? Math.min(12, Math.max(1, +num)) - 1 : last ? 11 : 0)
      const a = at(m[1], m[2], m[3]), b = m[7] ? end : Math.min(end, at(m[4], m[5], m[6], true))
      if (b >= a && b - a < 600) all.push([a, b + 1])
    }
  })
  all.sort((x, y) => x[0] - y[0])
  let total = 0, to = -1
  for (const [a, b] of all) { total += Math.max(0, b - Math.max(a, to)); to = Math.max(to, b) }
  const said = Math.max(0, ...ls.filter((l) => /experience|professional|developer|engineer|designer|manager|over|career/i.test(l)).map((l) => yearsIn(l) ?? 0))
  const n = Math.max(said, Math.round(total / 6) / 2)
  return n || undefined
}

export function measure(text: string, country = 'Worldwide', today = new Date()): Profile {
  const clean = text.replace(/\r/g, '').replace(/\u00a0/g, ' ')
  const seen: Record<string, string> = {}
  const count = new Map<string, number>()
  for (const l of clean.split('\n')) for (const h of find(l)) {
    /* A full sentence is better proof than a list of words. */
    const old = seen[h.name], better = l.trim().length > 40 && !/[,|•].*[,|•].*[,|•]/.test(l)
    if (!old || (better && old.length <= 40)) seen[h.name] = l.trim().replace(/^[-•*·]\s*/, '')
    count.set(h.name, (count.get(h.name) ?? 0) + 1)
  }
  /* Titles near the top and in short lines say what someone does; a title inside a sentence says less. */
  const score = new Map<string, number>()
  clean.split('\n').map((l) => l.trim()).filter(Boolean).forEach((l, i) => {
    if (l.length > 160) return
    rolesIn(l).slice(0, 1).forEach((r) => { if (r.titles.some((t) => ` ${l.toLowerCase()} `.includes(t))) score.set(r.name, (score.get(r.name) ?? 0) + (i < 6 ? 3 : l.length < 70 ? 1.5 : 0.4)) })
  })
  /* With no title at all, the skills point to a field. */
  if (!score.size) { const f = new Map<string, number>(); count.forEach((n, s) => { const g = skills.get(s)!.group; if (g !== 'soft' && g !== 'language') f.set(g, (f.get(g) ?? 0) + Math.min(n, 3)) }); const top = [...f].sort((a, b) => b[1] - a[1])[0]; const r = top && roles.find((x) => x.field === top[0]); if (r) score.set(r.name, 1) }
  const top = [...score].sort((a, b) => b[1] - a[1])
  return { text: clean, skills: [...count].sort((a, b) => b[1] - a[1]).map(([n]) => n), seen, roles: top.filter(([, n]) => n >= top[0][1] * 0.3).slice(0, 3).map(([n]) => n), years: years(clean, today), degree: Math.max(0, ...clean.split('\n').map(degreeIn)), country }
}
