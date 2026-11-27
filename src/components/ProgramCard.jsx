import { useDispatch, useSelector } from "react-redux";
import { addSavedProgram, removeSavedProgram } from "../features/savedProgramsSlice.js";

export default function ProgramCard({ program }) {
  const dispatch = useDispatch();
  const saved = useSelector((state) =>
    state.savedPrograms.some((item) => String(item.id) === String(program.id))
  );
  const percent = Math.min(100, Math.round((Number(program.raised || 0) / Math.max(1, Number(program.goal || 1))) * 100));

  return (
    <article className="program-card">
      <img src={program.image || "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1000&q=80"} alt="" />
      <div className="program-card-body">
        <div className="eyebrow">{program.category || "Community"} · {program.location || "India"}</div>
        <h3>{program.title}</h3>
        <p>{program.description}</p>
        <div className="progress-track"><span style={{ width: `${percent}%` }} /></div>
        <div className="progress-label"><span>₹{Number(program.raised || 0).toLocaleString("en-IN")} raised</span><span>{percent}%</span></div>
        <button
          className={`button ${saved ? "button-outline" : ""} button-full`}
          onClick={() => dispatch(saved ? removeSavedProgram(program.id) : addSavedProgram(program))}
        >
          {saved ? "Remove from saved" : "♡ Save program"}
        </button>
      </div>
    </article>
  );
}
