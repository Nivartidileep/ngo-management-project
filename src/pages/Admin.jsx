import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../services/api.js";

const EMPTY_FORM = {
  title: "",
  category: "Education",
  location: "Visakhapatnam",
  description: "",
  goal: 50000,
  raised: 0,
  image: "",
};

const CATEGORIES = ["Education", "Healthcare", "Environment", "Community"];
const FALLBACK_PREVIEW =
  "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=600&q=80";

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

function getErrorMessage(err, fallback) {
  return err?.friendlyMessage || err?.response?.data?.message || fallback;
}

export default function Admin() {
  const [programs, setPrograms] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const [loadingList, setLoadingList] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [adjustingId, setAdjustingId] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const [feedback, setFeedback] = useState(null); // { type: "success" | "error", text: string }

  const loadPrograms = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoadingList(true);
    try {
      const res = await api.get("/programs");
      const list = Array.isArray(res.data) ? res.data : [];
      setPrograms(list);
      if (!silent) setFeedback(null);
    } catch (err) {
      setFeedback({
        type: "error",
        text: getErrorMessage(
          err,
          "Cannot reach API. Start the backend server and verify /programs."
        ),
      });
    } finally {
      if (!silent) setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadPrograms();
  }, [loadPrograms]);

  function handleFieldChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function startEdit(program) {
    setFeedback(null);
    setEditingId(program.id);
    setForm({
      title: program.title || "",
      category: program.category || "Education",
      location: program.location || "Visakhapatnam",
      description: program.description || "",
      goal: Number(program.goal ?? 50000),
      raised: Number(program.raised ?? 0),
      image: program.image || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function validatePayload(data) {
    if (!data.title.trim()) return "Program title is required.";
    if (!data.description.trim()) return "Description is required.";
    if (!data.location.trim()) return "Location is required.";
    if (Number.isNaN(data.goal) || data.goal < 1) {
      return "Goal amount must be at least ₹1.";
    }
    if (Number.isNaN(data.raised) || data.raised < 0) {
      return "Raised amount cannot be negative.";
    }
    if (data.image.trim()) {
      try {
        const parsed = new URL(data.image.trim());
        if (!["http:", "https:"].includes(parsed.protocol)) {
          return "Image URL must start with http:// or https://.";
        }
      } catch {
        return "Please enter a valid Image URL or leave it blank.";
      }
    }
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback(null);

    const payload = {
      title: form.title.trim(),
      category: form.category.trim() || "Community",
      location: form.location.trim() || "India",
      description: form.description.trim(),
      goal: Number(form.goal),
      raised: Number(form.raised),
      image: form.image.trim() || FALLBACK_PREVIEW,
    };

    const validationError = validatePayload(payload);
    if (validationError) {
      setFeedback({ type: "error", text: validationError });
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingId != null) {
        const res = await api.patch(`/programs/${editingId}`, payload);
        const updated = res.data && typeof res.data === "object" ? res.data : { id: editingId, ...payload };
        setPrograms((prev) =>
          prev.map((item) =>
            String(item.id) === String(editingId) ? { ...item, ...updated } : item
          )
        );
        setFeedback({
          type: "success",
          text: `Updated program "${payload.title}".`,
        });
        resetForm();
      } else {
        const res = await api.post("/programs", {
          ...payload,
          createdAt: new Date().toISOString(),
        });
        const created =
          res.data && typeof res.data === "object"
            ? res.data
            : { id: Date.now(), ...payload };
        setPrograms((prev) => [created, ...prev]);
        setFeedback({
          type: "success",
          text: `Created program "${payload.title}".`,
        });
        resetForm();
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: getErrorMessage(
          err,
          editingId != null
            ? "Failed to update the program."
            : "Failed to create the program."
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleQuickBoost(program, delta = 5000) {
    setAdjustingId(program.id);
    setFeedback(null);
    const nextRaised = Number(program.raised || 0) + delta;

    try {
      await api.patch(`/programs/${program.id}`, { raised: nextRaised });
      setPrograms((prev) =>
        prev.map((item) =>
          String(item.id) === String(program.id)
            ? { ...item, raised: nextRaised }
            : item
        )
      );
      setFeedback({
        type: "success",
        text: `Added ${formatINR(delta)} to "${program.title}".`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: getErrorMessage(err, "Could not update raised amount."),
      });
    } finally {
      setAdjustingId(null);
    }
  }

  async function handleDelete(program) {
    if (
      !window.confirm(
        `Delete "${program.title}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    setDeletingId(program.id);
    setFeedback(null);
    try {
      await api.delete(`/programs/${program.id}`);
      setPrograms((prev) =>
        prev.filter((item) => String(item.id) !== String(program.id))
      );
      if (String(editingId) === String(program.id)) {
        resetForm();
      }
      setFeedback({
        type: "success",
        text: `Deleted program "${program.title}".`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: getErrorMessage(err, "Failed to delete the program."),
      });
    } finally {
      setDeletingId(null);
    }
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(programs, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hopebridge-programs-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const stats = useMemo(() => {
    const totalPrograms = programs.length;
    const totalRaised = programs.reduce(
      (sum, p) => sum + Number(p.raised || 0),
      0
    );
    const totalGoal = programs.reduce(
      (sum, p) => sum + Number(p.goal || 0),
      0
    );
    const avgProgress =
      totalPrograms > 0
        ? Math.round(
            programs.reduce((sum, p) => {
              const g = Math.max(1, Number(p.goal || 1));
              const r = Math.max(0, Number(p.raised || 0));
              return sum + Math.min(100, (r / g) * 100);
            }, 0) / totalPrograms
          )
        : 0;

    return { totalPrograms, totalRaised, totalGoal, avgProgress };
  }, [programs]);

  const filterCategories = useMemo(() => {
    const set = new Set([...CATEGORIES, ...programs.map((p) => p.category).filter(Boolean)]);
    return ["All", ...Array.from(set)];
  }, [programs]);

  const visiblePrograms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = programs.filter((p) => {
      if (categoryFilter !== "All" && p.category !== categoryFilter) return false;
      if (!q) return true;
      const haystack = `${p.title || ""} ${p.category || ""} ${p.location || ""} ${
        p.description || ""
      }`.toLowerCase();
      return haystack.includes(q);
    });

    const sorted = [...filtered];
    if (sortBy === "most-raised") {
      sorted.sort((a, b) => Number(b.raised || 0) - Number(a.raised || 0));
    } else if (sortBy === "highest-goal") {
      sorted.sort((a, b) => Number(b.goal || 0) - Number(a.goal || 0));
    } else if (sortBy === "title-asc") {
      sorted.sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""))
      );
    } else {
      sorted.reverse();
    }

    return sorted;
  }, [programs, searchQuery, categoryFilter, sortBy]);

  const previewSrc = form.image.trim() || FALLBACK_PREVIEW;

  return (
    <section className="section container">
      <div className="page-heading">
        <span className="eyebrow">ADMINISTRATION</span>
        <h1>Manage NGO programs</h1>
        <p>
          Create new initiatives, update funding progress, and keep community
          listings accurate.
        </p>
      </div>

      {/* KPI Metrics */}
      <div className="admin-stats">
        <article className="stat-card">
          <span className="stat-label">Total Programs</span>
          <strong className="stat-value">{stats.totalPrograms}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Total Raised</span>
          <strong className="stat-value">{formatINR(stats.totalRaised)}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Combined Goal</span>
          <strong className="stat-value">{formatINR(stats.totalGoal)}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Avg. Goal Progress</span>
          <strong className="stat-value">{stats.avgProgress}%</strong>
        </article>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`notice ${
            feedback.type === "error" ? "notice-error" : "notice-success"
          }`}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.text}
        </div>
      )}

      {/* Create / Edit Program Form */}
      <form className="admin-form" onSubmit={handleSubmit}>
        <h2>{editingId != null ? "Edit program" : "Add new program"}</h2>

        <div className="form-grid">
          <label>
            Program title *
            <input
              name="title"
              value={form.title}
              onChange={handleFieldChange}
              placeholder="Clean Drinking Water Drive"
              required
            />
          </label>

          <label>
            Category *
            <select
              name="category"
              value={form.category}
              onChange={handleFieldChange}
            >
              {filterCategories
                .filter((c) => c !== "All")
                .map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
            </select>
          </label>

          <label>
            Location *
            <input
              name="location"
              value={form.location}
              onChange={handleFieldChange}
              placeholder="Visakhapatnam"
              required
            />
          </label>

          <label>
            Funding goal (₹) *
            <input
              type="number"
              name="goal"
              min="1"
              step="100"
              value={form.goal}
              onChange={handleFieldChange}
              required
            />
          </label>

          <label>
            Amount raised so far (₹)
            <input
              type="number"
              name="raised"
              min="0"
              step="100"
              value={form.raised}
              onChange={handleFieldChange}
            />
          </label>

          <label>
            Cover image URL (optional)
            <input
              type="url"
              name="image"
              value={form.image}
              onChange={handleFieldChange}
              placeholder="https://images.unsplash.com/..."
            />
          </label>
        </div>

        <label>
          Description *
          <textarea
            name="description"
            rows="3"
            value={form.description}
            onChange={handleFieldChange}
            placeholder="Describe the objective, beneficiaries, and expected community impact..."
            required
          />
        </label>

        {/* Live Image Preview */}
        <div
          className="image-preview-box"
          style={{
            display: "flex",
            gap: "14px",
            alignItems: "center",
            marginBottom: "18px",
          }}
        >
          <img
            src={previewSrc}
            alt="Program cover preview"
            style={{
              width: "96px",
              height: "64px",
              objectFit: "cover",
              borderRadius: "8px",
              flexShrink: 0,
            }}
            onError={(e) => {
              if (e.currentTarget.src !== FALLBACK_PREVIEW) {
                e.currentTarget.src = FALLBACK_PREVIEW;
              }
            }}
          />
          <div style={{ fontSize: "12px", color: "var(--muted)" }}>
            <strong>Cover Preview:</strong>{" "}
            {form.image.trim() ? form.image.trim() : "Using default HopeBridge photo"}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="button" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : editingId != null
              ? "Save changes"
              : "Create program"}
          </button>

          {editingId != null && (
            <button
              type="button"
              className="button button-outline"
              onClick={resetForm}
              disabled={isSubmitting}
            >
              Cancel edit
            </button>
          )}
        </div>
      </form>

      {/* Existing Programs List & Toolbar */}
      <div
        className="section-heading"
        style={{ marginTop: "42px", marginBottom: "16px" }}
      >
        <div>
          <span className="eyebrow">CATALOG</span>
          <h2 className="admin-list-title" style={{ marginTop: "4px", marginBottom: 0 }}>
            Existing programs ({visiblePrograms.length})
          </h2>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="button button-small button-outline"
            onClick={() => loadPrograms()}
            disabled={loadingList}
          >
            Refresh
          </button>
          <button
            type="button"
            className="button button-small button-outline"
            onClick={handleExportJson}
            disabled={!programs.length}
          >
            Export JSON
          </button>
        </div>
      </div>

      <div className="admin-toolbar admin-filters" style={{ marginBottom: "18px" }}>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter by title, city, or description..."
          aria-label="Filter admin programs"
        />

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter admin programs by category"
        >
          {filterCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "All" ? "All Categories" : cat}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort admin programs"
        >
          <option value="newest">Sort: Newest First</option>
          <option value="most-raised">Sort: Most Raised</option>
          <option value="highest-goal">Sort: Highest Goal</option>
          <option value="title-asc">Sort: Title (A–Z)</option>
        </select>
      </div>

      {loadingList ? (
        <p>Loading programs...</p>
      ) : visiblePrograms.length > 0 ? (
        <div className="admin-list admin-program-list">
          {visiblePrograms.map((program) => {
            const raised = Number(program.raised || 0);
            const goal = Math.max(1, Number(program.goal || 1));
            const pct = Math.min(100, Math.round((raised / goal) * 100));

            return (
              <article className="admin-row" key={program.id}>
                <div>
                  <span className="eyebrow">
                    {program.category || "Community"} · {program.location || "India"}
                  </span>
                  <strong>{program.title}</strong>
                  <span>
                    {formatINR(raised)} raised of {formatINR(goal)} ({pct}%)
                  </span>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="button button-small button-outline"
                    onClick={() => handleQuickBoost(program, 5000)}
                    disabled={adjustingId === program.id}
                  >
                    {adjustingId === program.id ? "Updating..." : "+₹5,000"}
                  </button>

                  <button
                    type="button"
                    className="button button-small button-outline"
                    onClick={() => startEdit(program)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="button button-small button-danger"
                    onClick={() => handleDelete(program)}
                    disabled={deletingId === program.id}
                  >
                    {deletingId === program.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p>No programs match the current filter.</p>
      )}
    </section>
  );
}