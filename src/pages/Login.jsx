import { useState } from 'react'

export default function Login({ onLogin }) {
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [err, setErr] = useState('')
  const submit = e => {
    e.preventDefault()
    if (u === 'admin' && p === 'admin123') onLogin()
    else setErr('Wrong username or password. Use admin / admin123.')
  }
  return (
    <section className="section narrow">
      <h1>Admin login</h1>
      <p className="lead">Sign in to manage donors, volunteers, events and donations.</p>
      <form className="donate" onSubmit={submit}>
        <label>Username<input value={u} onChange={e => setU(e.target.value)} autoFocus /></label>
        <label>Password<input type="password" value={p} onChange={e => setP(e.target.value)} /></label>
        {err && <p className="error">{err}</p>}
        <button className="btn solid big">Sign in</button>
      </form>
    </section>
  )
}
