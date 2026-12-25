import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ashby as ashbyRaw, boards, city, gather, greenhouse as greenhouseRaw, himalayas, jobicy, lever as leverRaw, remoteok, remotive, seenFrom, typeOf } from '../src/engine/feeds.ts'
import { fit, gains, table, weigh } from '../src/engine/match.ts'
import { measure, years } from '../src/engine/profile.ts'
import { rolesIn } from '../src/engine/roles.ts'
import { find } from '../src/engine/skills.ts'
import { degreeIn, lines, plain, yearsIn } from '../src/engine/text.ts'
import { doubt } from '../src/engine/ghost.ts'
import { countries, covers, World } from '../src/engine/geo.ts'
import { remember } from '../netlify/functions/jobs.ts'
import type { Job } from '../src/engine/job.ts'
import { ash, board, cvs, lev, now, raw } from './feed.ts'

const from = (f: any) => (j: any, b: any, c: string) => { const r = f(j, b); return r && seenFrom(c, r) }
const ashby = from(ashbyRaw), greenhouse = from(greenhouseRaw), lever = from(leverRaw)
const names = (s: string) => find(s).map((h) => h.name)
const today = new Date(2026, 11, 25)
const jobs = [...raw.jobs.map((j) => himalayas(j)), ...board.jobs.map((j) => greenhouse(j, boards[0], 'Nigeria'))].filter((j): j is Job => !!j)

