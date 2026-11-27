import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { clearSavedPrograms, removeSavedProgram } from "../features/savedProgramsSlice.js";

export default function SavedPrograms() {
  const programs = useSelector((state) => state.savedPrograms);
  const dispatch = useDispatch();

  return (
    <section className="section container">
      <div className="page-heading"><span className="eyebrow">YOUR SHORTLIST</span><h1>Saved programs</h1><p>Your favourite causes are collected here.</p></div>
      {!programs.length ? (
        <div className="empty-state"><div className="empty-icon">♡</div><h2>No saved programs yet</h2><p>Explore our programs and save the causes you care about.</p><Link className="button" to="/programs">Explore programs</Link></div>
      ) : (
        <>
          <div className="saved-toolbar"><span>{programs.length} saved {programs.length === 1 ? "program" : "programs"}</span><button className="button button-outline button-small" onClick={() => dispatch(clearSavedPrograms())}>Clear all</button></div>
          <div className="saved-list">{programs.map((program) => <article className="saved-item" key={program.id}><div><span className="eyebrow">{program.category}</span><h3>{program.title}</h3><p>{program.description}</p></div><button className="button button-outline button-small" onClick={() => dispatch(removeSavedProgram(program.id))}>Remove</button></article>)}</div>
        </>
      )}
    </section>
  );
}
