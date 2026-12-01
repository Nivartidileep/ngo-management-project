import { PROGRAMS, SEED } from '../data.js'
import { useLocal, money, raisedFor } from '../store.js'
import { ProgramCard, EventRow } from '../components.jsx'

export default function Home({ go, saved, toggle }) {
  const [donations] = useLocal('ngo_donations', SEED.donations)
  const [donors] = useLocal('ngo_donors', SEED.donors)
  const [vols] = useLocal('ngo_volunteers', SEED.volunteers)
  const [events] = useLocal('ngo_events', SEED.events)
  const total = donations.reduce((s, d) => s + Number(d.amount), 0)
  const upcoming = events.filter(e => e.status === 'Upcoming').sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3)
  const stats = [
    [money(total), 'Raised so far'], [donors.length, 'Donors'],
    [vols.filter(v => v.status === 'Active').length, 'Active volunteers'], [events.length, 'Events organised'] ]
  return (
    <>
      <section className="hero">
        <span className="eyebrow">Together, we can make a difference</span>
        <h1>Building a better tomorrow, <em>one life at a time.</em></h1>
        <p>We bring people together to support education, improve community health and protect the environment.</p>
        <div className="row">
          <button className="btn light" onClick={() => go('donations')}>Donate now</button>
          <button className="btn outline" onClick={() => go('programs')}>View programs</button>
        </div>
      </section>
      <section className="strip">
        {stats.map(([v, l]) => <div key={l}><strong>{v}</strong><span>{l}</span></div>)}
      </section>
      <section className="section">
        <h2>Our programs</h2>
        <p className="lead">Every rupee goes to work on the ground. Pick a cause and help it reach its goal.</p>
        <div className="grid">
          {PROGRAMS.slice(0, 3).map(p => <ProgramCard key={p.id} p={p} raised={raisedFor(p, donations)} saved={saved} toggle={toggle} go={go} />)}
        </div>
      </section>
      <section className="section">
        <h2>Upcoming events</h2>
        <p className="lead">Join us and be part of the change.</p>
        {upcoming.length === 0 ? <p className="muted">No upcoming events right now. Check back soon.</p> :
          upcoming.map(e => <EventRow key={e.id} e={e} saved={saved} toggle={toggle} />)}
      </section>
    </>
  )
}
