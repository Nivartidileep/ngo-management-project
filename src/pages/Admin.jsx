import { useState } from 'react'
import { SEED } from '../data.js'
import { useLocal, money } from '../store.js'

// One schema per section: fields drive the table columns and the form
const SCHEMAS = {
  donors: { label: 'Donors', fields: [
    { k: 'name', l: 'Name' }, { k: 'phone', l: 'Phone', type: 'tel' },
    { k: 'email', l: 'Email', type: 'email' }, { k: 'city', l: 'City' } ] },
  volunteers: { label: 'Volunteers', fields: [
    { k: 'name', l: 'Name' }, { k: 'phone', l: 'Phone', type: 'tel' },
    { k: 'skill', l: 'Skill' },
    { k: 'status', l: 'Status', options: ['Active', 'Inactive'] } ] },
  events: { label: 'Events', fields: [
    { k: 'title', l: 'Event' }, { k: 'date', l: 'Date', type: 'date' },
    { k: 'location', l: 'Location' },
    { k: 'status', l: 'Status', options: ['Upcoming', 'Completed'] } ] },
  donations: { label: 'Donations', fields: [
    { k: 'donorId', l: 'Donor', type: 'donor' },
    { k: 'amount', l: 'Amount (₹)', type: 'money' },
    { k: 'date', l: 'Date', type: 'date' },
    { k: 'purpose', l: 'Purpose' },
    { k: 'mode', l: 'Mode', options: ['UPI', 'Cash', 'Bank transfer', 'Cheque'] } ] },
}

function Dashboard({ data }) {
  const total = data.donations.reduce((s, d) => s + Number(d.amount), 0)
  const upcoming = data.events.filter(e => e.status === 'Upcoming')
  const stats = [
    ['Total raised', money(total)], ['Donors', data.donors.length],
    ['Active volunteers', data.volunteers.filter(v => v.status === 'Active').length],
    ['Upcoming events', upcoming.length] ]
  const donorName = id => data.donors.find(d => d.id === id)?.name ?? '—'
  const recent = [...data.donations].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  return (
    <>
      <div className="stats">
        {stats.map(([l, v]) => <div className="panel stat" key={l}><span>{l}</span><strong>{v}</strong></div>)}
      </div>
      <div className="two">
        <div className="panel"><h3>Recent donations</h3>
          {recent.length === 0 ? <p className="muted">No donations yet. Add one in Donations.</p> :
            <ul>{recent.map(d => <li key={d.id}><span>{donorName(d.donorId)} · {d.purpose}</span><b>{money(d.amount)}</b></li>)}</ul>}
        </div>
        <div className="panel"><h3>Upcoming events</h3>
          {upcoming.length === 0 ? <p className="muted">No upcoming events. Add one in Events.</p> :
            <ul>{upcoming.map(e => <li key={e.id}><span>{e.title} · {e.location}</span><b>{e.date}</b></li>)}</ul>}
        </div>
      </div>
    </>
  )
}

function Manager({ schema, rows, setRows, donors }) {
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null)
  const show = (f, r) =>
    f.type === 'donor' ? (donors.find(d => d.id === Number(r[f.k]))?.name ?? '—')
    : f.type === 'money' ? money(r[f.k]) : r[f.k]
  const shown = rows.filter(r =>
    schema.fields.map(f => show(f, r)).join(' ').toLowerCase().includes(q.toLowerCase()))
  const blank = () => Object.fromEntries(schema.fields.map(f =>
    [f.k, f.options ? f.options[0] : f.type === 'donor' ? (donors[0]?.id ?? '') : '']))
  const save = e => {
    e.preventDefault()
    const row = { ...form }
    if (row.donorId !== undefined) row.donorId = Number(row.donorId)
    setRows(form.id ? rows.map(r => r.id === form.id ? row : r) : [...rows, { ...row, id: Date.now() }])
    setForm(null)
  }
  const remove = r => { if (confirm('Delete this record?')) setRows(rows.filter(x => x.id !== r.id)) }
  const needsDonor = schema.fields.some(f => f.type === 'donor') && donors.length === 0

  return (
    <div className="panel">
      <div className="bar">
        <input placeholder={`Search ${schema.label.toLowerCase()}`} value={q} onChange={e => setQ(e.target.value)} />
        <button className="btn" disabled={needsDonor} onClick={() => setForm(blank())}>Add record</button>
      </div>
      {needsDonor && <p className="error">Add a donor first, then you can record donations.</p>}
      {form && (
        <form className="form" onSubmit={save}>
          {schema.fields.map(f => (
            <label key={f.k}>{f.l}
              {f.options ? (
                <select value={form[f.k]} onChange={e => setForm({ ...form, [f.k]: e.target.value })}>
                  {f.options.map(o => <option key={o}>{o}</option>)}
                </select>
              ) : f.type === 'donor' ? (
                <select value={form[f.k]} onChange={e => setForm({ ...form, [f.k]: e.target.value })}>
                  {donors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              ) : (
                <input required type={f.type === 'money' ? 'number' : f.type || 'text'}
                  min={f.type === 'money' ? 1 : undefined} value={form[f.k]}
                  onChange={e => setForm({ ...form, [f.k]: e.target.value })} />
              )}
            </label>
          ))}
          <div className="actions">
            <button className="btn">Save record</button>
            <button type="button" className="btn ghost" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}
      <div className="scroll">
        <table>
          <thead><tr>{schema.fields.map(f => <th key={f.k}>{f.l}</th>)}<th></th></tr></thead>
          <tbody>
            {shown.map(r => (
              <tr key={r.id}>
                {schema.fields.map(f => <td key={f.k}>{show(f, r)}</td>)}
                <td className="row-actions">
                  <button className="link" onClick={() => setForm({ ...r })}>Edit</button>
                  <button className="link danger" onClick={() => remove(r)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="muted pad">Nothing here yet. Use Add record to create one.</p>}
      </div>
    </div>
  )
}

export default function Admin({ onLogout, go }) {
  const [tab, setTab] = useState('dashboard')
  const [donors, setDonors] = useLocal('ngo_donors', SEED.donors)
  const [volunteers, setVolunteers] = useLocal('ngo_volunteers', SEED.volunteers)
  const [events, setEvents] = useLocal('ngo_events', SEED.events)
  const [donations, setDonations] = useLocal('ngo_donations', SEED.donations)
  const data = { donors, volunteers, events, donations }
  const setters = { donors: setDonors, volunteers: setVolunteers, events: setEvents, donations: setDonations }
  return (
    <div className="admin">
      <aside>
        <h2>NGO Manager</h2>
        <nav>
          {['dashboard', ...Object.keys(SCHEMAS)].map(t => (
            <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {t === 'dashboard' ? 'Dashboard' : SCHEMAS[t].label}
            </button>
          ))}
        </nav>
        <button className="link out" onClick={() => go('home')}>View website</button>
        <button className="link out" onClick={onLogout}>Sign out</button>
      </aside>
      <main>
        <h1>{tab === 'dashboard' ? 'Dashboard' : SCHEMAS[tab].label}</h1>
        {tab === 'dashboard'
          ? <Dashboard data={data} />
          : <Manager key={tab} schema={SCHEMAS[tab]} rows={data[tab]} setRows={setters[tab]} donors={donors} />}
      </main>
    </div>
  )
}
