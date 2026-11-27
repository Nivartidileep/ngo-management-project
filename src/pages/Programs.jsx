import { useEffect, useState } from "react";
import api from "../services/api.js";
import ProgramCard from "../components/ProgramCard.jsx";

export default function Programs() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/programs")
      .then((response) => setPrograms(response.data))
      .catch(() => setError("Could not connect to the demo API. Start the backend with npm run server."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="section container">
      <div className="page-heading"><span className="eyebrow">OUR INITIATIVES</span><h1>Programs that create impact</h1><p>Discover a cause you care about and save it to follow your favourites.</p></div>
      {loading ? <p>Loading programs...</p> : error ? <div className="notice">{error}</div> : programs.length ? <div className="program-grid">{programs.map((program) => <ProgramCard key={program.id} program={program} />)}</div> : <p>No programs available yet.</p>}
    </section>
  );
}
