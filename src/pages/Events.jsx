import { useState } from 'react'
import { SEED } from '../data.js'
import { useLocal } from '../store.js'
import { EventRow } from '../components.jsx'

export default function Events({ saved, toggle }) {
  const [events] = useLocal('ngo_events', SEED.events)
  const [filter, setFilter] = useState('All')
  const shown = events.filter(e => filter === 'All' || e.status === filter).sort((a, b) => a.date.localeCompare(b.date))
  return (
    <section className="section">
      <h1>Events</h1>
      <div className="tabs">
        {['All', 'Upcoming', 'Completed'].map(f => (
          <button key={f} className={'btn ' + (filter === f ? 'solid' : 'ghost')} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      {shown.length === 0 ? <p className="muted">No events in this list yet.</p> :
        shown.map(e => <EventRow key={e.id} e={e} saved={saved} toggle={toggle} />)}
    </section>
  )
}
