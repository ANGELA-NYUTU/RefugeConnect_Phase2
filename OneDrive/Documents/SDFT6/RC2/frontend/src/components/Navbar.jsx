import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { isAuthenticated, isStaff, user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
        <span className="brand-mark" aria-hidden="true">◆</span>
        RefugeConnect
      </Link>

      <button className="nav-toggle" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle navigation">
        ☰
      </button>

      <div className={`nav-links ${menuOpen ? "open" : ""}`}>
        <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
        <Link to="/location" onClick={() => setMenuOpen(false)}>Location</Link>
        <Link to="/faq" onClick={() => setMenuOpen(false)}>FAQ</Link>

        {isAuthenticated && !isStaff && (
          <Link to="/dashboard" onClick={() => setMenuOpen(false)}>My Applications</Link>
        )}
        {isAuthenticated && isStaff && (
          <Link to="/admin" onClick={() => setMenuOpen(false)}>Service Center</Link>
        )}

        {isAuthenticated ? (
          <div className="nav-user">
            <span className="nav-username">Hi, {user?.full_name?.split(" ")[0]}</span>
            <button className="btn btn-outline btn-sm" onClick={handleLogout}>Log Out</button>
          </div>
        ) : (
          <div className="nav-user">
            <Link to="/login" className="btn btn-outline btn-sm" onClick={() => setMenuOpen(false)}>Log In</Link>
            <Link to="/signup" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
