import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import api from "../services/api.js";
import { toggleSavedProgram } from "../features/savedProgramsSlice.js";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=80";

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

export default function ProgramDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const savedPrograms = useSelector((state) =>
    Array.isArray(state.savedPrograms) ? state.savedPrograms : []
  );

  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const loadProgram = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/programs/${id}`);
      if (res.data && typeof res.data === "object") {
        setProgram(res.data);
        return;
      }
      throw new Error("Program not found.");
    } catch {
      try {
        const listRes = await api.get("/programs");
        const list = Array.isArray(listRes.data) ? listRes.data : [];
        const matched = list.find((item) => String(item.id) === String(id));
        if (matched) {
          setProgram(matched);
          return;
        }
        setError("This program could not be found.");
      } catch (fallbackErr) {
        setError(
          fallbackErr?.friendlyMessage ||
            "Unable to load program details from the server."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProgram();
  }, [loadProgram]);

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const isSaved = program
    ? savedPrograms.some((item) => String(item.id) === String(program.id))
    : false;

  if (loading) {
    return (
      <section className="section container">
        <p>Loading program details...</p>
      </section>
    );
  }

  if (error || !program) {
    return (
      <section className="section container">
        <div className="notice notice-error" role="alert">
          {error || "Program not found."}
        </div>
        <div className="form-actions">
          <Link to="/programs" className="button">
            Back to Programs
          </Link>
          <button
            type="button"
            className="button button-outline"
            onClick={loadProgram}
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  const raised = Number(program.raised || 0);
  const goal = Math.max(1, Number(program.goal || 1));
  const remaining = Math.max(0, goal - raised);
  const pct = Math.min(100, Math.round((raised / goal) * 100));

  return (
    <section className="section container">
      <div style={{ marginBottom: "18px" }}>
        <Link to="/programs" className="button button-small button-outline">
          ← All Programs
        </Link>
      </div>

      <div className="admin-form" style={{ padding: "0", overflow: "hidden" }}>
        <img
          src={program.image || FALLBACK_IMAGE}
          alt={program.title}
          style={{
            width: "100%",
            maxHeight: "360px",
            objectFit: "cover",
          }}
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMAGE) {
              e.currentTarget.src = FALLBACK_IMAGE;
            }
          }}
        />

        <div style={{ padding: "28px" }}>
          <span className="eyebrow">
            {program.category || "Community"} · {program.location || "India"}
          </span>
          <h1
            style={{
              fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
              marginTop: "6px",
              marginBottom: "12px",
            }}
          >
            {program.title}
          </h1>
          <p
            style={{
              color: "var(--muted)",
              fontSize: "1rem",
              maxWidth: "760px",
              marginBottom: "24px",
            }}
          >
            {program.description}
          </p>

          {/* Funding Summary */}
          <div
            style={{
              background: "var(--surface-subtle)",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              padding: "18px",
              marginBottom: "24px",
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                gap: "8px",
                marginBottom: "10px",
              }}
            >
              <div>
                <strong>{formatINR(raised)}</strong> raised of{" "}
                <strong>{formatINR(goal)}</strong> goal
              </div>
              <div>
                <strong>{pct}%</strong> funded ·{" "}
                <span>{formatINR(remaining)} remaining</span>
              </div>
            </div>

            <div
              style={{
                height: "10px",
                borderRadius: "999px",
                background: "#ffffff",
                overflow: "hidden",
                border: "1px solid var(--border)",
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

          <div className="form-actions">
            <Link
              to={`/donations?programId=${program.id}`}
              className="button"
            >
              Donate to This Program
            </Link>
            <button
              type="button"
              className="button button-outline"
              onClick={() => dispatch(toggleSavedProgram(program))}
            >
              {isSaved ? "Saved in Shortlist ✓" : "Save Program"}
            </button>
            <button
              type="button"
              className="button button-outline"
              onClick={handleShare}
            >
              {copied ? "Link Copied ✓" : "Share Link"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
