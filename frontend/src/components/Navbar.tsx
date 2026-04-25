import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    navigate('/');
  };

  const getInitials = (name: string) =>
    name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="url(#grad)" strokeWidth="2">
            <defs>
              <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#a78bfa" />
              </linearGradient>
            </defs>
            <path d="M12 14l9-5-9-5-9 5 9 5z" />
            <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            <path d="M12 14l9-5-9-5-9 5 9 5z" opacity="0.3" />
            <path d="M20 7v5" />
          </svg>
          LearnHub
        </Link>

        <div className="navbar-links">
          <Link
            to="/courses"
            className={`navbar-link ${location.pathname === '/courses' ? 'active' : ''}`}
          >
            Courses
          </Link>

          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link
                  to="/admin"
                  className={`navbar-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}
                >
                  Admin
                </Link>
              )}
              <Link
                to="/dashboard"
                className={`navbar-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
              >
                Dashboard
              </Link>
            </>
          ) : null}
        </div>

        <div className="navbar-user">
          {isAuthenticated ? (
            <div style={{ position: 'relative' }}>
              <div
                className="navbar-avatar"
                onClick={() => setShowDropdown(!showDropdown)}
                title={user?.name}
              >
                {user ? getInitials(user.name) : '?'}
              </div>

              {showDropdown && (
                <div className="navbar-dropdown">
                  <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border-color)' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                      {user?.name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {user?.email}
                    </div>
                    <span className="badge badge-primary" style={{ marginTop: '4px' }}>
                      {user?.role}
                    </span>
                  </div>
                  <Link
                    to="/profile"
                    className="navbar-dropdown-item"
                    onClick={() => setShowDropdown(false)}
                  >
                    👤 Profile
                  </Link>
                  <Link
                    to="/dashboard"
                    className="navbar-dropdown-item"
                    onClick={() => setShowDropdown(false)}
                  >
                    📊 Dashboard
                  </Link>
                  <div className="navbar-dropdown-divider" />
                  <button className="navbar-dropdown-item" onClick={handleLogout}>
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
