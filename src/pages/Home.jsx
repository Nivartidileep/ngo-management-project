import { Link } from "react-router-dom";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-content">
          <span className="eyebrow hero-eyebrow">TOGETHER, WE CAN MAKE A DIFFERENCE</span>
          <h1>Building a better tomorrow, <em>one life at a time.</em></h1>
          <p>We bring people together to support education, improve community health and protect the environment.</p>
          <div className="hero-actions">
            <Link className="button" to="/programs">Explore programs</Link>
            <Link className="button button-light" to="/donations">Make a donation</Link>
          </div>
          <div className="hero-note"><strong>Every act of kindness counts.</strong><span>Be part of a community that cares.</span></div>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading">
          <div><span className="eyebrow">WHAT WE DO</span><h2>Creating change that matters</h2></div>
          <Link className="text-link" to="/programs">View all programs →</Link>
        </div>
        <div className="feature-grid">
          <article className="feature-card"><span>01</span><h3>Education</h3><p>Helping children access learning opportunities and the tools to build their future.</p></article>
          <article className="feature-card"><span>02</span><h3>Healthcare</h3><p>Supporting healthier communities through awareness, outreach and care.</p></article>
          <article className="feature-card"><span>03</span><h3>Environment</h3><p>Encouraging sustainable habits and greener neighbourhoods.</p></article>
        </div>
      </section>
      <section className="impact-band"><div className="container impact-grid"><div><strong>3</strong><span>Active programs</span></div><div><strong>100%</strong><span>Community focused</span></div><div><strong>1</strong><span>Shared mission</span></div></div></section>
    </>
  );
}
