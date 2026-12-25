/** Turns a job's HTML into plain lines: "## " starts a heading, "- " a list item. Runs where there is no DOM. */
const names: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', bull: '•', hellip: '…', euro: '€', pound: '£', trade: '™', reg: '®', eacute: 'é' }
export const unescape = (s: string) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => { if (e[0] !== '#') return names[e.toLowerCase()] ?? m; const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 31 && n < 0x110000 ? String.fromCodePoint(n) : ' ' })
export function plain(html: string): string {
  let s = html
  if (!/<[a-z]/i.test(s) && /&lt;[a-z]/i.test(s)) s = unescape(s)
  s = s.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '').replace(/[\r\n\t]+/g, ' ')
    .replace(/<li[^>]*>/gi, '\n- ').replace(/<h[1-6][^>]*>/gi, '\n## ').replace(/<br\s*\/?>/gi, '\n').replace(/<\/?(p|div|ul|ol|li|h[1-6]|tr|table|section|blockquote)\b[^>]*>/gi, '\n')
    /* A paragraph that is only bold text is a heading in all but name. */
    .replace(/\n\s*(?:<[^>]+>\s*)*<(strong|b)\b[^>]*>([^<\n]{3,80})<\/\1>\s*:?\s*(?:<\/[^>]+>\s*)*(?=\n|$)/gi, '\n## $2')
    .replace(/<[^>]+>/g, '')
  const out: string[] = []
  let mark = ''
  for (const raw of unescape(s).split('\n')) {
    const l = raw.replace(/\s+/g, ' ').trim()
    if (l === '-' || l === '##') { mark = `${l} `; continue }
    if (!l || l === '•') continue
    const t = l.replace(/^[•·▪●*–—-]\s+/, '- ')
    out.push(mark && !/^(- |## )/.test(t) ? mark + t : mark === '- ' && t.startsWith('## ') ? `- ${t.slice(3)}` : t)
    mark = ''
  }
  return out.filter((l) => !/^Originally posted on/i.test(l.replace(/^- /, ''))).join('\n')
}

export type Part = 'need' | 'nice' | 'do' | 'other' | 'skip'
const heads: [Part, RegExp][] = [
  ['nice', /nice[- ]to[- ]have|bonus|preferred|plus(es)?\b|desirable|extra credit|advantage|good to have/i],
  ['skip', /benefit|perks|we offer|what you('ll| will) get\b|offer you|compensation|why (join|work)|about us|who we are|about the company|company (overview|description)|equal opportunity|our (values|culture|mission|story|beliefs)|privacy|how to apply|hiring process|interview process|what to expect in|disclosure|take care of/i],
  ['need', /require|qualif|must[- ]have|who you are|about you|you have|you bring|you('ll| will) need|what we('re| are) looking for|looking for|skills|experience|ideal candidate|what you('ll)? need|to succeed|expertise|competenc|technolog|tech stack|you will use|profile/i],
  ['do', /responsib|what you('ll| will) (do|be doing|get to do)|you will|you'll|duties|the role|about the (role|job|position)|role overview|job (summary|description|overview)|day[- ]to[- ]day|your impact|key tasks/i],
]
export const headOf = (l: string): Part | undefined => (/^(## )?about (?!you\b|the (role|job|position|opportunity)|this)/i.test(l) ? 'skip' : undefined) ?? heads.find(([, r]) => r.test(l.replace(/[’‘`]/g, "'")))?.[0]
export type Line = { part: Part; text: string; item: boolean }
export function lines(text: string): Line[] {
  let part: Part = 'other'
  const out: Line[] = []
  for (const l of text.split('\n')) {
    const short = l.length < 70
    if (l.startsWith('## ') || (short && /:$/.test(l) && !l.startsWith('- '))) { const p = headOf(l); part = p ?? (l.startsWith('## ') ? 'other' : part); continue }
    const item = l.startsWith('- '), body = item ? l.slice(2) : l
    if (/equal opportunity|regardless of race|without regard to/i.test(body)) continue
    out.push({ part: !item && part === 'other' && /\b(must have|required|proven experience|minimum of \d|at least \d+ years)/i.test(body) ? 'need' : /\b(is|are|would be|considered)? ?(a (big |huge |strong )?plus|nice to have|an advantage|preferred but)\b/i.test(body) && part !== 'skip' ? 'nice' : part, text: body, item })
  }
  return out
}
const small: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }
/** "3+ years", "minimum of three years", "3 to 5 years" -> 3. */
export function yearsIn(s: string): number | undefined {
  const m = s.match(/\b(\d{1,2}(?:\.\d)?|one|two|three|four|five|six|seven|eight|nine|ten)(?:\s*\(\d+\))?\s*(?:\+|plus)?\s*(?:(?:-|–|to)\s*\d{1,2}\s*\+?\s*)?(?:years|yrs|year)\b(?!\s+(?:old|of age|anniversary|ago|in business))/i)
  if (!m) return
  const n = small[m[1].toLowerCase()] ?? parseFloat(m[1])
  return n > 0 && n <= 20 ? n : undefined
}
export const degreeIn = (s: string): 0 | 1 | 2 | 3 | 4 => /\b(ph\.?d|doctorate)\b/i.test(s) ? 4 : /\b(master['’]?s|m\.?sc|mba|m\.?eng|m\.?a\.)\b/i.test(s) ? 3 : /\b(bachelor['’]?s?|b\.?sc|b\.?a\.|b\.?eng|b\.?tech|hnd|undergraduate degree|university degree|degree in|llb|mbbs)\b/i.test(s) ? 2 : /\b(ond|diploma|national diploma|nce)\b/i.test(s) ? 1 : 0
