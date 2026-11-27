import { useEffect, useState } from "react";
import api from "../services/api.js";

const empty = { title: "", category: "Education", location: "Visakhapatnam", description: "", goal: 50000, raised: 0, image: "" };

export default function Admin() {
  const [programs, setPrograms] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  async function load() {
    try { const res = await api.get("/programs"); setPrograms(res.data); }
    catch { setMessage("Cannot reach API. Start the backend using npm run server."); }
  }
  useEffect(() => { load(); }, []);
  function update(e) { setForm({ ...form, [e.target.name]: e.target.value }); }
  async function submit(e) {
    e.preventDefault();
    const payload = { ...form, goal: Number(form.goal), raised: Number(form.raised) };
    try {
      if (editingId) await api.put(`/programs/${editingId}`, payload);
      else await api.post("/programs", payload);
      setForm(empty); setEditingId(null); setMessage("Program saved successfully."); load();
    } catch { setMessage("Could not save program. Check that the backend is running."); }
  }
  async function remove(id) {
    if (!window.confirm("Delete this program?")) return;
    try { await api.delete(`/programs/${id}`); setMessage("Program deleted."); load(); }
    catch { setMessage("Could not delete program."); }
  }
  function edit(program) { setEditingId(program.id); setForm({ ...program }); window.scrollTo({ top: 0, behavior: "smooth" }); }
  return <section className="section container"><div className="page-heading"><span className="eyebrow">MANAGE CONTENT</span><h1>Admin dashboard</h1><p>Add, edit and remove programs in the demo database.</p></div>{message && <div className="notice">{message}</div>}<form className="admin-form" onSubmit={submit}><h2>{editingId ? "Edit program" : "Add a program"}</h2><div className="form-grid"><label>Program title<input name="title" value={form.title} onChange={update} required /></label><label>Category<select name="category" value={form.category} onChange={update}><option>Education</option><option>Healthcare</option><option>Environment</option><option>Community</option></select></label><label>Location<input name="location" value={form.location} onChange={update} /></label><label>Goal amount (₹)<input name="goal" type="number" min="1" value={form.goal} onChange={update} /></label><label>Raised amount (₹)<input name="raised" type="number" min="0" value={form.raised} onChange={update} /></label><label>Image URL<input name="image" value={form.image} onChange={update} /></label></div><label>Description<textarea name="description" rows="3" value={form.description} onChange={update} required /></label><div className="form-actions"><button className="button">{editingId ? "Update program" : "Add program"}</button>{editingId && <button type="button" className="button button-outline" onClick={() => { setEditingId(null); setForm(empty); }}>Cancel edit</button>}</div></form><h2 className="admin-list-title">Existing programs</h2><div className="admin-list">{programs.map((p) => <div className="admin-row" key={p.id}><div><strong>{p.title}</strong><span>{p.category} · {p.location}</span></div><div className="form-actions"><button className="button button-outline button-small" onClick={() => edit(p)}>Edit</button><button className="button button-danger button-small" onClick={() => remove(p.id)}>Delete</button></div></div>)}</div></section>;
}
