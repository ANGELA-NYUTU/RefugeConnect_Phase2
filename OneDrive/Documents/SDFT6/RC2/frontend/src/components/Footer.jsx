function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <span className="brand-mark" aria-hidden="true">◆</span> RefugeConnect
          <p>Connecting applicants and service centers, every step of the way.</p>
        </div>
        <div className="footer-links">
          <a href="/faq">FAQ</a>
          <a href="/location">Find an Office</a>
          <a href="/signup">Get Started</a>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} RefugeConnect. Built for Project 2.</div>
    </footer>
  );
}

export default Footer;
