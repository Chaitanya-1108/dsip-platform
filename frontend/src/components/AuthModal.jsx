import React, { useState } from 'react';
import { X, Lock, Mail, User, ShieldCheck, Sparkles } from 'lucide-react';
import { api, setAuthToken } from '../services/api';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleQuickFill = () => {
    setEmail('demo@dsip.ai');
    setPassword('SecurityDemo2026!');
    setIsLogin(true);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let res;
      if (isLogin) {
        res = await api.login(email, password);
      } else {
        res = await api.register(name, email, password);
      }

      if (res.success) {
        setAuthToken(res.token);
        if (onAuthSuccess) onAuthSuccess(res.user);
        onClose();
      } else {
        setError(res.error || 'Authentication failed. Please verify credentials.');
      }
    } catch (err) {
      setError('Unable to reach authentication service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(5, 8, 15, 0.8)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '16px'
    }}>
      <div className="glass-card" style={{
        maxWidth: '420px',
        width: '100%',
        padding: '32px',
        position: 'relative',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)',
        border: '1px solid rgba(202, 182, 205, 0.3)'
      }}>
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            color: '#8ea2b2',
            cursor: 'pointer'
          }}
        >
          <X size={20} />
        </button>

        {/* Modal Title */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #51bbfe 0%, #cab6cd 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px auto',
            boxShadow: '0 0 20px rgba(81, 187, 254, 0.35)'
          }}>
            <ShieldCheck size={26} color="#0d1f2d" />
          </div>
          <h3 style={{ fontSize: '1.4rem' }}>
            {isLogin ? 'Sign In to DSIP' : 'Create Platform Account'}
          </h3>
          <p style={{ fontSize: '0.82rem', color: '#b8c7d4', marginTop: '4px' }}>
            Access threat history, download PDF reports & save analysis
          </p>
        </div>

        {/* Quick Demo Fill Button */}
        <button
          type="button"
          onClick={handleQuickFill}
          className="btn btn-secondary"
          style={{
            width: '100%',
            marginBottom: '18px',
            fontSize: '0.82rem',
            background: 'rgba(202, 182, 205, 0.1)',
            borderColor: 'rgba(202, 182, 205, 0.3)',
            color: '#cab6cd'
          }}
        >
          <Sparkles size={14} />
          Auto-fill Demo Credentials (1-Click)
        </button>

        {error && (
          <div style={{
            padding: '10px 14px',
            background: 'rgba(200, 91, 116, 0.1)',
            border: '1px solid rgba(200, 91, 116, 0.3)',
            borderRadius: '8px',
            color: '#ffb3c3',
            fontSize: '0.82rem',
            marginBottom: '16px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {!isLogin && (
            <div>
              <label style={{ fontSize: '0.78rem', color: '#b8c7d4', display: 'block', marginBottom: '4px' }}>Full Name</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  required
                  placeholder="Security Officer"
                  className="input-field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ paddingLeft: '38px' }}
                />
                <User size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: '#8ea2b2' }} />
              </div>
            </div>
          )}

          <div>
            <label style={{ fontSize: '0.78rem', color: '#b8c7d4', display: 'block', marginBottom: '4px' }}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                required
                placeholder="analyst@domain.com"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: '38px' }}
              />
              <Mail size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: '#8ea2b2' }} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', color: '#b8c7d4', display: 'block', marginBottom: '4px' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                required
                placeholder="••••••••"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '38px' }}
              />
              <Lock size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: '#8ea2b2' }} />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', marginTop: '6px' }}
          >
            {loading ? 'Authenticating...' : (isLogin ? 'Sign In' : 'Register Account')}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '18px', fontSize: '0.82rem', color: '#8ea2b2' }}>
          {isLogin ? "Don't have an account? " : "Already registered? "}
          <span
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            style={{ color: '#51bbfe', cursor: 'pointer', fontWeight: '600' }}
          >
            {isLogin ? 'Sign up' : 'Log in'}
          </span>
        </div>
      </div>
    </div>
  );
}
