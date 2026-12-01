import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import { toggleSavedProgram } from "../features/savedProgramsSlice.js";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=80";

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

export default function Home() {
  const dispatch = useDispatch();
  const savedPrograms = useSelector((state) =>
    Array.isArray(state.savedPrograms) ? state.savedPrograms : []
  );

  const [programs, setPrograms] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [progRes, evtRes] = await Promise.allSettled([
        api.get("/programs"),
        api.get("/events"),
      ]);

      const nextPrograms =
        progRes.status === "fulfilled" && Array.isArray(progRes.value.data)
          ? progRes.value.data
          : [];
      const nextEvents =
        evtRes.status === "fulfilled" && Array.isArray(evtRes.value.data)
          ? evtRes.value.data
          : [];

      setPrograms(nextPrograms);
      setEvents(nextEvents);

      if (progRes.status === "rejected" && evtRes.status === "rejected") {
        setError(
          progRes.reason?.friendlyMessage ||
            "Unable to reach the backend API right now."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const savedIdSet = useMemo(
    () => new Set(savedPrograms.map((item) => String(item.id))),
    [savedPrograms]
  );

  const summary = useMemo(() => {
    const totalRaised = programs.reduce(
      (sum, p) => sum + Number(p.raised || 0),
      0
    );
    const totalGoal = programs.reduce(
      (sum, p) => sum + Number(p.goal || 0),
      0
    );
    return {
      programCount: programs.length,
      eventCount: events.length,
      totalRaised,
      totalGoal,
    };
  }, [programs, events]);

  const featuredPrograms = useMemo(() => programs.slice(0, 3), [programs]);
  const upcomingEvents = useMemo(() => events.slice(0, 2), [events]);

  return (
    <section className="section container">
      {/* Hero Banner */}
      <div
        className="admin-form"
        style={{
          padding: "32px",
          marginBottom: "28px",
          background:
            "linear-gradient(135deg, #ffffff 0%, var(--surface-subtle) 100%)",
        }}
      >
        <span className="eyebrow">HOPEBRIDGE NGO MANAGEMENT</span>
        <h1
          style={{
            fontSize: "clamp(1.9rem, 3.6vw, 2.75rem)",
            marginTop: "8px",
            marginBottom: "12px",
          }}
        >
          Building a better tomorrow, one community at a time.
        </h1>
        <p style={{ color: "var(--muted)", maxWidth: "660px", marginBottom: "22px" }}>
          Explore active education, healthcare, and environment initiatives,
          bookmark programs to follow, RSVP to volunteer drives, and support
          transparent community funding.
        </p>

        <div className="form-actions">
          <Link to="/programs" className="button">
            Explore Programs
          </Link>
          <Link to="/donations" className="button button-outline">
            Make a Donation
          </Link>
          <Link to="/saved-programs" className="button button-outline">
            Saved ({savedPrograms.length})
          </Link>
        </div>
      </div>

      {/* Live Metrics */}
      <div className="admin-stats">
        <article className="stat-card">
          <span className="stat-label">Active Programs</span>
          <strong className="stat-value">{summary.programCount}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Funds Raised</span>
          <strong className="stat-value">
            {formatINR(summary.totalRaised)}
          </strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Target Goal</span>
          <strong className="stat-value">{formatINR(summary.totalGoal)}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Upcoming Events</span>
          <strong className="stat-value">{summary.eventCount}</strong>
        </article>
      </div>

      {error && (
        <div className="notice notice-error" role="alert">
          {error}{" "}
          <button
            type="button"
            className="button button-small button-outline"
            style={{ marginLeft: "10px" }}
            onClick={loadOverview}
          >
            Retry
          </button>
        </div>
      )}

      {/* Featured Programs */}
      <div className="section-heading" style={{ marginBottom: "16px" }}>
        <div>
          <span className="eyebrow">FEATURED INITIATIVES</span>
          <h2 style={{ marginTop: "4px", marginBottom: 0 }}>
            Programs in focus
          </h2>
        </div>
        <Link to="/programs" className="button button-small button-outline">
          View All Programs
        </Link>
      </div>

      {loading ? (
        <p>Loading programs and events...</p>
      ) : featuredPrograms.length > 0 ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
            gap: "18px",
            marginBottom: "36px",
          }}
        >
          {featuredPrograms.map((program) => {
            const raised = Number(program.raised || 0);
            const goal = Math.max(1, Number(program.goal || 1));
            const pct = Math.min(100, Math.round((raised / goal) * 100));
            const isSaved = savedIdSet.has(String(program.id));

            return (
              <article
                key={program.id}
                className="admin-form"
                style={{
                  padding: "0",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <img
                  src={program.image || FALLBACK_IMAGE}
                  alt={program.title}
                  style={{
                    width: "100%",
                    height: "175px",
                    objectFit: "cover",
                  }}
                  onError={(e) => {
                    if (e.currentTarget.src !== FALLBACK_IMAGE) {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }
                  }}
                />
                <div
                  style={{
                    padding: "18px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    flex: 1,
                  }}
                >
                  <span className="eyebrow">
                    {program.category || "Community"} ·{" "}
                    {program.location || "India"}
                  </span>
                  <h3 style={{ margin: 0, fontSize: "1.15rem" }}>
                    {program.title}
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      color: "var(--muted)",
                      fontSize: "0.9rem",
                      flex: 1,
                    }}
                  >
                    {program.description}
                  </p>

                  {/* Progress Bar */}
                  <div style={{ marginTop: "6px" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.82rem",
                        color: "var(--muted)",
                        marginBottom: "4px",
                      }}
                    >
                      <span>{formatINR(raised)} raised</span>
                      <span>{pct}%</span>
                    </div>
                    <div
                      style={{
                        height: "7px",
                        borderRadius: "999px",
                        background: "var(--surface-subtle)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: "var(--primary)",
                        }}
                      />
                    </div>
                  </div>

                  <div className="form-actions" style={{ marginTop: "10px" }}>
                    <Link
                      to={`/programs/${program.id}`}
                      className="button button-small"
                    >
                      Details
                    </Link>
                    <button
                      type="button"
                      className="button button-small button-outline"
                      onClick={() => dispatch(toggleSavedProgram(program))}
                    >
                      {isSaved ? "Saved ✓" : "Save"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p style={{ marginBottom: "32px" }}>No programs available yet.</p>
      )}

      {/* Upcoming Events */}
      <div className="section-heading" style={{ marginBottom: "14px" }}>
        <div>
          <span className="eyebrow">VOLUNTEER CALENDAR</span>
          <h2 style={{ marginTop: "4px", marginBottom: 0 }}>
            Upcoming events
          </h2>
        </div>
        <Link to="/events" className="button button-small button-outline">
          All Events
        </Link>
      </div>

      {upcomingEvents.length > 0 ? (
        <div className="admin-list">
          {upcomingEvents.map((evt) => (
            <article key={evt.id} className="admin-row">
              <div>
                <span className="eyebrow">
                  {evt.date || "Upcoming"} · {evt.location || "Visakhapatnam"}
                </span>
                <strong>{evt.title}</strong>
                <span>{evt.description}</span>
              </div>
              <Link to="/events" className="button button-small button-outline">
                Join / RSVP
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <p>No upcoming events scheduled.</p>
      )}
    </section>
  );
}