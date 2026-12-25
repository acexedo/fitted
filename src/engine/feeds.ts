import { covers, isCountry, place, World } from './geo.ts'
import { MONTH, type Job, type Place, type Type } from './job.ts'
import { alike, roles, rolesIn } from './roles.ts'
import { plain, unescape } from './text.ts'

/*
  Where the openings come from. All are public feeds meant for this, and each asks to be named and linked to: Himalayas,
  Remotive, Jobicy and Remote OK for remote work, and companies' own boards on Greenhouse, Ashby and Lever. Runs on the
  server, because not every feed answers a browser.
*/
export type Get = (url: string, headers?: Record<string, string>) => Promise<unknown>
/** Keeps a feed for some hours, so it is asked rarely. */
export type Keep = <T>(name: string, hours: number, make: () => Promise<T>) => Promise<T>
type H = { title: string; companyName: string; employmentType?: string; minSalary?: number | null; maxSalary?: number | null; salaryPeriod?: string; seniority?: string[]; currency?: string | null; locationRestrictions?: string[]; description?: string; pubDate: number; expiryDate?: number; applicationLink: string; guid: string }
type G = { title: string; absolute_url: string; location?: { name?: string }; content?: string; updated_at?: string; first_published?: string }
type At = { postalAddress?: { addressCountry?: string } }
type A = { title: string; location?: string; address?: At; secondaryLocations?: { location?: string; address?: At }[]; employmentType?: string | null; isRemote?: boolean | null; workplaceType?: string | null; descriptionHtml?: string; publishedAt?: string; jobUrl: string; isListed?: boolean }
type L = { text: string; hostedUrl: string; createdAt?: number; workplaceType?: string; categories?: { commitment?: string; location?: string; allLocations?: string[] }; description?: string; lists?: { text: string; content: string }[]; additional?: string }
type R = { url: string; title: string; company_name: string; job_type?: string; publication_date: string; candidate_required_location?: string; description: string }
type J = { url: string; jobTitle: string; companyName: string; jobType?: string[] | string; jobGeo?: string; jobLevel?: string; jobDescription?: string; pubDate: string; expiryDate?: string; salaryMin?: number; salaryMax?: number; salaryCurrency?: string; salaryPeriod?: string }
type O = { position?: string; company?: string; epoch?: number; location?: string; url?: string; description?: string; salary_min?: number; salary_max?: number }

/** Companies whose own boards are read as well: the system the board runs on, and its name in the board's address. */
export type Board = { on: 'greenhouse' | 'ashby' | 'lever'; id: string; name: string; page: string }
const ash = (id: string, name: string): Board => ({ on: 'ashby', id, name, page: `https://jobs.ashbyhq.com/${id}` })
export const boards: Board[] = [
  { on: 'greenhouse', id: 'moniepoint', name: 'Moniepoint', page: 'https://job-boards.eu.greenhouse.io/moniepoint' },
  ash('m-kopa', 'M-KOPA'), ash('lemfi', 'LemFi'), { on: 'lever', id: 'Yassir', name: 'Yassir', page: 'https://jobs.lever.co/Yassir' },
  ash('wealthsimple', 'Wealthsimple'), ash('jobber', 'Jobber'), ash('cohere', 'Cohere'), ash('1password', '1Password'), { on: 'lever', id: 'fullscript', name: 'Fullscript', page: 'https://jobs.lever.co/fullscript' },
]
export const pages: { name: string; page: string }[] = [{ name: 'Himalayas', page: 'https://himalayas.app' }, { name: 'Remotive', page: 'https://remotive.com' }, { name: 'Jobicy', page: 'https://jobicy.com' }, { name: 'Remote OK', page: 'https://remoteok.com' }, ...boards]

const cut = (s: string) => (s.length > 7000 ? s.slice(0, 7000).replace(/\n[^\n]*$/, '') : s)
export function typeOf(s?: string | null): Type {
  const t = (s ?? '').toLowerCase().replace(/[^a-z]/g, '')
  return /parttime/.test(t) ? 'Part time' : /intern|trainee|attachment/.test(t) ? 'Internship' : /contract|freelance/.test(t) ? 'Contract' : /temp|seasonal|fixedterm/.test(t) ? 'Temporary' : /volunteer/.test(t) ? 'Volunteer' : /fulltime|permanent/.test(t) ? 'Full time' : ''
}
/** What a post says about its own hours, for feeds that leave the field out. Only plain statements count. */
const said = (title: string, text: string): Type => /\bpart[- ]time\b/i.test(title) ? 'Part time' : /\bintern(ship)?\b/i.test(title) ? 'Internship' : /\bcontract\b/i.test(title) ? 'Contract' : /\b(full[- ]time)\b/i.test(text) ? 'Full time' : /\bpart[- ]time\b/i.test(text) ? 'Part time' : ''
const mixed = (text: string) => /\bhybrid (work|role|position|model|schedule|setup|arrangement|working)|\bwork(place)? (type|mode|model): ?hybrid/i.test(text)

