import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      await resetPassword(email);
      toast.success('Check your inbox for further instructions.');
    } catch (err) {
      toast.error('Failed to reset password. Ensure this email is registered.');
    }
    setLoading(false);
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass-card" style={{ maxWidth: '400px', width: '100%' }}>
        <h2 style={{ textAlign: 'center', color: 'var(--color-leaf-dark)', marginBottom: '1.5rem' }}>Password Reset</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" required className="form-input" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <button disabled={loading} className="btn-primary" type="submit" style={{ width: '100%', marginBottom: '1rem' }}>Reset Password</button>
        </form>
        
        <div style={{ textAlign: 'center', fontSize: '0.9rem' }}>
          <Link to="/login" style={{ color: 'var(--color-leaf-green)', textDecoration: 'none' }}>Back to Login</Link>
        </div>
      </div>
    </div>
  );
}
