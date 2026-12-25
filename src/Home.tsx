import { useDeferredValue, useMemo, useRef, useState } from 'react'
import { countries, World } from './engine/geo.ts'
import { measure } from './engine/profile.ts'
import { skills } from './engine/skills.ts'
import { words } from './file.ts'
import { set, useStore } from './store.ts'

const example = `Ada Nwosu
Frontend Developer, Lagos

Frontend developer with 4 years of experience building fast, accessible web apps.

Work experience
Frontend Developer, a Lagos agency, March 2023 – Present
• Built client websites with React, TypeScript and Next.js
• Added GSAP animation and connected pages to REST APIs
Junior Web Developer, Jan 2022 – Feb 2023
• Turned Figma designs into responsive HTML, CSS and JavaScript

Education
BSc Computer Science, 2017 – 2021

Skills: React, TypeScript, Next.js, Tailwind CSS, Git, Figma, Node.js`

export default function Home() {
  const old = useStore().me
  const [text, setText] = useState(old?.text ?? '')
  const [country, setCountry] = useState(old?.country ?? World)
  const [bad, setBad] = useState('')
  const [over, setOver] = useState(false)
  const [busy, setBusy] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const slow = useDeferredValue(text)
  const p = useMemo(() => measure(slow), [slow])
  const shown = p.skills.filter((s) => skills.get(s)!.group !== 'soft')
  const open = async (f?: File) => { if (!f) return; setBad(''); setBusy(true); try { setText((await words(f)).replace(/\n{3,}/g, '\n\n').trim()) } catch (e) { setBad((e as Error).message || 'That file could not be read.') } setBusy(false) }
  const go = (t: string) => {
    const m = measure(t, country)
    if (!m.skills.length && !m.roles.length) return setBad('That is too little to go on. Add what you do and the tools or skills you use.')
    set({ me: m }); history.pushState({}, '', '/jobs'); dispatchEvent(new PopStateEvent('popstate')); scrollTo(0, 0)
  }
  return (
    <main className="home">
      <div className="ask">
        <h1>See which jobs fit&nbsp;you</h1>
        <form onSubmit={(e) => { e.preventDefault(); go(text) }}>
          <div className={`cloth ${over ? 'over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); open(e.dataTransfer.files[0]) }}>
            <textarea aria-label="Your CV" value={text} onChange={(e) => { setText(e.target.value); setBad('') }} placeholder="Paste your CV here, or write a few lines about what you do and the tools you use" spellCheck={false} />
          </div>
          {bad && <p className="bad" role="alert">{bad}</p>}
          <div className="row"><button className="button" disabled={!text.trim()}>Measure me</button><button type="button" className="text" onClick={() => file.current!.click()}>{busy ? 'Reading' : 'Open a CV file'}</button>{!text.trim() && <button type="button" className="text" onClick={() => setText(example)}>Use an example</button>}<label className="live">Find jobs open <select value={country} onChange={(e) => setCountry(e.target.value)}>{countries.map((c) => <option key={c} value={c}>{c === World ? 'worldwide' : `in ${c}`}</option>)}</select></label>
            <input ref={file} type="file" hidden accept=".pdf,.docx,.txt,.md" onChange={(e) => { open(e.target.files?.[0]); e.target.value = '' }} /></div>
          <p className="quiet">Your CV stays in this browser. Only the kind of work you do and where you are looking are sent, to find openings.</p>
        </form>
      </div>
      <div className="roll" aria-live="polite" style={{ '--n': shown.length } as React.CSSProperties}>
        <div className="long"><div className="marks" />{shown.length ? shown.map((s) => <span key={s}>{s}</span>) : <span className="start">0</span>}</div><div className="tip" />
        <p>{shown.length ? `${shown.length} ${shown.length === 1 ? 'skill' : 'skills'}${p.years ? `, ${p.years} ${p.years === 1 ? 'year' : 'years'} of work` : ''}` : ''}</p>
      </div>
    </main>
  )
}
