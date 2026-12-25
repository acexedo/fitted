import '@fontsource-variable/albert-sans'
import '@fontsource-variable/hepta-slab'
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Home from './Home'
import Jobs from './Jobs'
import { useStore } from './store.ts'
import './styles.css'

function App() {
  const { me } = useStore()
  const [path, setPath] = useState(location.pathname)
  useEffect(() => { const f = () => setPath(location.pathname); addEventListener('popstate', f); return () => removeEventListener('popstate', f) }, [])
  const go = (to: string) => (e: React.MouseEvent) => { e.preventDefault(); if (to !== path) { history.pushState({}, '', to); dispatchEvent(new PopStateEvent('popstate')); scrollTo(0, 0) } }
  const jobs = path === '/jobs' && !!me
  return <>
    <header className="site"><a className="logo" href="/" onClick={go('/')}>Fitted</a>{me && <nav><a href="/jobs" aria-current={jobs ? 'page' : undefined} onClick={go('/jobs')}>Jobs</a><a href="/" aria-current={jobs ? undefined : 'page'} onClick={go('/')}>My CV</a></nav>}</header>
    {jobs ? <Jobs p={me} /> : <Home />}
  </>
}
createRoot(document.getElementById('root')!).render(<App />)
