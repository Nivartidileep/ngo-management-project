import { money } from './store.js'

export function ProgramCard({ p, raised, saved, toggle, go }) {
  const pct = Math.min(100, Math.round((raised / p.goal) * 100))
  const key = 'p' + p.id
  return (
    <article className="card">
      <span className="tag">{p.tag}</span>
      <h3>{p.title}</h3>
      <p>{p.desc}</p>
      <div className="meter"><div style={{ width: pct + '%' }} /></div>
      <small>{money(raised)} raised of {money(p.goal)}</small>
      <div className="row">
        <button className="btn solid" onClick={() => go('donations', p.title)}>Donate</button>
        <button className="btn ghost" onClick={() => toggle(key)}>{saved.includes(key) ? 'Saved' : 'Save'}</button>
      </div>
    </article>
  )
}

export function EventRow({ e, saved, toggle }) {
  const d = new Date(e.date + 'T00:00:00')
  const key = 'e' + e.id
  return (
    <div className="event">
      <div className="date"><strong>{d.getDate()}</strong><span>{d.toLocaleString('en', { month: 'short' })}</span></div>
      <div className="info">
        <h3>{e.title}</h3>
        <p>{e.location} · {e.date}</p>
      </div>
      <span className={'chip ' + e.status.toLowerCase()}>{e.status}</span>
      <button className="btn ghost" onClick={() => toggle(key)}>{saved.includes(key) ? 'Saved' : 'Save'}</button>
    </div>
  )
}
