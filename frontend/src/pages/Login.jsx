import React, { useState } from 'react';
import apiClient from '../api/client';

export default function Login({ setSession, onNavigate }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const response = await apiClient.post('/auth/login', { username, password });
      
      localStorage.setItem('authToken', response.data.token);
      localStorage.setItem('username', response.data.username);
      localStorage.setItem('userRole', response.data.role);
      
      setSession(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid username or password.');
    }
  };

  return (
    <div style={{ backgroundColor: '#7a7a7a', minHeight: '100vh', fontFamily: 'sans-serif', paddingTop: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '60px' }}>
        <div style={{ backgroundColor: '#b5b5b5', padding: '40px', borderRadius: '4px', width: '450px', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}>
          <h1 style={{ textAlign: 'center', margin: '0 0 30px 0', fontSize: '32px', color: '#333' }}>Login</h1>
          
          {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
          
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Username:</label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Password:</label>
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
            </div>

            <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <input type="checkbox" id="showPass" checked={showPassword} onChange={() => setShowPassword(!showPassword)} />
              <label htmlFor="showPass">Show Password</label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
              <button type="submit" style={{ backgroundColor: '#198754', color: '#fff', border: 'none', padding: '12px 30px', borderRadius: '4px', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                ↪ Login
              </button>
            </div>
          </form>

          <div style={{ textAlign: 'center', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ color: '#007bff', textDecoration: 'none', cursor: 'pointer' }}>Forgot Password?</span>
            <span onClick={() => onNavigate('register')} style={{ color: '#007bff', textDecoration: 'none', cursor: 'pointer' }}>Don't Have an Account?</span>
            <span style={{ color: '#007bff', textDecoration: 'none', cursor: 'pointer' }}>Login as Librarian</span>
          </div>
        </div>
      </div>
    </div>
  );
}