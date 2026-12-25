import { covers, place, World } from './geo.ts'
import type { Job } from './job.ts'

/*
  Signs that applying would be a waste of time. Nobody can prove from the outside that a job is not real, so this gives its
  reasons and never deletes anything. One firm sign is enough; small signs only count together.
*/
export type Doubt = { ghost: boolean; why: string[] }
const month = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const M = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?'
/** The first full date in a piece of text. Dates like 03/04/2026 can be read two ways, so they are left alone. */
export function dateIn(s: string): number | undefined {
  let m = s.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${M},?\\s+(20\\d\\d)`, 'i'))
  if (m) return Date.UTC(+m[3], month.indexOf(m[2].toLowerCase()), +m[1], 23, 59) / 1000
  m = s.match(new RegExp(`\\b${M}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(20\\d\\d)`, 'i'))
  if (m) return Date.UTC(+m[3], month.indexOf(m[1].toLowerCase()), +m[2], 23, 59) / 1000
  m = s.match(/\b(20\d\d)-(\d\d)-(\d\d)\b/)
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], 23, 59) / 1000 : undefined
}
const pool = /talent (pool|community|network|pipeline|bank)|future (opportunit|opening|role|vacanc|consideration)|expressions? of interest|(general|open|speculative|spontaneous) application|evergreen|join (the|our) .{0,20}community|always hiring/i
const poolText = /\bevergreen (role|position|requisition|posting|job)|(not|n't) (currently|actively) (hiring|recruiting)|\bno (immediate|current|active|specific) (opening|vacanc)|not an? (immediate|current|active) (opening|vacancy)|this (posting|role|position|advert|listing|ad)?\s*(is|will be) (used )?(for|part of|to build)[^.\n]{0,40}(talent pool|pipeline|future)|(building|build) (a|our) (pipeline|pool) of|proactive(ly)? (recruit|sourc|pipelin)/i
const fee = /\b(registration|application|processing|training|onboarding|security|admin(istrative)?) (fee|deposit)\b|\bpay (for|a|the) (small )?(fee|deposit|training|kit)\b/i
const no = /\b(no|not|never|without|free|don't|doesn't|won't|zero|covers?|reimburse\w*|refund\w*)\b/i
const base = [
  /\b(?:must|need to|needs to|required to|have to)\s+(?:currently\s+|physically\s+)?(?:be\s+)?(?:currently\s+|physically\s+)?(?:based|located|reside|residents?|residing|live|living)\s+(?:in|within|of)\s+([^.;\n]{2,60})/gi,
  /\b(?:only|exclusively)\s+(?:open|available|considering|accepting|hiring)\s+(?:to\s+|for\s+|applications?\s+)?(?:from\s+)?(?:candidates|applicants|residents|people|those)?\s*(?:who are\s+)?(?:in|from|of|based in|located in|living in)\s+([^.;\n]{2,60})/gi,
  /\b(?:authori[sz]ed|authori[sz]ation|eligible|right|permit)\s+to\s+work\s+in\s+([^.;\n]{2,50})/gi,
  /\bremote\s*\(?(?:within|in)\s+(?:the\s+)?([^.;)\n]{2,40}?)\s*(?:only|\))/gi,
  /\b((?:US|U\.S\.|USA|UK|EU|Canada))[- ](?:based (?:candidates|applicants)|only|residents only|citizens only)\b/g,
]
/** The place a post insists on, when that rules out the person or contradicts "worldwide". */
function elsewhere(j: Job, country: string): string {
  for (const r of base) for (const m of j.text.matchAll(r)) {
    const said = m[1].replace(/\s+(and|or|with|to|for|where|during|as|if|but)\b(?=.*\b(have|be|work|able|time|overlap)\b).*$/i, '').trim()
    if (!place(said) || /time ?zone|hours|overlap/i.test(m[0]) || /\b(not|n't)\b[^.\n]{0,25}$/i.test(j.text.slice(Math.max(0, m.index - 30), m.index))) continue
    if (country === World ? j.world && covers(said, World) !== 'world' : covers(said, country) === 'no') return said.replace(/^the\s+/i, '').replace(/[,(].*$/, '').trim().slice(0, 40)
  }
  return ''
}
const days = (n: number) => Math.floor(n / 86400)

export function doubt(j: Job, country: string, now = Date.now() / 1000): Doubt {
  const firm: string[] = [], small: string[] = []
  const t = j.text
  if (pool.test(j.title)) firm.push('It is a list to join for later, not a job that is open now.')
  else { const m = t.match(poolText); if (m) firm.push('It says there is no opening right now, only a list for later.') }
  for (const l of t.split('\n')) if (/\b(clos(es|ing)|deadline|apply (by|before)|applications? (close|end|until)|valid until|expires?)\b/i.test(l)) { const d = dateIn(l); if (d && d < now) { firm.push('Its closing date has already passed.'); break } }
  if (j.first && now - j.first >= 30 * 86400) firm.push(`It was first seen ${days(now - j.first)} days ago and has been given a newer date since.`)
  const where = elsewhere(j, country)
  if (where) firm.push(country === World ? `It is listed as worldwide, but asks for someone in ${where}.` : `It asks for someone in ${where}.`)
  for (const m of t.matchAll(new RegExp(fee, 'gi'))) if (!no.test(t.slice(Math.max(0, m.index - 50), m.index + m[0].length + 25))) { firm.push('It asks you to pay. Real employers do not.'); break }

  const old = days(now - (j.first ?? j.at))
  if (old >= 21) small.push(`It has been up for ${old} days.`)
  if ((j.copies ?? 1) >= 3) small.push(`The same post appears ${j.copies} times.`)
  if (t.length < 450 || t.split(/\s+/).length < 70) small.push('It says very little about the job.')
  if (/\burgent(ly)?\b[^.\n]{0,20}\b(hir|recruit|need|requir)|\b(hir|recruit)\w*[^.\n]{0,12}\burgent/i.test(`${j.title}\n${t}`) && !/\b(clos(es|ing)|deadline)\b/i.test(t)) small.push('It calls itself urgent but gives no closing date.')
  if (!j.company || /^(confidential|anonymous|undisclosed|private|a client|n\/a)\b/i.test(j.company)) small.push('It does not say which company it is.')
  if (/\bcommission[- ]only\b|\b100% commission\b|\bunpaid\b(?! (leave|time|break|overtime))/i.test(t)) small.push('There is no fixed pay.')
  const start = t.match(new RegExp(`\\bstart(?:ing|s)?(?: date)?\\s*:?\\s*(?:in|on|from)?\\s*${M}\\s+(20\\d\\d)`, 'i'))
  if (start && Date.UTC(+start[2], month.indexOf(start[1].toLowerCase()) + 1, 1) / 1000 < now - 15 * 86400) small.push('Its start date is already behind us.')
  return { ghost: firm.length > 0 || small.length >= 2, why: [...firm, ...small] }
}
