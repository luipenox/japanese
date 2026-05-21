import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import Login from './Login';
import Dictionary from './Dictionary';
import SearchWords from './SearchWords';
import Admin from './Admin';
import Hiragana from './Hiragana';
import Practice from './Practice';

function Header({ isAuthenticated, onLogout, user }: { isAuthenticated: boolean, onLogout: () => void, user: string | null }) {
  const isAdmin = user === 'admin' || user === 'luipenox@gmail.com';
  
  return (
    <header className="header">
      <div className="logo-container">
        <div style={{ background: 'var(--primary)', width: '32px', height: '32px', borderRadius: '8px' }}></div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontWeight: 800, fontSize: '1.2rem', lineHeight: 1 }}>日本語学園</span>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '1px' }}>NIHONGO LEARNER</span>
        </div>
      </div>

      {isAuthenticated && (
        <nav className="nav-pill">
          <Link to="/">Domů</Link>
          <Link to="/search">Knihovna</Link>
          <Link to="/practice">Cvičení</Link>
          <Link to="/hiragana">Hiragana</Link>
          {isAdmin && <Link to="/admin" style={{ color: 'var(--primary)' }}>Admin</Link>}
        </nav>
      )}

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <button className="btn-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        </button>
        {isAuthenticated && (
          <button 
            className="btn-icon" 
            onClick={onLogout}
            title="Odhlásit"
            style={{ borderColor: 'rgba(244, 63, 94, 0.2)', color: '#f43f5e' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          </button>
        )}
      </div>
    </header>
  );
}

function Main() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [username, setUsername] = useState(localStorage.getItem('username'));
  const navigate = useNavigate();

  const handleLogin = (token: string, user: string) => {
    localStorage.setItem('token', token);
    localStorage.setItem('username', user);
    setIsAuthenticated(true);
    setUsername(user);
    navigate('/');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setIsAuthenticated(false);
    setUsername(null);
    navigate('/login');
  };

  return (
    <>
      <Header isAuthenticated={isAuthenticated} onLogout={handleLogout} user={username} />
      <div className="container animate-fade-in">
        <Routes>
          <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} />
          <Route path="/" element={isAuthenticated ? <Dictionary /> : <Navigate to="/login" />} />
          <Route path="/search" element={isAuthenticated ? <SearchWords /> : <Navigate to="/login" />} />
          <Route path="/admin" element={isAuthenticated ? <Admin /> : <Navigate to="/login" />} />
          <Route path="/hiragana" element={isAuthenticated ? <Hiragana /> : <Navigate to="/login" />} />
          <Route path="/practice" element={isAuthenticated ? <Practice /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Main />
    </BrowserRouter>
  );
}