test('skills are found in every way people write them', () => {
  assert.deepEqual(names('React.js, NodeJS and k8s'), ['React', 'Node.js', 'Kubernetes'])
  assert.deepEqual(names('Proficiency in JavaScript/TypeScript and HTML/CSS'), ['JavaScript', 'TypeScript', 'HTML', 'CSS'])
  assert.deepEqual(names('C++, C#, .NET Core and CI/CD'), ['C++', 'C#', '.NET', 'CI/CD'])
  assert.deepEqual(names('React Native, not plain React'), ['React Native', 'React'])
  assert.deepEqual(names('5 years with Go and R, plus Microsoft Excel'), ['Go', 'R', 'Excel'])
})
test('ordinary words are not mistaken for skills', () => {
  for (const s of ['We go above and beyond to excel in spring', 'Go to our site to express interest', 'Swift delivery is our promise. Spring is here', 'Excel at your work with us', 'The rest of the team will react', 'A teacher in every classroom has an r value']) assert.deepEqual(names(s).filter((x) => !['REST APIs', 'Teaching'].includes(x)), [], s)
})
test('years, degrees and roles', () => {
  assert.equal(yearsIn('3+ years of experience'), 3); assert.equal(yearsIn('A minimum of three (3) years'), 3); assert.equal(yearsIn('3-5 years in sales'), 3); assert.equal(yearsIn('at least 18 years old'), undefined); assert.equal(yearsIn('founded 30 years ago'), undefined)
  assert.equal(degreeIn('BSc in Computer Science'), 2); assert.equal(degreeIn("Master's degree"), 3); assert.equal(degreeIn('friendly people'), 0)
  assert.equal(rolesIn('Senior React Developer')[0].name, 'Frontend developer'); assert.equal(rolesIn('Full-Stack Node.js & React Developer')[0].name, 'Full stack developer'); assert.equal(rolesIn('Business Relationship Manager (Imo)')[0].name, 'Sales representative'); assert.equal(rolesIn('Medical Sales Representative')[0].name, 'Sales representative')
})
test('time worked is added up from the dates, without schooling or overlaps', () => {
  assert.equal(years(cvs.dev, today), 5); assert.equal(years(cvs.accountant, today), 9)
  assert.equal(years('Developer, A\n2020 - 2022\nDesigner, B\n2021 - 2023', today), 4)
  assert.equal(years('Education\nBSc, University of Lagos 2016 - 2020', today), undefined)
})
test('job pages become clean lines with the right sections', () => {
  const l = lines(plain(raw.jobs[0].description)), m = lines(plain(raw.jobs[1].description))
  for (const x of [l, m]) { assert.ok(x.filter((y) => y.part === 'need').length >= 4); assert.ok(x.some((y) => y.part === 'nice')); assert.ok(x.some((y) => y.part === 'do')); assert.ok(!x.some((y) => /Originally posted|[<>]|&amp;/.test(y.text))) }
  const e = greenhouse(board.jobs[0], boards[0], 'Nigeria')!
  assert.ok(!/[<>]|&/.test(e.text.replace('entry & nothing', ''))); assert.equal(lines(e.text).filter((y) => y.part === 'need').length, 3)
})
test('what a company says about itself is not a requirement', () => { const t = table(jobs); const r = t.reads.find((x) => x.job.title === 'Frontend Engineer')!; assert.ok(!r.asks.has('Rust') && !r.asks.has('French') && !r.asks.has('Excel')) })
test('each person gets their own kind of work first', () => {
  const t = table(jobs)
  const top = (cv: string, n: number) => fit(t, measure(cv, 'Nigeria', today)).slice(0, n)
  const dev = top(cvs.dev, 6); assert.ok(dev.slice(0, 5).every((f) => /front|react|web|creative|ui|stack/i.test(f.read.job.title)), dev.map((f) => `${f.score} ${f.read.job.title}`).join('; ')); assert.ok(dev[0].score >= 78)
  const acc = top(cvs.accountant, 4); assert.ok(acc.slice(0, 3).every((f) => /account|book|control|financ/i.test(f.read.job.title)), acc.map((f) => `${f.score} ${f.read.job.title}`).join('; '))
  const sup = top(cvs.support, 3); assert.match(sup[0].read.job.title, /^Customer Support/)
  const all = fit(t, measure(cvs.support, 'Nigeria', today)); assert.ok(all.find((f) => f.read.job.title.startsWith('German'))!.score <= 45); assert.ok(all.find((f) => f.read.job.title.startsWith('Machine'))!.score < 45)
})
test('learning a skill never makes a job fit worse, and gains are real', () => {
  const t = table(jobs), p = measure(cvs.dev, 'Nigeria', today), a = fit(t, p)
  for (const s of ['Docker', 'GraphQL', 'Python', 'German']) { const b = fit(t, { ...p, skills: [...p.skills, s] }); for (const f of a) assert.ok(b.find((x) => x.read.job.id === f.read.job.id)!.score >= f.score) }
  for (const g of gains(t, p, a)) assert.equal(fit(t, { ...p, skills: [...p.skills, g.skill] }).filter((f) => f.score >= 70).length - a.filter((f) => f.score >= 70).length, g.jobs)
})
test('requirement lines are checked against the CV and point to the proof', () => {
  const t = table(jobs), p = measure(cvs.dev, 'Nigeria', today), r = t.reads.find((x) => x.job.title === 'Creative Developer')!
  const w = r.lines.filter((l) => l.part === 'need').map((l) => weigh(l, p))
  assert.deepEqual(w.map((x) => x.mark), ['yes', 'yes', '', 'yes']); assert.match(w[1].proof!, /GSAP|JavaScript/)
  assert.equal(weigh({ part: 'need', text: 'React, Vue or Angular', item: true, skills: ['React', 'Vue', 'Angular'], degree: 0 }, p).mark, 'yes')
})
test('headings as real posts write them', () => {
  const l = lines(plain('<h3>What you’ll do here:</h3><ul> <li>Ship agents in Python</li> </ul><h3>What you’ll need to thrive:</h3><ul><li>5+ years in a technical role</li><li>\n<p>REST APIs</p>\n<h3><strong>Will be a plus:</strong></h3>\n</li></ul><ul><li><h3>Docker</h3></li></ul><h3>How we\'ll take care of you:</h3><p>Excel training</p>'))
  assert.deepEqual(l.map((x) => [x.part, x.text]), [['do', 'Ship agents in Python'], ['need', '5+ years in a technical role'], ['need', 'REST APIs'], ['nice', 'Docker'], ['skip', 'Excel training']])
})
test('the job function answers only for countries and work it knows, and caches good answers', async () => {
  const run = (await import('../netlify/functions/jobs.ts')).default, real = globalThis.fetch
  globalThis.fetch = (async (u: string) => Response.json(/remotive|jobicy/.test(String(u)) ? { jobs: [] } : String(u).includes('remoteok') ? [] : String(u).includes('greenhouse') ? board : String(u).includes('ashby') ? { jobs: [] } : String(u).includes('lever') ? [] : { jobs: raw.jobs.map((j, i) => ({ ...j, pubDate: Date.now() / 1000 - 3600 * (i + 1), expiryDate: 9e9 })) })) as typeof fetch
  try {
    const ok = await run(new Request('https://x/api/jobs?country=Nigeria&q=frontend+developer'))
    assert.equal(ok.status, 200); assert.match(ok.headers.get('Netlify-CDN-Cache-Control')!, /s-maxage=3600/); assert.equal((await ok.json()).jobs.filter((j: Job) => j.source === 'Himalayas').length, raw.jobs.length)
    const part = await run(new Request('https://x/api/jobs?country=Nigeria&q=frontend+developer&type=Part+time')); assert.equal(part.status, 200); assert.equal((await run(new Request('https://x/api/jobs?country=Nigeria&q=frontend+developer&type=Odd'))).status, 400)
    assert.equal((await run(new Request('https://x/api/jobs?country=Nigeria&q=anything'))).status, 400); assert.equal((await run(new Request('https://x/api/jobs?country=Mars&q=frontend+developer'))).status, 400)
    globalThis.fetch = (async () => { throw new Error('down') }) as typeof fetch
    const kept = await run(new Request('https://x/api/jobs?country=Nigeria&q=frontend+developer')); assert.deepEqual((await kept.json()).missed, ['Himalayas'])
    const bad = await run(new Request('https://x/api/jobs?country=Fiji&q=frontend+developer')); assert.equal(bad.status, 502); assert.equal(bad.headers.get('Netlify-CDN-Cache-Control'), null)
  } finally { globalThis.fetch = real }
})
test('hours, workplace and city are read from every board', () => {
  const of = (x?: Job) => [x?.type, x?.place, x?.cities.join('+')]
  const b = boards[1]
  assert.deepEqual(ash.jobs.map((j) => of(ashby(j, b, 'Nigeria'))), [['Part time', 'hybrid', 'Lagos'], ['Full time', 'office', 'Ondo'], ['Full time', 'remote', 'Lagos'], [undefined, undefined, undefined]])
  assert.deepEqual(of(ashby(ash.jobs[2], b, 'Kenya')), ['Full time', 'remote', 'Nairobi'])
  assert.deepEqual(of(lever(lev[0], b, 'Nigeria')), ['Full time', 'hybrid', 'Lagos'])
  assert.deepEqual(board.jobs.map((j) => of(greenhouse(j, boards[0], 'Nigeria'))), [['', 'remote', 'Lagos'], [undefined, undefined, undefined], ['', 'office', 'Abuja']])
  for (const [a, x] of [['Remote, Nigeria', ''], ['Remote, Lagos, Nigeria', 'Lagos'], ['FCT, Nigeria', 'Abuja'], ['Ondo State', 'Ondo'], ['Rivers, Nigeria', 'Rivers'], ['Nairobi 🇰🇪', 'Nairobi'], ['Lekki, Lagos', 'Lagos'], ['Nigeria', '']]) assert.equal(city(a, 'Nigeria'), x, a)
  assert.deepEqual(['Full Time', 'PartTime', 'Contractor', 'Intern', 'Full-time', 'Other', null].map(typeOf), ['Full time', 'Part time', 'Contract', 'Internship', 'Full time', '', ''])
})
test('asking for part-time work searches for exactly that', async () => {
  const calls: string[] = []
  await gather('Nigeria', ['frontend developer'], async (u) => { calls.push(u); return { jobs: [] } }, { now, type: 'Part time' })
  assert.equal(calls.length, 2); assert.ok(calls.every((u) => u.includes('employment_type=Part%20Time')))
})
test('feeds: merged, no repeats, expired left out, one failing does not hide the other', async () => {
  const calls: string[] = []
  const get = async (u: string) => { calls.push(u); if (/remotive|jobicy/.test(u)) return { jobs: [] }; if (u.includes('remoteok')) return []; return u.includes('greenhouse') ? board : u.includes('ashby') ? (u.includes('m-kopa') ? ash : { jobs: [] }) : u.includes('lever') ? lev : { jobs: [...raw.jobs, { ...raw.jobs[0], guid: 'https://himalayas.app/old', title: 'Old', expiryDate: now - 1 }, { ...raw.jobs[0], guid: 'x', applicationLink: 'https://evil.example' }] } }
  const g = await gather('Nigeria', ['frontend developer', 'full stack developer'], get, { now })
  assert.ok(g.jobs.some((j) => j.source === 'M-KOPA')); assert.equal(g.jobs.filter((j) => j.source === 'Himalayas').length, raw.jobs.length); assert.deepEqual(g.missed, []); assert.equal(calls.length, 7 + 3 + boards.length)
  const h = await gather('Nigeria', ['frontend developer'], async (u) => { if (/himalayas/.test(u)) throw 0; if (/remotive|jobicy/.test(u)) return { jobs: [] }; if (u.includes('remoteok')) return []; return u.includes('greenhouse') ? board : u.includes('ashby') ? { jobs: [] } : [] }, { now }); assert.equal(h.jobs.length, 1); assert.deepEqual(h.missed, ['Himalayas'])
})

