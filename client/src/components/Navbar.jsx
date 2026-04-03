import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Sprout, Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error("Failed to log out");
    }
  }

  return (
    <header className="navbar-header">
      <div className="navbar-container">
        
        {/* Left Side: Logo & Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <NavLink to="/" className="navbar-logo">
            <img src="/logo.png" alt="Logo" style={{ width: '36px', height: '36px', objectFit: 'cover', borderRadius: '8px' }} className="logo-icon" />
            <span>CropSense AI</span>
          </NavLink>
          
          {currentUser && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderLeft: '2px solid rgba(92,182,70,0.3)', paddingLeft: '1.5rem', color: 'var(--color-text-main)', fontWeight: 'bold' }}>
              <span style={{ background: 'var(--color-leaf-green)', color: '#fff', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '0.9rem' }}>
                {currentUser.displayName ? currentUser.displayName.charAt(0).toUpperCase() : currentUser.email.charAt(0).toUpperCase()}
              </span>
              <span className="hide-on-mobile">{currentUser.displayName || currentUser.email}</span>
            </div>
          )}
        </div>

        <button className="mobile-menu-btn" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <nav className={`navbar-nav ${isOpen ? 'open' : ''}`}>
          {currentUser ? (
            <>
              <NavLink to="/" className="nav-item" onClick={() => setIsOpen(false)}>Dashboard</NavLink>
              <NavLink to="/predict" className="nav-item" onClick={() => setIsOpen(false)}>Predict</NavLink>
              <NavLink to="/compare" className="nav-item" onClick={() => setIsOpen(false)}>Compare</NavLink>
              <NavLink to="/history" className="nav-item" onClick={() => setIsOpen(false)}>History</NavLink>
              <NavLink to="/my-farm" className="nav-item" onClick={() => setIsOpen(false)}>My Farm</NavLink>
              <button onClick={handleLogout} className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                 <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn-primary" onClick={() => setIsOpen(false)}>Login</NavLink>
              <NavLink to="/signup" className="btn-secondary" onClick={() => setIsOpen(false)}>Sign Up</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
