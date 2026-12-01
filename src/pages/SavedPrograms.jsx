import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  clearSavedPrograms,
  removeSavedProgram,
} from "../features/savedProgramsSlice.js";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=80";

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

export default function SavedPrograms() {
  const dispatch = useDispatch();
  const savedPrograms = useSelector((state) =>
    Array.isArray(state.savedPrograms) ? state.savedPrograms : []
  );

  const totals = useMemo(() => {
    const count = savedPrograms.length;
    const totalRaised = savedPrograms.reduce(
      (sum, item) => sum + Number(item.raised || 0),
      0
    );
    const totalGoal = savedPrograms.reduce(
      (sum, item) => sum + Number(item.goal || 0),
      0
    );
    return { count, totalRaised, totalGoal };
  }, [savedPrograms]);

  return (
    <section className="section container">
      <div className="section-heading" style={{ marginBottom: "24px" }}>
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <span className="eyebrow">BOOKMARKED INITIATIVES</span>
          <h1>Saved programs</h1>
          <p>
            Review programs you bookmarked for later, check funding progress,
            or jump straight into supporting a cause.
          </p>
        </div>

        {savedPrograms.length > 0 && (
          <div className="form-actions">
            <Link to="/programs" className="button button-small button-outline">
              Browse More
            </Link>
            <button
              type="button"
              className="button button-small button-danger"
              onClick={() => dispatch(clearSavedPrograms())}
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {savedPrograms.length > 0 && (
        <div className="admin-stats">
          <article className="stat-card">
            <span className="stat-label">Saved Count</span>
            <strong className="stat-value">{totals.count}</strong>
          </article>
          <article className="stat-card">
            <span className="stat-label">Combined Raised</span>
            <strong className="stat-value">
              {formatINR(totals.totalRaised)}
            </strong>
          </article>
          <article className="stat-card">
            <span className="stat-label">Combined Goal</span>
            <strong className="stat-value">
              {formatINR(totals.totalGoal)}
            </strong>
          </article>
        </div>
      )}

      {savedPrograms.length > 0 ? (
        <div className="admin-list">
          {savedPrograms.map((program) => {
            const raised = Number(program.raised || 0);
            const goal = Math.max(1, Number(program.goal || 1));
            const pct = Math.min(100, Math.round((raised / goal) * 100));

            return (
              <article key={program.id} className="admin-row">
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: "16px",
                    flex: "1 1 420px",
                  }}
                >
                  <img
                    src={program.image || FALLBACK_IMAGE}
                    alt={program.title}
                    style={{
                      width: "96px",
                      height: "68px",
                      objectFit: "cover",
                      borderRadius: "8px",
                      flexShrink: 0,
                    }}
                    onError={(e) => {
                      if (e.currentTarget.src !== FALLBACK_IMAGE) {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }
                    }}
                  />
                  <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                    <span className="eyebrow">
                      {program.category || "Community"} ·{" "}
                      {program.location || "India"}
                    </span>
                    <strong>{program.title}</strong>
                    <span>
                      {formatINR(raised)} raised of {formatINR(goal)} ({pct}%)
                    </span>
                  </div>
                </div>

                <div className="form-actions">
                  <Link
                    to={`/programs/${program.id}`}
                    className="button button-small button-outline"
                  >
                    Details
                  </Link>
                  <Link
                    to={`/donations?programId=${program.id}`}
                    className="button button-small"
                  >
                    Donate
                  </Link>
                  <button
                    type="button"
                    className="button button-small button-danger"
                    onClick={() => dispatch(removeSavedProgram(program.id))}
                  >
                    Remove
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="admin-form" style={{ textAlign: "center", padding: "40px 24px" }}>
          <h2>No saved programs yet</h2>
          <p style={{ color: "var(--muted)", marginBottom: "18px" }}>
            Click <strong>Save</strong> on any program card to keep track of
            initiatives you care about.
          </p>
          <Link to="/programs" className="button">
            Explore Programs
          </Link>
        </div>
      )}
    </section>
  );
}