const known: Record<string, string> = { fct: 'Abuja', 'abuja fct': 'Abuja', 'federal capital territory': 'Abuja', 'fct abuja': 'Abuja', lekki: 'Lagos', ikeja: 'Lagos', 'victoria island': 'Lagos', yaba: 'Lagos', ikoyi: 'Lagos', 'lagos island': 'Lagos', 'greater london': 'London', 'nairobi province': 'Nairobi', 'nairobi county': 'Nairobi', 'greater accra': 'Accra', on: 'Ontario', bc: 'British Columbia', qc: 'Quebec', québec: 'Quebec', montréal: 'Montreal', ab: 'Alberta', mb: 'Manitoba', sk: 'Saskatchewan', ns: 'Nova Scotia', nb: 'New Brunswick' }
/** "Remote, Lagos, Nigeria" -> "Lagos", "Ondo State" -> "Ondo". Nothing when only the country is named. */
export function city(place: string, country: string): string {
  const bit = place.replace(/\p{Extended_Pictographic}|\p{Regional_Indicator}/gu, '').split(/[,;|()/]| [-–] /).map((x) => x.replace(/\b(state|city|region|office|remote|hybrid|on-?site)\b/gi, '').trim())
    .find((x) => x && x.toLowerCase() !== country.toLowerCase() && !isCountry(x) && !/^(anywhere|worldwide|nationwide|multiple locations?)$/i.test(x))
  return bit ? known[bit.toLowerCase()] ?? bit : ''
}
const cities = (places: string[], country: string) => [...new Set(places.map((p) => city(p, country)).filter(Boolean))]
const levelOf = (title: string, more = '') => { const t = `${title} ${more}`.toLowerCase(); return /\b(intern|internship|graduate|trainee|entry|junior)\b/.test(t) ? ['Entry-level'] : /\b(director|vp|vice president|head of|chief)\b/.test(t) ? ['Director'] : /\b(senior|lead|principal|staff)\b/.test(t) ? ['Senior'] : /\bmid(weight|level)?\b/.test(t) ? ['Mid-level'] : [] }
const secs = (d?: string) => Math.floor(Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(d ?? '') ? d! : `${d}Z`) / 1000) || 0
/** A post before it is known who is asking: `spots` are the places it names. */
type Raw = Omit<Job, 'cities' | 'places' | 'world'> & { spots: { name: string; land: string }[] }

