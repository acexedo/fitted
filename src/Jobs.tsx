import { useEffect, useMemo, useRef, useState } from 'react'
import Tape from './Tape'
import { countries, World } from './engine/geo.ts'
import { doubt, type Doubt } from './engine/ghost.ts'
import { fit, gains, GOOD, table, weigh, type Fit } from './engine/match.ts'
import { pages, rare } from './engine/feeds.ts'
import { types, type Job } from './engine/job.ts'
import type { Profile } from './engine/profile.ts'
import { roles } from './engine/roles.ts'
import { skills } from './engine/skills.ts'
import { any, fetchMore, load, mark, me, set, useStore, type Mark, type Want } from './store.ts'

const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`
const sign: Record<string, string> = { USD: '$', EUR: '€', GBP: '£', NGN: '₦' }
function pay(j: Job) {
  if (!j.pay) return ''
  const { min, max, cur, per } = j.pay, big = per === 'annual' && (max ?? min ?? 0) >= 1000
  const f = (n: number) => `${sign[cur] ?? `${cur} `}${big ? `${Math.round(n / 1000)}k` : n.toLocaleString('en-GB')}`
  return `${min && max && min !== max ? `${f(min)} to ${f(max)}` : f((max ?? min)!)} ${({ annual: 'a year', monthly: 'a month', weekly: 'a week', fortnightly: 'every two weeks', hourly: 'an hour' } as Record<string, string>)[per] ?? ''}`.trim()
}
const age = (at: number) => { const d = Math.floor((Date.now() / 1000 - at) / 86400); return !at ? '' : d < 1 ? 'today' : d === 1 ? 'yesterday' : d < 31 ? `${d} days ago` : 'over a month ago' }
const spots = { remote: 'Remote', hybrid: 'Hybrid', office: 'In person', '': '' }
const where = (j: Job, home: string) => (j.cities.length ? `${j.cities.slice(0, 3).join(', ')}${j.cities.length > 3 ? ' and more' : ''}, ${spots[j.place].toLowerCase()}`.replace(/, $/, '') : `${j.world ? 'open worldwide' : j.places.length === 1 ? j.places[0] : j.places.includes(home) ? `${home} and other countries` : 'several countries'}, ${spots[j.place].toLowerCase()}`.replace(/, $/, ''))
const only = (j: Job, home: string) => !j.world && j.places.length === 1 && j.places[0] === home
export const word = (n: number) => (n >= 85 ? 'A close fit' : n >= GOOD ? 'A good fit' : n >= 55 ? 'A partial fit' : 'Not a fit')

type View = 'all' | 'world' | 'home' | 'entry' | 'paid' | Mark | 'ghost'
export default function Jobs({ p }: { p: Profile }) {
  const { jobs, busy, bad, missed, marks, want, more: asking } = useStore()
  const [view, setView] = useState<View>('all')
  const [id, setId] = useState<string | undefined>(() => history.state?.job)
  const [show, setShow] = useState(30)
  const [find, setFind] = useState('')
  useEffect(() => { load(p) }, [p.country, p.roles.join()])
  useEffect(() => { const f = () => setId(history.state?.job); addEventListener('popstate', f); return () => removeEventListener('popstate', f) }, [])
  const t = useMemo(() => (jobs ? table(jobs) : undefined), [jobs])
  const doubts = useMemo(() => new Map((jobs ?? []).map((j) => [j.id, doubt(j, p.country)])), [jobs, p.country])
  /* Keeping a job says you have looked and want it, whatever the signs say. */
  const ghost = (id: string) => !!doubts.get(id)?.ghost && !marks[id]
  const fits = useMemo(() => (t ? fit(t, p) : []), [t, p])
  useEffect(() => { if (jobs && want.type && want.type !== 'unsaid' && rare[want.type]) fetchMore(p, want.type) }, [want.type, jobs])
  /* Each choice is counted with the other two applied, so a number always tells the truth about what choosing it shows. */
  const ok = (j: Job, w: Want) => (!w.type || (w.type === 'unsaid' ? !j.type : j.type === w.type)) && (!w.place || (w.place === 'office' ? j.place === 'office' || j.place === 'hybrid' : j.place === w.place)) && (!w.city || j.cities.includes(w.city)) && (!w.days || Date.now() / 1000 - j.at < w.days * 86400)
  const live = (f: Fit) => marks[f.read.job.id] !== 'hidden' && !ghost(f.read.job.id)
  const chosen = !!(want.type || want.place || want.city || want.days)
  const base = fits.filter((f) => ok(f.read.job, want))
  const count = (v: Partial<Want>) => fits.filter((f) => live(f) && ok(f.read.job, { ...want, ...v })).length
  const towns = useMemo(() => [...new Set((jobs ?? []).flatMap((j) => j.cities))].sort(), [jobs])
  const put = (v: Partial<Want>) => { set({ want: { ...want, ...v } }); setShow(30); if (!wide()) return; history.replaceState({}, ''); setId(undefined) }
  const more = useMemo(() => { const l = (jobs ?? []).filter((j) => !ghost(j.id)); const r = l.length ? table(l) : undefined; return r ? gains(r, p, fit(r, p)) : [] }, [doubts, p])
  const good = base.filter((f) => f.score >= GOOD && live(f)).length
  const tests: Record<View, (f: Fit) => boolean> = {
    all: live, world: (f) => p.country !== World && f.read.job.world && live(f), home: (f) => p.country !== World && only(f.read.job, p.country) && live(f), entry: (f) => (f.wants ?? 9) <= 1 && live(f), paid: (f) => !!f.read.job.pay && live(f), ghost: (f) => ghost(f.read.job.id),
    kept: (f) => marks[f.read.job.id] === 'kept', applied: (f) => marks[f.read.job.id] === 'applied', hidden: (f) => marks[f.read.job.id] === 'hidden',
  }
  const label: Record<View, string> = { all: 'All', world: 'Open worldwide', ghost: 'Likely ghosts', home: `Only in ${p.country}`, entry: 'Little experience', paid: 'Pay shown', kept: 'Kept', applied: 'Applied', hidden: 'Hidden' }
  const list = base.filter(tests[view]).filter((f) => !find.trim() || `${f.read.job.title} ${f.read.job.company} ${f.read.job.text}`.toLowerCase().includes(find.trim().toLowerCase()))
  const wide = () => innerWidth >= 1000
  const open = fits.find((f) => f.read.job.id === id) ?? (wide() ? list[0] : undefined)
  const pick = (x?: string) => { if (wide()) { history.replaceState({ job: x }, ''); setId(x) } else if (x) { history.pushState({ job: x }, ''); setId(x); scrollTo(0, 0) } else history.back() }
  const paper = useRef<HTMLDivElement>(null)
  useEffect(() => { paper.current?.scrollTo(0, 0) }, [open?.read.job.id])
  const reading = !wide() && !!open
  return (
    <main className={`jobs ${reading ? 'reading' : ''}`}>
      <div className="me">
        <h1>{busy ? 'Finding openings' : bad ? 'No openings to show' : good ? `${many(good, 'job')} ${good === 1 ? 'fits' : 'fit'} you well` : asking && !base.length ? 'Looking for more' : chosen && !base.length ? 'Nothing matches that' : 'Nothing fits well yet'}</h1>
        <Me p={p} />
      </div>
      <div className="table">
        <div className="racks">
          {!busy && !bad && <p className="want">Show <select aria-label="Hours" value={want.type} onChange={(e) => put({ type: e.target.value as Want['type'] })}><option value="">any hours</option>{types.map((x) => <option key={x} value={x}>{x.toLowerCase()}{count({ type: x }) || !rare[x] ? ` (${count({ type: x })})` : ''}</option>)}{count({ type: 'unsaid' }) > 0 && <option value="unsaid">hours not stated ({count({ type: 'unsaid' })})</option>}</select>, <select aria-label="Remote or in person" value={want.place} onChange={(e) => put({ place: e.target.value as Want['place'] })}><option value="">remote or in person</option><option value="remote">remote ({count({ place: 'remote' })})</option><option value="office">in person or hybrid ({count({ place: 'office' })})</option><option value="hybrid">hybrid only ({count({ place: 'hybrid' })})</option></select>{(towns.length > 0 || want.city) && <>, in <select aria-label="City or state" value={want.city} onChange={(e) => put({ city: e.target.value })}><option value="">any city</option>{[...new Set([...towns, ...(want.city ? [want.city] : [])])].map((x) => <option key={x} value={x}>{x} ({count({ city: x })})</option>)}</select></>}, posted in the past <select aria-label="Posted" value={want.days} onChange={(e) => put({ days: +e.target.value as Want['days'] })}>{([[0, 'month'], [7, '7 days'], [3, '3 days'], [1, 'day']] as const).map(([n, w]) => <option key={n} value={n}>{w} ({count({ days: n })})</option>)}</select>.{chosen && <> <button type="button" className="text" onClick={() => put(any)}>Clear</button></>}{asking && <span role="status"> Looking for more {asking.toLowerCase()} jobs</span>}</p>}
          {!busy && !bad && <div className="bar">{(['all', 'world', 'home', 'entry', 'paid', 'kept', 'applied', 'hidden', 'ghost'] as View[]).map((v) => { const n = base.filter(tests[v]).length; return n || v === 'all' ? <button type="button" key={v} aria-pressed={view === v} onClick={() => { setView(v); setShow(30) }}>{label[v]} <small>{n}</small></button> : null })}<input type="search" aria-label="Find a word in the openings" placeholder="Find a word" value={find} onChange={(e) => setFind(e.target.value)} /></div>}
          {busy && <ul className="wait" aria-hidden="true">{[88, 80, 71, 64, 52, 43].map((n, i) => <li key={n}><span className="tape" style={{ '--v': n, '--d': `${i * 120}ms` } as React.CSSProperties}><span className="strip" /></span></li>)}</ul>}
          {bad && <div className="stop"><p>{bad}</p><button type="button" className="button" onClick={() => load(p, true)}>Try again</button></div>}
          <ul>{list.slice(0, show).map((f, i) => { const j = f.read.job; return (
            <li key={j.id}><button type="button" className="job" aria-current={open === f} onClick={() => pick(j.id)}>
              <span className="name">{j.title}</span><span className="meta">{[j.company, where(j, p.country), j.type && j.type !== 'Full time' && j.type.toLowerCase(), pay(j)].filter(Boolean).join(', ')}{age(j.at) && `, ${age(j.at)}`}{marks[j.id] && view !== marks[j.id] && <em>{label[marks[j.id]]}</em>}</span>
              <Tape value={f.score} delay={i < 9 ? i * 50 : 0} /><span className="hide">{word(f.score)}, {f.score} out of 100</span>
            </button></li>) })}</ul>
          {!busy && !bad && !list.length && !asking && <p className="quiet none">{chosen ? `No openings match all of that right now.${want.city ? ' Most jobs with a city are in person, and remote jobs rarely name one.' : want.days ? ' Try a longer time.' : ''}` : 'Nothing here.'}</p>}
          {view === 'ghost' && <p className="quiet">These show signs of being closed, reposted or not a real opening. Open one to see why. If you keep it, it goes back with the others.</p>}
          {list.length > show && <button type="button" className="text" onClick={() => setShow(show + 30)}>Show more</button>}
          {!busy && !bad && more.length > 0 && view === 'all' && !chosen && <section className="gains"><h2>One more skill, more jobs</h2><p className="quiet">How many more would fit you well if your CV also had it.</p><ul>{more.map((g) => <li key={g.skill}><b>{g.skill}</b><span>{many(g.jobs, 'more job')}</span><button type="button" className="text" onClick={() => me({ skills: [...p.skills, g.skill] })}>I have it</button></li>)}</ul></section>}
          {!busy && !bad && <p className="quiet from">Openings from {pages.filter((b) => jobs?.some((j) => j.source === b.name)).map((b, i) => <span key={b.name}>{i > 0 && ', '}<a href={b.page} target="_blank" rel="noopener">{b.name}</a></span>)}{missed.length > 0 && `. ${missed.join(' and ')} did not answer this time`}.</p>}
        </div>
        {open && <div className="paper" ref={paper}><One key={open.read.job.id} f={open} p={p} state={marks[open.read.job.id]} doubts={doubts.get(open.read.job.id)} back={() => pick(undefined)} /></div>}
      </div>
    </main>
  )
}

/** The measurements taken from the CV. Every one can be corrected. */
function Me({ p }: { p: Profile }) {
  const { want } = useStore()
  const [add, setAdd] = useState('')
  const [all, setAll] = useState(false)
  const hard = p.skills.filter((s) => skills.get(s)?.group !== 'soft')
  const cut = innerWidth < 1000 ? 8 : 18
  const put = (v: string) => { const k = [...skills.keys()].find((s) => s.toLowerCase() === v.trim().toLowerCase()); if (k && !p.skills.includes(k)) me({ skills: [k, ...p.skills] }); if (k) setAdd('') ; else setAdd(v) }
  return (
    <>
      <p className="who">I want work as {p.roles.map((r, i) => <span key={r}>{i > 0 && ' or '}<select aria-label="Kind of work" value={r} onChange={(e) => me({ roles: e.target.value ? [...new Set(p.roles.map((x) => (x === r ? e.target.value : x)))] : p.roles.filter((x) => x !== r) })}>{p.roles.length > 1 && <option value="">Remove this</option>}{roles.map((x) => <option key={x.name}>{x.name}</option>)}</select></span>)}{p.roles.length < 3 && <> <select className="plus" aria-label="Add a kind of work" value="" onChange={(e) => me({ roles: [...new Set([...p.roles, e.target.value])] })}><option value="" hidden>{p.roles.length ? 'or something else' : 'choose'}</option>{roles.map((x) => <option key={x.name}>{x.name}</option>)}</select></>}. I have <select aria-label="Years of experience" value={p.years ?? 0} onChange={(e) => me({ years: +e.target.value })}>{[...new Set([0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, p.years ?? 0])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{n === 0 ? 'no' : n}</option>)}</select> {p.years === 1 ? 'year' : 'years'} of experience. Find jobs open <select aria-label="Country" value={p.country} onChange={(e) => { set({ want: { ...want, city: '' } }); me({ country: e.target.value }) }}>{countries.map((c) => <option key={c} value={c}>{c === World ? 'worldwide' : `in ${c}`}</option>)}</select>.</p>
      <div className="mine"><div className="marks" />{(all ? hard : hard.slice(0, cut)).map((s) => <button type="button" key={s} aria-label={`Remove ${s}`} onClick={() => me({ skills: p.skills.filter((x) => x !== s) })}>{s}</button>)}{hard.length > cut && <button type="button" className="rest" onClick={() => setAll(!all)}>{all ? 'Fewer' : `${hard.length - cut} more`}</button>}<input aria-label="Add a skill" list="skills" placeholder="Add a skill" value={add} onChange={(e) => put(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const k = [...skills.keys()].find((s) => s.toLowerCase().startsWith(add.trim().toLowerCase())); if (add.trim() && k) put(k) } }} /><datalist id="skills">{[...skills.keys()].filter((s) => !p.skills.includes(s)).map((s) => <option key={s}>{s}</option>)}</datalist></div>
    </>
  )
}

function One({ f, p, state, doubts, back }: { f: Fit; p: Profile; state?: Mark; doubts?: Doubt; back: () => void }) {
  const j = f.read.job
  const held = f.have.length + f.near.length
  const parts = f.read.lines.map((l) => ({ ...l, ...weigh(l, p) }))
  const need = parts.filter((l) => l.part === 'need'), nice = parts.filter((l) => l.part === 'nice')
  const rest = parts.filter((l) => l.part === 'do' || l.part === 'other')
  const asks = need.length ? need : parts.filter((l) => l.mark && l.part !== 'nice')
  const row = (l: (typeof parts)[number], i: number) => <li key={i} className={`m-${l.mark || 'none'}`}><span className="hide">{{ yes: 'You have this: ', part: 'You have some of this: ', no: 'Not in your CV: ', '': '' }[l.mark]}</span>{l.text}{l.proof && l.mark !== 'no' && <small>Your CV: {l.proof.length > 130 ? `${l.proof.slice(0, 127)}...` : l.proof}</small>}</li>
  return (
    <article className="one">
      <button type="button" className="text back" onClick={back}>All jobs</button>
      <h2>{j.title}</h2>
      <p className="meta">{[j.company, where(j, p.country), j.type.toLowerCase(), pay(j), age(j.at) && `posted ${age(j.at)}`].filter(Boolean).join(', ')}</p>
      <div className="act"><a className="button" href={j.link} target="_blank" rel="noopener">Apply {['Himalayas', 'Remotive', 'Jobicy', 'Remote OK'].includes(j.source) ? 'on' : 'at'} {j.source}</a>{(['kept', 'applied', 'hidden'] as Mark[]).map((m) => <button type="button" className="text" key={m} aria-pressed={state === m} onClick={() => mark(j.id, m)}>{state === m ? { kept: 'Kept', applied: 'Applied', hidden: 'Hidden' }[m] : { kept: 'Keep', applied: 'I applied', hidden: 'Hide' }[m]}</button>)}</div>
      {doubts && doubts.why.length > 0 && <div className={`doubt ${doubts.ghost ? 'firm' : ''}`}><h3>{doubts.ghost ? 'Probably not worth your time' : 'Worth checking first'}</h3><ul>{doubts.why.map((w) => <li key={w}>{w}</li>)}</ul></div>}
      <div className="sum"><b>{f.score}</b><div><h3>{word(f.score)}</h3><ul>
        {f.asked > 0 && <li>{held} of the {many(f.asked, 'skill')} it names{f.near.length > 0 && `, counting ${f.near.slice(0, 2).map((n) => `${n.own} towards ${n.ask}`).join(' and ')}`}.</li>}
        {f.wants !== undefined && f.wants > 0 && <li>{p.years === undefined ? `It wants about ${many(f.wants, 'year')}.` : f.short ? `It wants ${many(f.wants, 'year')}. You have ${p.years}.` : `Your ${many(p.years, 'year')} ${p.years === 1 ? 'covers' : 'cover'} the ${f.wants} it wants.`}</li>}
        <li>{f.role >= 0.95 ? 'It is the kind of work you want.' : f.role >= 0.5 ? 'It is close to the work you want.' : f.role >= 0.3 ? 'It is a step away from the work you want.' : 'It is a different kind of work.'}</li>
        {f.language && <li>It needs {f.language}, which your CV does not mention.</li>}
      </ul></div></div>
      {f.lack.length > 0 && <div className="lack"><h3>Not in your CV</h3><ul>{f.lack.slice(0, 8).map((s) => <li key={s}><span>{s}</span><button type="button" className="text" onClick={() => me({ skills: [...p.skills, s] })}>I have it</button></li>)}</ul></div>}
      {asks.length > 0 && <><h3>What it asks for</h3><ul className="lines">{asks.map(row)}</ul></>}
      {nice.length > 0 && <><h3>Nice to have</h3><ul className="lines">{nice.map(row)}</ul></>}
      {need.length > 0 && rest.length > 0 && <><h3>The work</h3><div className="prose">{rest.slice(0, 14).map((l, i) => (l.item ? <p className="item" key={i}>{l.text}</p> : <p key={i}>{l.text}</p>))}</div></>}
      {!asks.length && <div className="prose">{parts.slice(0, 14).map((l, i) => <p key={i}>{l.text}</p>)}</div>}
      <p className="quiet">From <a href={j.link} target="_blank" rel="noopener">{j.source}</a>. Read the full post there before you apply.</p>
    </article>
  )
}
