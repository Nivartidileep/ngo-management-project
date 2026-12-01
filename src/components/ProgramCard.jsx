import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { addSavedProgram, removeSavedProgram } from "../features/savedProgramsSlice.js";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1000&q=80";

export default function ProgramCard({ program }) {
  const dispatch = useDispatch();
  const [imgSrc, setImgSrc] = useState(program.image || FALLBACK_IMAGE);
  const [copied, setCopied] = useState(false);

  const saved = useSelector((state) =>
    state.savedPrograms.some((item) => String(item.id) === String(program.id))
  );

  const raised = Number(program.raised || 0);
  const goal = Math.max(1, Number(program.goal || 1));
  const percent = Math.min(100, Math.round((raised / goal) * 100));
  const isFunded = raised >= goal;

  function handleToggleSave() {
    if (saved) {
      dispatch(removeSavedProgram(program.id));
    } else {
      dispatch(addSavedProgram(program));
    }
  }

  async function handleShare() {
    const shareUrl = `${window.location.origin}/programs/${program.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard permissions are blocked
      window.prompt("Copy program link:", shareUrl);
    }
  }

  return (
    <article className="program-card">
      <div className="program-card-media">
        <img
          src={imgSrc}
          alt={program.title || "NGO Program"}
          loading="lazy"
          onError={() => {
            if (imgSrc !== FALLBACK_IMAGE) setImgSrc(FALLBACK_IMAGE);
          }}
        />
        <span className={`status-pill ${isFunded ? "is-funded" : ""}`}>
          {isFunded ? "✓ Goal Reached" : program.urgency || "Active"}
        </span>
      </div>

      <div className="program-card-body">
        <div className="program-card-top">
          <span className="eyebrow">
            {program.category || "Community"} · {program.location || "India"}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={handleShare}
            aria-label={`Share ${program.title}`}
            title="Copy link"
          >
            {copied ? "Copied!" : "Share"}
          </button>
        </div>

        <h3>{program.title}</h3>
        <p className="program-card-desc">{program.description}</p>

        <div
          className="progress-track"
          role="progressbar"
          aria-label={`Funding progress for ${program.title}`}
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${percent}%` }} />
        </div>

        <div className="progress-label">
          <span>
            <strong>₹{raised.toLocaleString("en-IN")}</strong> of ₹
            {goal.toLocaleString("en-IN")}
          </span>
          <span>{percent}%</span>
        </div>

        <div className="program-card-actions">
          <Link
            to={`/donations?programId=${program.id}`}
            state={{ program }}
            className="button button-small"
          >
            {isFunded ? "Support More" : "Donate Now"}
          </Link>

          <button
            type="button"
            className={`button button-small ${saved ? "button-outline" : "button-ghost"}`}
            aria-pressed={saved}
            onClick={handleToggleSave}
          >
            {saved ? "♥ Saved" : "♡ Save"}
          </button>
        </div>
      </div>
    </article>
  );
}