import { PROGRAMS, SEED } from '../data.js'
import { useLocal, raisedFor } from '../store.js'
import { ProgramCard } from '../components.jsx'

export default function Programs({ go, saved, toggle }) {
  const [donations] = useLocal('ngo_donations', SEED.donations)
  return (
    <section className="section">
      <h1>Programs</h1>
      <p className="lead">Six causes we work on every day. Donate to the one that matters most to you.</p>
      <div className="grid">
        {PROGRAMS.map(p => <ProgramCard key={p.id} p={p} raised={raisedFor(p, donations)} saved={saved} toggle={toggle} go={go} />)}
      </div>
    </section>
  )
}
