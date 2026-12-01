import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import { toggleSavedProgram } from "../features/savedProgramsSlice.js";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=80";

const DEFAULT_CATEGORIES = [
  "All",
  "Education",
  "Healthcare",
  "Environment",
  "Community",
];

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

export default function Programs() {
  const dispatch = useDispatch();
  const savedPrograms = useSelector((state) =>
    Array.isArray(state.savedPrograms) ? state.savedPrograms : []
  );

  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const loadPrograms = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/programs");
      setPrograms(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        err?.friendlyMessage ||
          "Unable to load programs from the server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPrograms();
  }, [loadPrograms]);

  const savedIdSet = useMemo(
    () => new Set(savedPrograms.map((item) => String(item.id))),
    [savedPrograms]
  );

  const categories = useMemo(() => {
    const dynamic = programs.map((p) => p.category).filter(Boolean);
    return Array.from(new Set([...DEFAULT_CATEGORIES, ...dynamic]));
  }, [programs]);

  const filteredPrograms = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = programs.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (!q) return true;
      const text = `${p.title || ""} ${p.category || ""} ${p.location || ""} ${
        p.description || ""
      }`.toLowerCase();
      return text.includes(q);
    });

    const sorted = [...list];
    if (sortBy === "most-raised") {
      sorted.sort((a, b) => Number(b.raised || 0) - Number(a.raised || 0));
    } else if (sortBy === "highest-goal") {
      sorted.sort((a, b) => Number(b.goal || 0) - Number(a.goal || 0));
    } else if (sortBy === "progress") {
      const ratio = (item) =>
        Math.min(
          1,
          Number(item.raised || 0) / Math.max(1, Number(item.goal || 1))
        );
      sorted.sort((a, b) => ratio(b) - ratio(a));
    } else {
      sorted.reverse();
    }

    return sorted;
  }, [programs, search, category, sortBy]);

  return (
    <section className="section container">
      <div className="page-heading">
        <span className="eyebrow">INITIATIVES & DRIVES</span>
        <h1>Community programs</h1>
        <p>
          Browse active NGO programs, filter by cause or location, save
          initiatives for later, and contribute directly.
        </p>
      </div>

      {/* Filter & Sort Controls */}
      <div className="admin-toolbar" style={{ marginBottom: "22px" }}>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search programs, city, or mission..."
          aria-label="Search programs"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "All" ? "All Categories" : cat}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort programs"
        >
          <option value="newest">Sort: Newest</option>
          <option value="most-raised">Sort: Most Raised</option>
          <option value="highest-goal">Sort: Highest Goal</option>
          <option value="progress">Sort: Goal Completion %</option>
        </select>
      </div>

      {error && (
        <div className="notice notice-error" role="alert">
          {error}{" "}
          <button
            type="button"
            className="button button-small button-outline"
            style={{ marginLeft: "10px" }}
            onClick={loadPrograms}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <p>Loading programs...</p>
      ) : filteredPrograms.length > 0 ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "20px",
          }}
        >
          {filteredPrograms.map((program) => {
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
                    height: "185px",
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
                  <h2 style={{ margin: 0, fontSize: "1.18rem" }}>
                    {program.title}
                  </h2>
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

                  <div style={{ marginTop: "6px" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.84rem",
                        color: "var(--muted)",
                        marginBottom: "4px",
                      }}
                    >
                      <span>
                        <strong>{formatINR(raised)}</strong> / {formatINR(goal)}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div
                      style={{
                        height: "8px",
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

                  <div className="form-actions" style={{ marginTop: "12px" }}>
                    <Link
                      to={`/programs/${program.id}`}
                      className="button button-small"
                    >
                      View Details
                    </Link>
                    <Link
                      to={`/donations?programId=${program.id}`}
                      className="button button-small button-outline"
                    >
                      Donate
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
        <div className="notice">
          No programs match your current search or category filter.{" "}
          {(search || category !== "All") && (
            <button
              type="button"
              className="button button-small button-outline"
              style={{ marginLeft: "10px" }}
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      )}
    </section>
  );
}