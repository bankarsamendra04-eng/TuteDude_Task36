import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useLogout } from "../hooks/useLogout";
import ConfirmDialog from "./ConfirmDialog";

const Navbar = () => {
  const { isAuthenticated, user } = useAuth();
  const { logout } = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  const handleConfirmLogout = () => {
    setConfirmOpen(false);
    logout();
  };

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="navbar-brand">
            <span className="brand-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="3" y="11" width="18" height="10" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <span>Keystone</span>
          </Link>

          {isAuthenticated && (
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="primary-navigation"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {menuOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          )}

          <nav
            id="primary-navigation"
            className={`navbar-links ${isAuthenticated ? "navbar-links-auth" : "navbar-links-public"} ${menuOpen ? "is-open" : ""}`}
            aria-label="Primary navigation"
          >
            {isAuthenticated ? (
              <>
                <span className="navbar-user" title="Signed in user">
                  <span className="status-dot" aria-hidden="true" />
                  {user?.username}
                </span>
                <NavLink
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => `nav-link ${isActive ? "is-active" : ""}`}
                >
                  Dashboard
                </NavLink>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setConfirmOpen(true);
                  }}
                  className="btn btn-secondary btn-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => `nav-link ${isActive ? "is-active" : ""}`}
                >
                  Login
                </NavLink>
                <NavLink
                  to="/signup"
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `nav-link nav-link-cta ${isActive ? "is-active" : ""}`
                  }
                >
                  Create Account
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Sign out?"
        message="You will need to sign in again to access your account dashboard."
        confirmLabel="Logout"
        onConfirm={handleConfirmLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
};

export default Navbar;
