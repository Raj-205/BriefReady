export default function Home() {
  return (
    <main className="home">
      
      <h1>Know what is agreed before you start building</h1>
      <p className="home-lead">
        Paste any messy client email or WhatsApp message. BriefReady separates
        confirmed requirements from vague phrasing and missing blockers—with
        exact text citations.
      </p>
      <p className="sample">
        “I need a <mark className="Confirmed">website for my bakery</mark> with a{' '}
        <mark className="Confirmed">menu page</mark>. Make it{' '}
        <mark className="Unclear">modern</mark>, and launch{' '}
        <mark className="Unclear">quickly</mark>.”
      </p>
      <div className="home-legend">
        <span>
          <span className="status-pill Confirmed">Confirmed</span> Quoted in brief
        </span>
        <span>
          <span className="status-pill Unclear">Unclear</span> Needs follow-up date/spec
        </span>
        <span>
          <span className="status-pill Missing">Missing</span> Marked To be confirmed
        </span>
      </div>
      <a className="button primary" href="#/analyzer">
        Open Analyzer →
      </a>
    </main>
  );
}
