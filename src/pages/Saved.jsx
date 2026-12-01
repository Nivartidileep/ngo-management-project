import { PROGRAMS, SEED } from '../data.js'
import { useLocal, raisedFor } from '../store.js'
import { ProgramCard, EventRow } from '../components.jsx'

export default function Saved({ go, saved, toggle }) {
  const [donations] = useLocal('ngo_donations', SEED.donations)
  const [events] = useLocal('ngo_events', SEED.events)
  const progs = PROGRAMS.filter(p => saved.includes('p' + p.id))
  const evs = events.filter(e => saved.includes('e' + e.id))
  return (
    <section className="section">
      <h1>Saved</h1>
      {progs.length + evs.length === 0 ? (
        <p className="muted">Nothing saved yet. Use Save on a program or event and it will show up here.
          <button className="link" onClick={() => go('programs')}>Browse programs</button></p>
      ) : (
        <>
          {progs.length > 0 && <div className="grid">{progs.map(p => <ProgramCard key={p.id} p={p} raised={raisedFor(p, donations)} saved={saved} toggle={toggle} go={go} />)}</div>}
          {evs.length > 0 && <div className="gap">{evs.map(e => <EventRow key={e.id} e={e} saved={saved} toggle={toggle} />)}</div>}
        </>
      )}
    </section>
  )
}
