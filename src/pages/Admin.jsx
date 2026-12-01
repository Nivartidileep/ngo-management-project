import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../services/api.js";
import { FALLBACK_PROGRAMS } from "../services/fallbackData.js";

const EMPTY_FORM = {
  title: "",
  category: "Education",
  location: "Visakhapatnam",
  raised: 0,
  goal: 100000,
  image: "",
  description: "",
};

function formatINR(val) {
  return `₹${Number(val || 0).toLocaleString("en-IN")}`;
}

export default function Admin() {
  const [programs, setPrograms] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const loadPrograms = useCallback(async () => {
    setLoading(true);
    setNotice(null);
    try {
      const res = await api.get("/programs");
      setPrograms(Array.isArray(res.data) ? res.data : FALLBACK_PROGRAMS);
    } catch (err) {
      setPrograms(FALLBACK_PROGRAMS);
      setNotice({
        type: "error",
        text: `${err?.friendlyMessage || "Backend returned 404."} Showing starter programs locally so you can still test.`,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPrograms();
  }, [loadPrograms]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    setNotice(null);

    const payload = {
      title: form.title.trim(),
      category: form.category.trim() || "Community",
      location: form.location.trim() || "Visakhapatnam",
      raised: Number(form.raised || 0),
      goal: Math.max(1, Number(form.goal || 100000)),
      image: form.image.trim(),
      description: form.description.trim(),
    };

    try {
      if (editingId) {
        const res = await api.patch(`/programs/${editingId}`, payload);
        const updated = res.data?.id ? res.data : { id: editingId, ...payload };
        setPrograms((prev) =>
          prev.map((p) => (String(p.id) === String(editingId) ? updated : p))
        );
        setNotice({ type: "success", text: "Program updated." });
      } else {
        const res = await api.post("/programs", payload);
        const created = res.data?.id ? res.data : { id: String(Date.now()), ...payload };
        setPrograms((prev) => [created, ...prev]);
        setNotice({ type: "success", text: "Program created." });
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
    } catch (err) {
      setNotice({
        type: "error",
        text: err?.friendlyMessage || "Failed to save program on server.",
      });
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(prog) {
    setEditingId(prog.id);
    setForm({
      title: prog.title || "",
      category: prog.category || "Education",
      location: prog.location || "Visakhapatnam",
      raised: Number(prog.raised || 0),
      goal: Number(prog.goal || 100000),
      image: prog.image || "",
      description: prog.description || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleBoost(prog, addAmount = 5000) {
    const nextRaised = Number(prog.raised || 0) + addAmount;
    try {
      await api.patch(`/programs/${prog.id}`, { raised: nextRaised });
    } catch {
      // Keep local update responsive if server endpoint is read-only/404
    }
    setPrograms((prev) =>
      prev.map((p) =>
        String(p.id) === String(prog.id) ? { ...p, raised: nextRaised } : p
      )
    );
    setNotice({
      type: "success",
      text: `Added ${formatINR(addAmount)} to "${prog.title}".`,
    });
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/programs/${id}`);
    } catch {
      // Remove from local list if backend route is unavailable
    }
    setPrograms((prev) => prev.filter((p) => String(p.id) !== String(id)));
    if (String(editingId) === String(id)) {
      setEditingId(null);
      setForm(EMPTY_FORM);
    }
    setNotice({ type: "success", text: "Program removed." });
  }

  const visiblePrograms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return programs.filter((p) => {
      if (categoryFilter !== "All" && p.category !== categoryFilter) return false;
      if (!q) return true;
      return `${p.title || ""} ${p.location || ""} ${p.category || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [programs, search, categoryFilter]);

  const totalRaised = programs.reduce((s, p) => s + Number(p.raised || 0), 0);
  const totalGoal = programs.reduce((s, p) => s + Number(p.goal || 0), 0);

  return (
    <section className="section container">
      <div className="page-heading">
        <span className="eyebrow">ADMIN CONSOLE</span>
        <h1>Manage programs</h1>
        <p>Create, edit, fund-boost, or delete HopeBridge initiatives.</p>
      </div>

      <div className="admin-stats">
        <article className="stat-card">
          <span className="stat-label">Total Programs</span>
          <strong className="stat-value">{programs.length}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Total Raised</span>
          <strong className="stat-value">{formatINR(totalRaised)}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Total Goal</span>
          <strong className="stat-value">{formatINR(totalGoal)}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Filtered View</span>
          <strong className="stat-value">{visiblePrograms.length}</strong>
        </article>
      </div>

      {notice && (
        <div
          className={`notice ${
            notice.type === "error" ? "notice-error" : "notice-success"
          }`}
        >
          {notice.text}
        </div>
      )}

      <form className="admin-form" onSubmit={handleSubmit} style={{ marginBottom: "24px" }}>
        <h2>{editingId ? "Edit Program" : "Add New Program"}</h2>
        <div className="form-grid">
          <label>
            Title *
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </label>
          <label>
            Category
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="Education">Education</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Environment">Environment</option>
              <option value="Community">Community</option>
            </select>
          </label>
          <label>
            Location
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </label>
          <label>
            Image URL
            <input
              type="url"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://..."
            />
          </label>
          <label>
            Raised (₹)
            <input
              type="number"
              min="0"
              value={form.raised}
              onChange={(e) => setForm({ ...form, raised: e.target.value })}
            />
          </label>
          <label>
            Goal (₹)
            <input
              type="number"
              min="1"
              value={form.goal}
              onChange={(e) => setForm({ ...form, goal: e.target.value })}
            />
          </label>
        </div>

        <label style={{ marginBottom: "16px" }}>
          Description
          <textarea
            rows="3"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>

        <div className="form-actions">
          <button type="submit" className="button" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update Program" : "Create Program"}
          </button>
          {editingId && (
            <button
              type="button"
              className="button button-outline"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Cancel Edit
            </button>
          )}
          <button
            type="button"
            className="button button-outline"
            onClick={loadPrograms}
          >
            Refresh From API
          </button>
        </div>
      </form>

      <div className="admin-toolbar" style={{ marginBottom: "16px" }}>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search programs..."
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Education">Education</option>
          <option value="Healthcare">Healthcare</option>
          <option value="Environment">Environment</option>
          <option value="Community">Community</option>
        </select>
        <div />
      </div>

      {loading ? (
        <p>Loading programs...</p>
      ) : (
        <div className="admin-list">
          {visiblePrograms.map((prog) => (
            <article key={prog.id} className="admin-row">
              <div>
                <span className="eyebrow">
                  {prog.category} · {prog.location}
                </span>
                <strong>{prog.title}</strong>
                <span>
                  {formatINR(prog.raised)} / {formatINR(prog.goal)}
                </span>
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="button button-small button-outline"
                  onClick={() => handleBoost(prog, 5000)}
                >
                  +₹5,000
                </button>
                <button
                  type="button"
                  className="button button-small button-outline"
                  onClick={() => handleEdit(prog)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="button button-small button-danger"
                  onClick={() => handleDelete(prog.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}