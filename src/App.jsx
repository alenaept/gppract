import React, { useState, useEffect } from 'react';
import './App.css';

import LoginPage from './components/LoginPage';
import OrgPage from './components/OrgPage';
import Dashboard from './components/Dashboard';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState('dashboard');

  useEffect(() => {
    const savedToken = localStorage.getItem('auth_token');
    const savedUser = localStorage.getItem('auth_user');
    if (savedToken) {
      setToken(savedToken);
      if (savedUser) setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('auth_token', newToken);
    localStorage.setItem('auth_user', JSON.stringify(userData));
    setActivePage('dashboard');
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await fetch('https://pm9.web.edu/api/v1/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
          },
        });
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setIsAuthenticated(false);
    setToken(null);
    setUser(null);
  };

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const getAvailablePages = () => {
    const pages = [
      { id: 'dashboard', name: 'Дашборд' }
    ];
    

    if (user?.role === 'admin' || user?.role === 'org') {
      pages.push({ id: 'org', name: 'Организация' });
    }
    
    return pages;
  };

  const availablePages = getAvailablePages();

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-brand">
            <span className="brand-text">IT Company Portal</span>
          </div>
          <div className="nav-links">
            {availablePages.map(page => (
              <button
                key={page.id}
                className={`nav-link ${activePage === page.id ? 'active' : ''}`}
                onClick={() => setActivePage(page.id)}
              >
                {page.name}
              </button>
            ))}
            <button className="nav-link logout-btn" onClick={handleLogout}>
              Выйти
            </button>
          </div>
          <div className="user-info">
            <span className="user-email">{user?.email}</span>
            <span className="user-role">{user?.role}</span>
          </div>
        </div>
      </nav>
      <main className="main-content">
        {activePage === 'dashboard' && <Dashboard token={token} user={user} />}
        {activePage === 'org' && <OrgPage token={token} />}
      </main>
    </div>
  );
}

export default App;