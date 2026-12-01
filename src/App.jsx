import { useState, useEffect } from 'react'
import { useLocal } from './store.js'
import Home from './pages/Home.jsx'
import Programs from './pages/Programs.jsx'
import Events from './pages/Events.jsx'
import Donations from './pages/Donations.jsx'
import Saved from './pages/Saved.jsx'
import Login from './pages/Login.jsx'
import Admin from './pages/Admin.jsx'

const LINKS = [['home', 'Home'], ['programs', 'Programs'], ['events', 'Events'], ['donations', 'Donations'], ['saved', 'Saved']]
const current = () => location.hash.replace('#/', '') || 'home'

export default function App() {
  const [page, setPage] = useState(current())
  const [auth, setAuth] = useLocal('ngo_auth', false)
  const [saved, setSaved] = useLocal('ngo_saved', [])
  const [preset, setPreset] = useState('')

  useEffect(() => {
    const onHash = () => { setPage(current()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = (p, purpose = '') => { setPreset(purpose); location.hash = '/' + p }
  const toggle = k => setSaved(saved.includes(k) ? saved.filter(x => x !== k) : [...saved, k])
  const props = { go, saved, toggle, preset }

  if (page === 'admin' && auth) return <Admin go={go} onLogout={() => { setAuth(false); go('home') }} />

  return (
    <>
      <header className="nav">
        <button className="logo" onClick={() => go('home')}><span className="mark">N</span>NGO-MANAGEMENT</button>
        <nav>
          {LINKS.map(([k, l]) => <a key={k} href={'#/' + k} className={page === k ? 'on' : ''}>{l}</a>)}
        </nav>
        <button className="btn solid" onClick={() => go(auth ? 'admin' : 'login')}>{auth ? 'Admin' : 'Login'}</button>
      </header>
      {page === 'programs' ? <Programs {...props} />
        : page === 'events' ? <Events {...props} />
        : page === 'donations' ? <Donations key={preset} {...props} />
        : page === 'saved' ? <Saved {...props} />
        : page === 'login' ? <Login onLogin={() => { setAuth(true); go('admin') }} />
        : <Home {...props} />}
      <footer>
        <strong>NGO-MANAGEMENT</strong>
        <span>Together, we can make a difference.</span>
      </footer>
    </>
  )
}
