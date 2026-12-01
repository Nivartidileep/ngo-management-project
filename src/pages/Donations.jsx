import { useState } from 'react'
import { PROGRAMS, SEED } from '../data.js'
import { useLocal, money } from '../store.js'

export default function Donations({ preset }) {
  const [donors, setDonors] = useLocal('ngo_donors', SEED.donors)
  const [donations, setDonations] = useLocal('ngo_donations', SEED.donations)
  const [f, setF] = useState({ name: '', email: '', amount: '1000', purpose: preset || PROGRAMS[0].title, mode: 'UPI' })
  const [done, setDone] = useState('')
  const set = (k, v) => setF({ ...f, [k]: v })
  const recent = [...donations].sort((a, b) => b.id - a.id).slice(0, 6)
  const nameOf = id => donors.find(d => d.id === id)?.name ?? 'Anonymous'

  const submit = e => {
    e.preventDefault()
    const email = f.email.trim().toLowerCase()
    let donor = donors.find(d => d.email.toLowerCase() === email)
    if (!donor) {
      donor = { id: Date.now(), name: f.name.trim(), phone: '-', email, city: '-' }
      setDonors([...donors, donor])
    }
    setDonations([...donations, { id: Date.now() + 1, donorId: donor.id, amount: Number(f.amount),
      date: new Date().toISOString().slice(0, 10), purpose: f.purpose, mode: f.mode }])
    setDone(f.name.trim())
    setF({ ...f, name: '', email: '' })
  }

  return (
    <section className="section split">
      <div>
        <h1>Make a donation</h1>
        <p className="lead">Choose an amount and a cause. Your gift is recorded right away.</p>
        {done && <p className="thanks">Thank you, {done}! Your donation has been recorded.</p>}
        <form className="donate" onSubmit={submit}>
          <label>Full name<input required value={f.name} onChange={e => set('name', e.target.value)} /></label>
          <label>Email<input required type="email" value={f.email} onChange={e => set('email', e.target.value)} /></label>
          <div className="presets">
            {[500, 1000, 2500, 5000].map(a => (
              <button type="button" key={a} className={'btn ' + (Number(f.amount) === a ? 'solid' : 'ghost')} onClick={() => set('amount', String(a))}>{money(a)}</button>
            ))}
          </div>
          <label>Amount (₹)<input required type="number" min="1" value={f.amount} onChange={e => set('amount', e.target.value)} /></label>
          <label>Program
            <select value={f.purpose} onChange={e => set('purpose', e.target.value)}>
              {PROGRAMS.map(p => <option key={p.id}>{p.title}</option>)}
            </select>
          </label>
          <label>Payment mode
            <select value={f.mode} onChange={e => set('mode', e.target.value)}>
              {['UPI', 'Cash', 'Bank transfer', 'Cheque'].map(m => <option key={m}>{m}</option>)}
            </select>
          </label>
          <button className="btn solid big">Donate {money(f.amount)}</button>
        </form>
      </div>
      <aside className="recent">
        <h3>Recent donations</h3>
        {recent.map(d => (
          <div className="line" key={d.id}><span>{nameOf(d.donorId)}<small>{d.purpose}</small></span><b>{money(d.amount)}</b></div>
        ))}
      </aside>
    </section>
  )
}