export function himalayas(j: H): Job | undefined {
  if (!j?.title || !j.guid || !/^https:\/\/himalayas\.app\//.test(j.applicationLink ?? '')) return
  const places = j.locationRestrictions ?? []
  const min = j.minSalary || undefined, max = j.maxSalary || undefined
  return { id: j.guid, title: j.title.trim(), company: j.companyName, link: j.applicationLink, source: 'Himalayas', type: typeOf(j.employmentType), place: 'remote', cities: [], level: j.seniority ?? [], places: places.slice(0, 5), world: places.length === 0 || places.length > 150, ...((min || max) && j.currency && { pay: { min, max, cur: j.currency, per: j.salaryPeriod ?? 'annual' } }), at: j.pubDate, until: j.expiryDate ?? 0, text: cut(plain(j.description ?? '')) }
}
function post(source: string, x: { title?: string; company?: string; link?: string; spots: Raw['spots']; type: Type; place: Place; at: number; until?: number; html: string; level?: string; pay?: Job['pay'] }): Raw | undefined {
  if (!x.title || !/^https:\/\//.test(x.link ?? '')) return
  const text = cut(plain(x.html)), title = unescape(x.title).trim()
  return { id: x.link!, title, company: unescape(x.company ?? '').trim(), link: x.link!, source, type: x.type || said(title, text), place: x.place === 'office' && mixed(text) ? 'hybrid' : x.place, level: levelOf(title, x.level), at: x.at, until: x.until ?? 0, text, spots: x.spots, ...(x.pay && (x.pay.min || x.pay.max) && { pay: x.pay }) }
}
const spot = (name: string, land = name) => ({ name, land })
export const greenhouse = (j: G, b: Board) => { const l = (j.location?.name ?? '').split(/[;|]/).map((s) => s.trim()).filter(Boolean); return post(b.name, { title: j.title, company: b.name, link: j.absolute_url, spots: l.map((s) => spot(s)), type: '', place: l.some((s) => /remote/i.test(s)) ? 'remote' : l.some((s) => /hybrid/i.test(s)) ? 'hybrid' : l.length ? 'office' : '', at: secs(j.first_published ?? j.updated_at), html: j.content ?? '' }) }
export function ashby(j: A, b: Board) {
  if (j.isListed === false) return
  const w = (j.workplaceType ?? '').toLowerCase()
  return post(b.name, { title: j.title, company: b.name, link: j.jobUrl, spots: [{ location: j.location, address: j.address }, ...(j.secondaryLocations ?? [])].map((x) => spot(x.location ?? '', x.address?.postalAddress?.addressCountry || x.location || '')), type: typeOf(j.employmentType), place: w === 'hybrid' ? 'hybrid' : w === 'remote' || j.isRemote || /remote/i.test(j.location ?? '') ? 'remote' : 'office', at: secs(j.publishedAt), html: j.descriptionHtml ?? '' })
}
export function lever(j: L, b: Board) {
  const w = (j.workplaceType ?? '').toLowerCase(), l = j.categories?.allLocations?.length ? j.categories.allLocations : [j.categories?.location ?? '']
  return post(b.name, { title: j.text, company: b.name, link: j.hostedUrl, spots: l.map((s) => spot(s)), type: typeOf(j.categories?.commitment), place: w === 'hybrid' ? 'hybrid' : w === 'remote' ? 'remote' : 'office', at: Math.floor((j.createdAt ?? 0) / 1000), html: `${j.description ?? ''}${(j.lists ?? []).map((x) => `<h3>${x.text}</h3><ul>${x.content}</ul>`).join('')}${j.additional ?? ''}` })
}
export const remotive = (j: R) => post('Remotive', { title: j.title, company: j.company_name, link: j.url, spots: [spot(j.candidate_required_location ?? '')], type: typeOf(j.job_type), place: 'remote', at: secs(j.publication_date), html: j.description ?? '' })
export const jobicy = (j: J) => post('Jobicy', { title: j.jobTitle, company: j.companyName, link: j.url, spots: [spot(j.jobGeo ?? '')], type: typeOf([j.jobType ?? ''].flat()[0]), place: 'remote', at: secs(j.pubDate), until: secs(j.expiryDate), html: j.jobDescription ?? '', level: j.jobLevel, ...(j.salaryCurrency && { pay: { min: j.salaryMin || undefined, max: j.salaryMax || undefined, cur: j.salaryCurrency, per: ({ yearly: 'annual', year: 'annual', month: 'monthly', hour: 'hourly', week: 'weekly' } as Record<string, string>)[j.salaryPeriod ?? 'yearly'] ?? j.salaryPeriod ?? 'annual' } }) })
export const remoteok = (j: O) => post('Remote OK', { title: j.position, company: j.company, link: j.url, spots: [spot(j.location ?? '')], type: '', place: 'remote', at: j.epoch ?? 0, html: j.description ?? '', ...((j.salary_min || j.salary_max) && { pay: { min: j.salary_min || undefined, max: j.salary_max || undefined, cur: 'USD', per: 'annual' } }) })

/** The same post as someone in `country` should see it, or nothing if it is not open to them. */
export function seenFrom(country: string, r: Raw): Job | undefined {
  const { spots, ...j } = r
  const all = spots.map((s) => ({ ...s, to: covers(s.land || s.name, country) }))
  const world = all.some((s) => s.to === 'world'), here = all.filter((s) => s.to === 'yes')
  if (!world && !here.length) return
  /* "USA, Canada" and "Africa" are open to other countries too. */
  const others = all.length > here.length || here.some((s) => place(`${s.name}, ${s.land}`.replace(new RegExp(country, 'gi'), ' ')))
  return { ...j, world, cities: cities(here.map((s) => s.name), country), places: world ? [] : others ? [country, ''] : [country] }
}

const some = <T, U>(l: T[] | undefined, f: (x: T) => U | undefined) => (l ?? []).map(f).filter((x) => x !== undefined) as U[]
const fresh = (l: Raw[], now: number) => l.filter((j) => j.at > now - MONTH)
async function board(b: Board, get: Get): Promise<Raw[]> {
  if (b.on === 'greenhouse') return some(((await get(`https://boards-api.greenhouse.io/v1/boards/${b.id}/jobs?content=true`)) as { jobs?: G[] }).jobs, (j) => greenhouse(j, b))
  if (b.on === 'ashby') return some(((await get(`https://api.ashbyhq.com/posting-api/job-board/${b.id}`)) as { jobs?: A[] }).jobs, (j) => ashby(j, b))
  return some((await get(`https://api.lever.co/v0/postings/${b.id}?mode=json`)) as L[], (j) => lever(j, b))
}
/** Whole feeds, each fetched no more often than its owner asks: Remotive at most four times a day, Jobicy hourly. */
const feeds = (get: Get): { name: string; hours: number; make: () => Promise<Raw[]> }[] => [
  { name: 'Remotive', hours: 8, make: async () => some(((await get('https://remotive.com/api/remote-jobs')) as { jobs?: R[] }).jobs, remotive) },
  { name: 'Jobicy', hours: 1.5, make: async () => some(((await get('https://jobicy.com/api/jobs?count=100')) as { jobs?: J[] }).jobs, jobicy) },
  { name: 'Remote OK', hours: 2, make: async () => some((await get('https://remoteok.com/api')) as O[], remoteok) },
]

/** The feed's own words for the kinds of hours that are rare enough to need a search of their own. */
export const rare: Partial<Record<Type, string>> = { 'Part time': 'Part Time', Contract: 'Contractor', Temporary: 'Temporary', Internship: 'Intern', Volunteer: 'Volunteer' }

/**
 * Everything from the past month open to someone in `country`, or to everyone when that is "Worldwide", for the kinds of work
 * asked for. One feed failing does not hide the others.
 */
export async function gather(country: string, searches: string[], get: Get, o: { key?: string; now?: number; type?: Type; keep?: Keep } = {}): Promise<{ jobs: Job[]; missed: string[] }> {
  const { key, now = Date.now() / 1000, type, keep = (_, __, make) => make() } = o
  const only = type && rare[type]
  const base = `https://himalayas.app/jobs/api/search?${country === World ? 'worldwide=true' : `country=${encodeURIComponent(country)}`}&ai_training=hide${only ? `&employment_type=${encodeURIComponent(only)}` : ''}`
  const q = (s: string, sort: string, page = 1) => `${base}&q=${encodeURIComponent(s)}&sort=${sort}&page=${page}`
  const list = searches.slice(0, 3)
  const urls = only ? [...list.map((s) => q(s, 'recent')), `${base}&sort=recent&page=1`]
    : [...list.flatMap((s) => [q(s, 'recent'), q(s, 'recent', 2), q(s, 'relevant')]), ...(country === World ? [] : [`${base}&exclude_worldwide=true&sort=recent&page=1`])]
  const auth = key ? { Authorization: `Bearer ${key}` } : undefined
  const wanted = roles.filter((r) => list.includes(r.search))
  const near = (t: string, unknown: boolean) => { const r = rolesIn(t).slice(0, 2); return r.length ? r.some((x) => wanted.some((w) => alike(w, x) >= 0.35)) : unknown }
  const also = only ? [] : [
    ...feeds(get).map((f) => ({ name: f.name, run: () => keep(f.name, f.hours, async () => fresh(await f.make(), now)), unknown: false })),
    ...(country === World ? [] : boards.map((b) => ({ name: b.name, run: () => keep(b.name, 3, async () => fresh(await board(b, get), now)), unknown: true }))),
  ]
  const [asked, whole] = await Promise.all([
    Promise.allSettled(urls.map(async (u) => some(((await get(u, auth)) as { jobs?: H[] }).jobs, himalayas))),
    Promise.allSettled(also.map(async (a) => some((await a.run()).filter((j) => near(j.title, a.unknown)), (j) => seenFrom(country, j)))),
  ])
  const byLink = new Map<string, Job>(), byText = new Map<string, Job>()
  for (const f of [...whole.slice(feeds(get).length), ...asked, ...whole.slice(0, feeds(get).length)]) if (f.status === 'fulfilled') for (const j of f.value) {
    if ((j.until && j.until < now) || !j.at || j.at < now - MONTH || j.text.length < 80 || byLink.has(j.id)) continue
    byLink.set(j.id, j)
    /* The same post twice on one feed is a repeat worth counting. On two feeds it is only the same job, found twice. */
    const twin = `${j.title}|${j.company}|${j.cities.join()}`.toLowerCase().replace(/[^\p{L}\p{N}|]/gu, ''), had = byText.get(twin)
    if (!had) byText.set(twin, j)
    else if (had.source === j.source) had.copies = (had.copies ?? 1) + 1
  }
  const jobs = [...byText.values()].sort((a, b) => b.at - a.at).slice(0, 320)
  return { jobs, missed: [...(asked.every((f) => f.status === 'rejected') ? ['Himalayas'] : []), ...also.filter((_, i) => whole[i].status === 'rejected').map((a) => a.name)] }
}
