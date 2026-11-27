import { useEffect, useState } from "react";
import api from "../services/api.js";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/events").then((res) => setEvents(res.data)).catch(() => setError("Start the backend with npm run server to load events."));
  }, []);
  return <section className="section container"><div className="page-heading"><span className="eyebrow">MEET, HELP, CONNECT</span><h1>Upcoming events</h1><p>Take part in local activities and meet people who care.</p></div>{error && <div className="notice">{error}</div>}<div className="event-grid">{events.map((event) => <article className="event-card" key={event.id}><div className="event-date">{new Date(`${event.date}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</div><div><h3>{event.title}</h3><p>{event.description}</p><span className="eyebrow">⌖ {event.location}</span></div></article>)}</div>{!events.length && !error && <p>No events announced yet.</p>}</section>;
}
