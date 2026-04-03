import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      await signup(email, password, name);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (err) {
      toast.error('Failed to create an account. ' + err.message);
    }
    setLoading(false);
  }

  async function handleGoogleLogin() {
    try {
      setLoading(true);
      await loginWithGoogle();
      toast.success('Signed in with Google!');
      navigate('/');
    } catch (err) {
      toast.error('Google Sign-In failed.');
    }
    setLoading(false);
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass-card" style={{ maxWidth: '400px', width: '100%' }}>
        <h2 style={{ textAlign: 'center', color: 'var(--color-leaf-dark)', marginBottom: '1.5rem' }}>Create Account</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" required className="form-input" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" required className="form-input" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" required className="form-input" value={password} onChange={e => setPassword(e.target.value)} minLength="6" />
          </div>
          <button disabled={loading} className="btn-primary" type="submit" style={{ width: '100%' }}>Sign Up</button>
        </form>
        
        <div style={{ textAlign: 'center', margin: '1rem 0' }}>
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-main)' }}>or</p>
        </div>

        <button disabled={loading} onClick={handleGoogleLogin} className="btn-secondary" style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', background: '#fff' }}>
           <svg width="20" height="20" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 7.368l-1.637.155-4.839-4.838.272-1.745A11.967 11.967 0 0 1 24 12a12.001 12.001 0 0 1 8.083 3.125L36.315 10.9A19.932 19.932 0 0 0 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20c11.045 0 20-8.955 20-20 0-1.336-.134-2.646-.389-3.917z"/><path fill="#FF3D00" d="m6.306 14.691 6.571 4.819A11.96 11.96 0 0 1 24 12c3.059 0 5.843 1.154 8.083 3.125l4.232-4.225A19.932 19.932 0 0 0 24 4c-7.906 0-14.743 4.582-17.694 10.691z"/><path fill="#4CAF50" d="M24 44c5.074 0 9.704-1.896 13.216-5.029L32.378 34.13A11.996 11.996 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.22 39.387 16.036 44 24 44z"/><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a11.972 11.972 0 0 1-2.925 5.101L37.216 38.97C41.442 35.034 44 29.805 44 24c0-1.336-.134-2.646-.389-3.917z"/></svg>
           <span style={{ fontWeight: 600, color: '#3c4043' }}>{loading ? 'Authenticating...' : 'Sign up with Google'}</span>
        </button>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--color-leaf-green)', fontWeight: 'bold', textDecoration: 'none' }}>Log In</Link>
        </div>
      </div>
    </div>
  );
}
