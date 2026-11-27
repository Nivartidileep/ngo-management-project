import { useState } from "react";
import api from "../services/api.js";

export default function Donations() {
  const [form, setForm] = useState({ name: "", email: "", amount: "500", message: "" });
  const [status, setStatus] = useState("");
  function update(event) { setForm({ ...form, [event.target.name]: event.target.value }); }
  async function submit(event) {
    event.preventDefault();
    setStatus("");
    try {
      await api.post("/donations", { ...form, amount: Number(form.amount), date: new Date().toISOString() });
      setStatus("Thank you! Your demo donation has been recorded.");
      setForm({ name: "", email: "", amount: "500", message: "" });
    } catch {
      setStatus("Donation API unavailable. Please start the backend using npm run server.");
    }
  }
  return <section className="section container"><div className="page-heading"><span className="eyebrow">GIVE WITH PURPOSE</span><h1>Your kindness can change a life</h1><p>This demo form records donations in the local JSON Server database. It does not process real payments.</p></div><form className="donation-form" onSubmit={submit}><label>Your name<input name="name" value={form.name} onChange={update} required /></label><label>Email<input name="email" type="email" value={form.email} onChange={update} required /></label><label>Donation amount (₹)<select name="amount" value={form.amount} onChange={update}><option value="250">₹250</option><option value="500">₹500</option><option value="1000">₹1,000</option><option value="2500">₹2,500</option><option value="5000">₹5,000</option></select></label><label>Message (optional)<textarea name="message" value={form.message} onChange={update} rows="3" /></label><button className="button button-full">Record demo donation</button>{status && <div className="notice">{status}</div>}</form></section>;
}
