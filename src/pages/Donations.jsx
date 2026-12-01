import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api.js";

const PRESET_AMOUNTS = [500, 1000, 2500, 5000];

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

export default function Donations() {
  const [searchParams] = useSearchParams();
  const initialProgramId = searchParams.get("programId") || "";

  const [programs, setPrograms] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState(1000);
  const [programId, setProgramId] = useState(initialProgramId);
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (initialProgramId) {
      setProgramId(initialProgramId);
    }
  }, [initialProgramId]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [progRes, donRes] = await Promise.allSettled([
        api.get("/programs"),
        api.get("/donations"),
      ]);

      if (progRes.status === "fulfilled" && Array.isArray(progRes.value.data)) {
        setPrograms(progRes.value.data);
      }
      if (donRes.status === "fulfilled" && Array.isArray(donRes.value.data)) {
        setDonations(donRes.value.data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedProgram = useMemo(
    () => programs.find((p) => String(p.id) === String(programId)) || null,
    [programs, programId]
  );

  const totalDonated = useMemo(
    () => donations.reduce((sum, d) => sum + Number(d.amount || 0), 0),
    [donations]
  );

  async function handleDonate(e) {
    e.preventDefault();
    setFeedback(null);

    const numericAmount = Number(amount);
    if (!name.trim() || !email.trim()) {
      setFeedback({
        type: "error",
        text: "Please enter your name and email address.",
      });
      return;
    }
    if (Number.isNaN(numericAmount) || numericAmount < 1) {
      setFeedback({
        type: "error",
        text: "Donation amount must be at least ₹1.",
      });
      return;
    }

    setSubmitting(true);
    const payload = {
      name: name.trim(),
      email: email.trim(),
      amount: numericAmount,
      message: message.trim(),
      programId: programId || null,
      programTitle: selectedProgram?.title || "General Fund",
      date: new Date().toISOString(),
    };

    try {
      const res = await api.post("/donations", payload);
      const created =
        res.data && typeof res.data === "object"
          ? res.data
          : { id: Date.now(), ...payload };

      setDonations((prev) => [created, ...prev]);

      if (selectedProgram) {
        const nextRaised = Number(selectedProgram.raised || 0) + numericAmount;
        try {
          await api.patch(`/programs/${selectedProgram.id}`, {
            raised: nextRaised,
          });
          setPrograms((prev) =>
            prev.map((item) =>
              String(item.id) === String(selectedProgram.id)
                ? { ...item, raised: nextRaised }
                : item
            )
          );
        } catch {
          // Donation itself succeeded; ignore if program patch is restricted
        }
      }

      setFeedback({
        type: "success",
        text: `Thank you, ${payload.name}! Your contribution of ${formatINR(
          numericAmount
        )} has been recorded.`,
      });
      setName("");
      setEmail("");
      setAmount(1000);
      setMessage("");
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err?.friendlyMessage ||
          "Could not submit your donation. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section container">
      <div className="page-heading">
        <span className="eyebrow">SUPPORT A CAUSE</span>
        <h1>Make a donation</h1>
        <p>
          Direct your contribution toward a specific community program or the
          general HopeBridge fund.
        </p>
      </div>

      <div className="admin-stats" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
        <article className="stat-card">
          <span className="stat-label">Recorded Donations</span>
          <strong className="stat-value">{donations.length}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Total Contributed</span>
          <strong className="stat-value">{formatINR(totalDonated)}</strong>
        </article>
      </div>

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

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "24px",
          alignItems: "start",
        }}
      >
        {/* Donation Form */}
        <form className="admin-form donation-form" onSubmit={handleDonate}>
          <h2>Contribution details</h2>

          <div style={{ marginBottom: "14px" }}>
            <span
              style={{
                display: "block",
                fontSize: "0.85rem",
                fontWeight: 600,
                marginBottom: "8px",
              }}
            >
              Quick amounts
            </span>
            <div className="form-actions">
              {PRESET_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`button button-small ${
                    Number(amount) === preset ? "" : "button-outline"
                  }`}
                  onClick={() => setAmount(preset)}
                >
                  {formatINR(preset)}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "14px" }}
          >
            <label>
              Your name *
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dileep Kumar"
                required
              />
            </label>

            <label>
              Email address *
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>

            <label>
              Amount (₹) *
              <input
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </label>

            <label>
              Target program (optional)
              <select
                value={programId}
                onChange={(e) => setProgramId(e.target.value)}
              >
                <option value="">General HopeBridge Fund</option>
                {programs.map((prog) => (
                  <option key={prog.id} value={prog.id}>
                    {prog.title} ({prog.location || "India"})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Note or dedication (optional)
              <textarea
                rows="3"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Leave a word of encouragement..."
              />
            </label>
          </div>

          <div className="form-actions" style={{ marginTop: "18px" }}>
            <button type="submit" className="button" disabled={submitting}>
              {submitting
                ? "Processing..."
                : `Donate ${formatINR(amount)}`}
            </button>
          </div>
        </form>

        {/* Recent Donations Feed */}
        <div className="admin-form">
          <h2>Recent contributions</h2>
          {loading ? (
            <p>Loading donations...</p>
          ) : donations.length > 0 ? (
            <div className="admin-list">
              {[...donations].reverse().slice(0, 8).map((don) => (
                <div
                  key={don.id}
                  style={{
                    borderBottom: "1px solid var(--border)",
                    paddingBottom: "12px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "12px",
                  }}
                >
                  <div>
                    <strong>{don.name || "Supporter"}</strong>
                    <div style={{ fontSize: "0.84rem", color: "var(--muted)" }}>
                      {don.programTitle || "General Fund"}
                      {don.date
                        ? ` · ${new Date(don.date).toLocaleDateString("en-IN")}`
                        : ""}
                    </div>
                    {don.message && (
                      <p
                        style={{
                          margin: "4px 0 0",
                          fontSize: "0.86rem",
                          color: "var(--text)",
                        }}
                      >
                        “{don.message}”
                      </p>
                    )}
                  </div>
                  <strong style={{ color: "var(--primary)", whiteSpace: "nowrap" }}>
                    {formatINR(don.amount)}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "var(--muted)" }}>
              No donations recorded yet. Be the first to contribute.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}