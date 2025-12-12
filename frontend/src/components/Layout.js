import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

const Layout = ({ children }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-brand">
          <h2>Sistem Održavanja</h2>
        </div>
        <div className="navbar-menu">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
            Dashboard
          </Link>
          {isAdmin && (
            <>
              <div className="nav-divider"></div>
              <Link to="/companies" className={`nav-link ${isActive('/companies') ? 'active' : ''}`}>
                Kompanije
              </Link>
              <Link to="/repairs" className={`nav-link ${isActive('/repairs') ? 'active' : ''}`}>
                Popravke
              </Link>
              <Link to="/phone-calls" className={`nav-link ${isActive('/phone-calls') ? 'active' : ''}`}>
                Pozivi
              </Link>
              <div className="nav-divider"></div>
              <Link to="/calendar" className={`nav-link ${isActive('/calendar') ? 'active' : ''}`}>
                Kalendar
              </Link>
              <Link to="/statistics" className={`nav-link ${isActive('/statistics') ? 'active' : ''}`}>
                Statistika
              </Link>
            </>
          )}
          {user?.role === 'user' && (
            <>
              <div className="nav-divider"></div>
              <Link to="/repairs" className={`nav-link ${isActive('/repairs') ? 'active' : ''}`}>
                Moje Popravke
              </Link>
              <Link to="/calendar" className={`nav-link ${isActive('/calendar') ? 'active' : ''}`}>
                Kalendar
              </Link>
            </>
          )}
        </div>
        <div className="navbar-user">
          <span>{user?.name}</span>
          <button onClick={handleLogout} className="logout-btn">Odjavi se</button>
        </div>
      </nav>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;

