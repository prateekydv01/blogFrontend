import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef();

  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); setMenuOpen(false); };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">Ink<span>Flow</span></Link>
      <div className="navbar-links">
        <Link to="/" className="nav-link">Explore</Link>
        {user ? (
          <>
            <Link to="/create" className="nav-btn">✍️ Write</Link>
            <div className="user-menu" ref={menuRef}>
              {user.avatar
                ? <img src={user.avatar} alt={user.name} className="user-avatar" onClick={() => setMenuOpen(o => !o)} />
                : <div className="author-avatar-placeholder user-avatar" onClick={() => setMenuOpen(o => !o)} style={{ width: 36, height: 36, fontSize: '0.85rem' }}>{initials}</div>
              }
              {menuOpen && (
                <div className="user-dropdown">
                  <div style={{ padding: '0.5rem 0.8rem 0.3rem', fontSize: '0.8rem', color: 'var(--muted)' }}>
                    <strong style={{ color: 'var(--ink)', display: 'block' }}>{user.name}</strong>
                    {user.email}
                  </div>
                  <div className="dropdown-divider" />
                  <Link to="/dashboard" className="dropdown-item" onClick={() => setMenuOpen(false)}>📊 Dashboard</Link>
                  <Link to="/create" className="dropdown-item" onClick={() => setMenuOpen(false)}>✍️ New Post</Link>
                  <div className="dropdown-divider" />
                  <button className="dropdown-item danger" onClick={handleLogout}>🚪 Sign Out</button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-btn secondary">Sign In</Link>
            <Link to="/register" className="nav-btn">Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}