const job = (x: Partial<Job>): Job => ({ id: 'a', title: 'Frontend Developer', company: 'Acme', link: 'https://a.example', source: 'Himalayas', type: '', place: 'remote', cities: [], level: [], places: [], world: true, at: now - 3 * 86400, until: 0, text: '## About the role\nYou will build the customer dashboard with a team of six and report to the head of product. We ship every week and talk to customers often.\n## Requirements\n- 3+ years of experience with React and TypeScript\n- Good knowledge of CSS and web performance\n- Clear written English\n## What you will do\n- Build new pages with our designer\n- Improve the speed of the pages we have\n- Review the work of others and help them grow in the team\n- Talk to customers about what they need from us next', ...x })
const add = (s: string, x: Partial<Job> = {}) => job({ ...x, text: `${job({}).text}\n${s}` })

test('places: who a line is open to', () => {
  const rows: [string, string, string][] = [['Worldwide', 'Nigeria', 'world'], ['Anywhere', World, 'world'], ['Anywhere in the US', 'Nigeria', 'no'], ['USA Only', World, 'no'], ['US Only', 'United States', 'yes'], ['Europe, Africa', 'Nigeria', 'yes'], ['EMEA', 'Kenya', 'yes'], ['EMEA', 'Canada', 'no'], ['North America', 'Canada', 'yes'], ['Americas', 'Canada', 'yes'], ['Toronto, ON', 'Canada', 'yes'], ['Remote (United States | Canada)', 'Canada', 'yes'], ['South Africa', 'Nigeria', 'no'], ['Nigeria', 'Niger', 'no'], ['', 'Nigeria', 'unsaid'], ['Latin America', 'Mexico', 'no'], ['UK', 'United Kingdom', 'yes'], ['APAC', 'Australia', 'yes']]
  for (const [t, c, want] of rows) assert.equal(covers(t, c), want, `${t} / ${c}`)
  assert.deepEqual(countries.slice(0, 3), ['Worldwide', 'Nigeria', 'Canada'])
  assert.deepEqual([city('Toronto, ON', 'Canada'), city('Remote (Canada)', 'Canada'), city('Canada Remote', 'Canada'), city('Remote - US', 'United States'), city('BC, Canada', 'Canada'), city('Remote (United States | Canada)', 'Canada')], ['Toronto', '', '', '', 'British Columbia', ''])
})
test('an ordinary fresh post raises no doubts', () => {
  assert.deepEqual(doubt(job({}), World, now), { ghost: false, why: [] })
  for (const s of ['If this one is not for you, join our talent community.', 'We never ask for an application fee.', 'You must be based within 4 hours of the CET time zone.', 'We are authorized to work in many markets.', 'Applications close on 12 March 2027.', 'Our team is based in the United States.', 'You do not need to be based in the United States.', 'Unpaid leave is available.']) assert.equal(doubt(add(s), World, now).ghost, false, s)
  for (const j of raw.jobs.map(himalayas)) assert.equal(doubt(j!, 'Nigeria', now).ghost, false, j!.title)
})
test('ghosts are caught, with the reason', () => {
  const rows: [Job, string, RegExp][] = [
    [job({ title: 'Future Opportunities: Engineering' }), World, /later/], [job({ title: 'Join our Talent Pool' }), World, /later/], [add('This role is part of our talent pool for next year.'), World, /no opening/], [add('We are not actively hiring for this position.'), World, /no opening/],
    [add('Application Closing Date: 12th March, 2026.'), World, /passed/], [add('Deadline: 2026-11-30'), World, /passed/], [job({ first: now - 41 * 86400 }), World, /41 days ago/],
    [add('Candidates must be based in the United States.'), World, /United States/], [add('This job is only open to applicants based in Germany.'), 'Nigeria', /Germany/], [add('You must be authorized to work in the US.'), 'Nigeria', /US/], [add('A registration fee of $20 is required.'), World, /pay/],
    [add('URGENT HIRING! Start now.', { at: now - 25 * 86400 }), World, /25 days[\s\S]*urgent/], [job({ text: 'Developer needed. Good pay. Send your CV to us today.', copies: 4 }), World, /4 times[\s\S]*very little/],
  ]
  for (const [j, c, r] of rows) { const d = doubt(j, c, now); assert.ok(d.ghost, j.title + j.text.slice(-60)); assert.match(d.why.join('\n'), r) }
  assert.equal(doubt(add('Candidates must be based in the United States.'), 'United States', now).ghost, false)
  assert.equal(doubt(job({ at: now - 25 * 86400 }), World, now).ghost, false)
})
test('worldwide: only posts open to everyone, nothing older than a month, and each feed read right', async () => {
  const html = '<h3>Requirements</h3><ul><li>3+ years of experience with React and TypeScript</li><li>CSS and web performance</li></ul><p>A made-up post for the tests.</p>', day = (n: number) => new Date((now - n * 86400) * 1000).toISOString()
  const feed = async (u: string) => u.includes('remotive') ? { jobs: [{ url: 'https://remotive.com/1', title: 'React Developer', company_name: 'A', candidate_required_location: 'Worldwide', publication_date: day(2).slice(0, 19), description: html, job_type: 'full_time' }, { url: 'https://remotive.com/2', title: 'React Developer', company_name: 'B', candidate_required_location: 'USA Only', publication_date: day(2), description: html }] }
    : u.includes('jobicy') ? { jobs: [{ url: 'https://jobicy.com/1', jobTitle: 'Frontend Developer &amp; Designer', companyName: 'C', jobType: ['Part-Time'], jobGeo: 'Anywhere', pubDate: day(1), expiryDate: day(-20), jobDescription: html }, { url: 'https://jobicy.com/2', jobTitle: 'Nurse', companyName: 'C', jobGeo: 'Anywhere', pubDate: day(1), jobDescription: html }] }
    : u.includes('remoteok') ? [{ legal: 'link back' }, { position: 'Frontend Engineer', company: 'D', epoch: now - 40 * 86400, location: 'Worldwide', url: 'https://remoteok.com/1', description: html }, { position: 'Frontend Engineer', company: 'E', epoch: now - 86400, location: '', url: 'https://remoteok.com/2', description: html }]
    : u.includes('himalayas') ? { jobs: [] } : (() => { throw new Error(`company boards are not needed: ${u}`) })()
  const g = await gather(World, ['frontend developer'], feed, { now })
  assert.deepEqual(g.jobs.map((j) => [j.title, j.source, j.type, j.world]), [['Frontend Developer & Designer', 'Jobicy', 'Part time', true], ['React Developer', 'Remotive', 'Full time', true]])
  assert.deepEqual(g.missed, []); assert.ok(remotive && jobicy && remoteok)
  const c = await gather('Canada', ['frontend developer'], async (u) => (/greenhouse|ashby|lever/.test(u) ? (u.includes('lever') ? [] : { jobs: [] }) : feed(u)), { now }); assert.equal(c.jobs.length, 2)
})
test('a post given a new date is remembered from when it was first seen', () => {
  const day = 20000, a = { ...job({}), at: (day - 20) * 86400 }
  let seen = remember({}, [a], day); assert.equal(a.first, undefined)
  const again = { ...a, id: 'new-link', at: (day + 15) * 86400 }; seen = remember(seen, [again], day + 15); assert.equal(again.first, (day - 20) * 86400)
  assert.ok(doubt(again, World, (day + 15) * 86400).ghost)
  const later = { ...a, at: (day + 80) * 86400 }; remember(seen, [later], day + 80); assert.equal(later.first, undefined)
})
