import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function HomePage() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  return (
    <div style={{ padding: '20px' }}>
      <header style={{ marginBottom: '20px' }}>
        <h1>Welcome</h1>
        <nav>
          {user ? (
            <>
              <span>Hello, {user.name}</span>
              <button onClick={handleLogout} style={{ marginLeft: '10px' }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/signin">Sign In</Link>
              <span> | </span>
              <Link to="/signup">Sign Up</Link>
            </>
          )}
        </nav>
      </header>

      <main>
        {user ? (
          <div>
            <p>Email: {user.email}</p>
            <p>User ID: {user.id}</p>
          </div>
        ) : (
          <p>Please sign in or create an account</p>
        )}
      </main>
    </div>
  );
}
