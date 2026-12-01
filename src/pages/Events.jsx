import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../services/api.js";

const RSVP_STORAGE_KEY = "ngo_event_rsvps_v1";

function loadRsvps() {
  try {
    const raw = localStorage.getItem(RSVP_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function saveRsvps(ids) {
  try {
    localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(ids));
  } catch {}
}

export default function Events() {
  const [events, setEvents] = useState([]);
  const [rsvpIds, setRsvpIds] = useState(() => loadRsvps());
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/events");
      setEvents(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        err?.friendlyMessage || "Unable to load upcoming events from the server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  function handleToggleRsvp(eventId) {
    const key = String(eventId);
    setRsvpIds((prev) => {
      const next = prev.includes(key)
        ? prev.filter((id) => id !== key)
        : [...prev, key];
      saveRsvps(next);
      return next;
    });
  }

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return events;
    return events.filter((evt) => {
      const haystack = `${evt.title || ""} ${evt.location || ""} ${
        evt.date || ""
      } ${evt.description || ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [events, search]);

  return (
    <section className="section container">
      <div className="page-heading">
        <span className="eyebrow">VOLUNTEER DRIVES</span>
        <h1>Upcoming community events</h1>
        <p>
          Join local clean-ups, donation drives, and outreach sessions. RSVP to
          save your spot.
        </p>
      </div>

      <div style={{ maxWidth: "420px", marginBottom: "22px" }}>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search events by title or location..."
          aria-label="Search events"
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: "8px",
            border: "1px solid var(--border)",
            background: "var(--surface)",
          }}
        />
      </div>

      {error && (
        <div className="notice notice-error" role="alert">
          {error}{" "}
          <button
            type="button"
            className="button button-small button-outline"
            style={{ marginLeft: "10px" }}
            onClick={loadEvents}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <p>Loading events...</p>
      ) : filteredEvents.length > 0 ? (
        <div className="admin-list">
          {filteredEvents.map((evt) => {
            const joined = rsvpIds.includes(String(evt.id));

            return (
              <article key={evt.id} className="admin-row">
                <div>
                  <span className="eyebrow">
                    {evt.date || "Scheduled"} ·{" "}
                    {evt.location || "Visakhapatnam"}
                  </span>
                  <strong>{evt.title}</strong>
                  <span>{evt.description}</span>
                </div>

                <div className="form-actions">
                  {joined && (
                    <span
                      style={{
                        fontSize: "0.84rem",
                        color: "var(--success)",
                        fontWeight: 600,
                      }}
                    >
                      RSVP Confirmed
                    </span>
                  )}
                  <button
                    type="button"
                    className={`button button-small ${
                      joined ? "button-outline" : ""
                    }`}
                    onClick={() => handleToggleRsvp(evt.id)}
                  >
                    {joined ? "Cancel RSVP" : "RSVP Now"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="notice">No events match your search.</div>
      )}
    </section>
  );
}