import { useState, useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom'; // Brought the router wrapper back
import { getCurrentSession } from './auth/cognito';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import apiClient from './api/client';
import './App.css';

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState('login'); 

  // Registration Form States
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  useEffect(() => {
    getCurrentSession()
      .then(sess => {
        setSession(sess);
        setLoading(false);
      })
      .catch(() => {
        setSession(null);
        setLoading(false);
      });
  }, []);

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    try {
      setRegError('');
      setRegSuccess('');
      
      await apiClient.post('/auth/register', { 
        username: regUsername, 
        password: regPassword,
        role: 'STUDENT'
      });
      
      setRegSuccess('Registration successful! Redirecting to login...');
      setRegUsername('');
      setRegPassword('');
      
      setTimeout(() => {
        setCurrentView('login');
        setRegSuccess('');
      }, 2000);
      
    } catch (err) {
      setRegError(err.response?.data?.message || 'Registration failed. Try a different username.');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <Router>
      <div className="App">
        {/* 1. If logged in, show Dashboard */}
        {session && <Dashboard setSession={setSession} />}

        {/* 2. If logged out and viewing register */}
        {!session && currentView === 'register' && (
          <div style={{ backgroundColor: '#7a7a7a', minHeight: '100vh', fontFamily: 'sans-serif', paddingTop: '40px' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '60px' }}>
              <div style={{ backgroundColor: '#b5b5b5', padding: '40px', borderRadius: '4px', width: '450px', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}>
                <h1 style={{ textAlign: 'center', margin: '0 0 30px 0', fontSize: '32px', color: '#333' }}>Register</h1>
                <p style={{ textAlign: 'center', color: '#555' }}>Create your new student account here.</p>
                
                {regError && <p style={{ color: 'red', textAlign: 'center' }}>{regError}</p>}
                {regSuccess && <p style={{ color: 'green', textAlign: 'center', fontWeight: 'bold' }}>{regSuccess}</p>}
                
                <form onSubmit={handleRegisterSubmit}>
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Username:</label>
                    <input type="text" value={regUsername} onChange={(e) => setRegUsername(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                  </div>
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Password:</label>
                    <input type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
                    <button type="submit" style={{ backgroundColor: '#198754', color: '#fff', border: 'none', padding: '12px 30px', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }}>
                      Sign Up
                    </button>
                  </div>
                </form>

                <div style={{ textAlign: 'center', fontSize: '14px' }}>
                  <span onClick={() => { setCurrentView('login'); setRegError(''); }} style={{ color: '#007bff', textDecoration: 'none', cursor: 'pointer' }}>
                    Already have an account? Login
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. If logged out and viewing login */}
        {!session && currentView === 'login' && (
          <Login setSession={setSession} onNavigate={setCurrentView} />
        )}
      </div>
    </Router>
  );
}

export default App;