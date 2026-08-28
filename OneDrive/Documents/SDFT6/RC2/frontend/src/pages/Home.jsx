import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Home() {
  const { isAuthenticated, isStaff } = useAuth();

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-eyebrow">Welcome to RefugeConnect Service Center</span>
          <h1>
            Submit, track, and manage <span className="accent">every application</span>.
          </h1>
          <p>
            RefugeConnect gives refugees, asylum seekers, and migrants a single place to submit and track applications for registration, RSD interviews, ID cards, and protection services.
          </p>
          <div className="hero-actions">
            {!isAuthenticated && (
              <>
                <Link to="/signup" className="btn btn-primary btn-lg">Get Started</Link>
                <Link to="/login" className="btn btn-outline-light btn-lg">Log In</Link>
              </>
            )}
            {isAuthenticated && !isStaff && (
              <Link to="/dashboard" className="btn btn-primary btn-lg">Go to My Applications</Link>
            )}
            {isAuthenticated && isStaff && (
              <Link to="/admin" className="btn btn-primary btn-lg">Open Service Center Dashboard</Link>
            )}
            <Link to="/faq" className="btn btn-outline-light btn-lg">Learn More</Link>
          </div>
        </div>
      </section>

      <section className="stats-strip">
        <div className="stat">
          <span className="stat-number">100%</span>
          <span className="stat-label">Persistent application history</span>
        </div>
        <div className="stat">
          <span className="stat-number">24/7</span>
          <span className="stat-label">Access to your account</span>
        </div>
        <div className="stat">
          <span className="stat-number">2</span>
          <span className="stat-label">Roles: Applicant &amp; Service Center</span>
        </div>
        <div className="stat">
          <span className="stat-number">0</span>
          <span className="stat-label">Duplicate or lost submissions</span>
        </div>
      </section>

      <section className="features page-container">
        <h2 className="section-title">Built for both sides of the process</h2>
        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">📝</div>
            <h3>Submit Applications</h3>
            <p>Applicants submit registration, RSD interview, ID, or protection service requests in minutes.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Track Status</h3>
            <p>Every application is tracked from pending to approved, rejected, or completed — with staff notes.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🗂️</div>
            <h3>Full History</h3>
            <p>Nothing is lost. Applicants can revisit every application they've ever submitted, anytime.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🔐</div>
            <h3>Secure by Design</h3>
            <p>Authenticated accounts and ownership checks make sure people only ever see their own records.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🏢</div>
            <h3>Staff Pipeline View</h3>
            <p>Service center staff get a searchable, filterable, paginated view of the entire caseload.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📍</div>
            <h3>Find an Office</h3>
            <p>Look up service center locations near you before you even create an account.</p>
          </div>
        </div>
      </section>

      <section className="cta-banner">
        <h2>Ready to get connected?</h2>
        <p>Create a free account and submit your first application today.</p>
        {!isAuthenticated && <Link to="/signup" className="btn btn-primary btn-lg">Create Your Account</Link>}
      </section>
    </div>
  );
}

export default Home;
