import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiX, FiLogOut, FiUser, FiHome, FiList, FiPlusCircle } from 'react-icons/fi';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-brand">
          <span className="brand-icon">🏛️</span>
          <span>SmartComplaint</span>
        </Link>

        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
            <FiHome /> Home
          </Link>
          {user && (
            <>
              <Link to="/complaints" className={`nav-link ${isActive('/complaints') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                <FiList /> Complaints
              </Link>
              <Link to="/register" className={`nav-link ${isActive('/register') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                <FiPlusCircle /> New Complaint
              </Link>
            </>
          )}
        </div>

        <div className="nav-actions">
          {user ? (
            <div className="user-menu">
              <span className="user-info"><FiUser /> {user.name}</span>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                <FiLogOut /> Logout
              </button>
            </div>
          ) : (
            <div className="auth-btns">
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
            </div>
          )}
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>
    </nav>
  );
}