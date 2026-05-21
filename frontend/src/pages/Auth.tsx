import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, ArrowRight, Eye, EyeOff } from 'lucide-react';

export const Auth: React.FC = () => {
  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // If user is already authenticated, redirect to home
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ error: false, text: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg({ error: false, text: '' });
    setLoading(true);

    if (isLogin) {
      if (!email || !password) {
        setStatusMsg({ error: true, text: 'Please fill in all fields.' });
        setLoading(false);
        return;
      }
      const res = await login(email, password);
      if (res.success) {
        navigate('/');
      } else {
        setStatusMsg({ error: true, text: res.message });
      }
    } else {
      if (!username || !email || !password) {
        setStatusMsg({ error: true, text: 'Please fill in all fields.' });
        setLoading(false);
        return;
      }
      if (username.length < 3) {
        setStatusMsg({ error: true, text: 'Username must be at least 3 characters long.' });
        setLoading(false);
        return;
      }
      if (password.length < 6) {
        setStatusMsg({ error: true, text: 'Password must be at least 6 characters long.' });
        setLoading(false);
        return;
      }

      const res = await register(username, email, password);
      if (res.success) {
        navigate('/');
      } else {
        setStatusMsg({ error: true, text: res.message });
      }
    }
    setLoading(false);
  };

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setStatusMsg({ error: false, text: '' });
    setUsername('');
    setEmail('');
    setPassword('');
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: 'calc(100vh - 120px)',
      width: '100%',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px'
    }} className="animate-fade-in">
      
      {/* Outer Card Wrapper */}
      <div className="glass auth-card-container" style={{
        display: 'flex',
        width: '100%',
        maxWidth: '960px',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        boxShadow: 'var(--glass-shadow)',
        minHeight: '540px'
      }}>
        
        {/* Left Side: Elegant Brand Graphic (Hidden on mobile) */}
        <div style={{
          flex: 1.1,
          background: 'linear-gradient(135deg, hsl(351, 100%, 45%) 0%, hsl(320, 80%, 40%) 100%)',
          padding: '48px',
          color: '#fff',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden'
        }} className="auth-banner">
          
          {/* Subtle Decorative Background Circles */}
          <div style={{
            position: 'absolute',
            width: '300px',
            height: '300px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.08)',
            top: '-50px',
            left: '-50px',
            filter: 'blur(30px)'
          }} />
          <div style={{
            position: 'absolute',
            width: '200px',
            height: '200px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.06)',
            bottom: '10%',
            right: '-40px',
            filter: 'blur(20px)'
          }} />

          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', zIndex: 2 }}>
            <div style={{
              backgroundColor: '#fff',
              color: 'var(--primary)',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '18px'
            }}>
              P
            </div>
            <span style={{ fontWeight: 800, fontSize: '18px', fontFamily: 'var(--font-display)', letterSpacing: '-0.5px' }}>
              Pinspire
            </span>
          </div>

          {/* Slogan */}
          <div style={{ zIndex: 2, margin: '60px 0' }}>
            <h1 style={{
              fontSize: '38px',
              lineHeight: '1.15',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              color: '#fff',
              marginBottom: '16px'
            }}>
              Find your next <span style={{ textDecoration: 'underline', textDecorationColor: 'rgba(255,255,255,0.4)' }}>creative</span> idea here.
            </h1>
            <p style={{
              fontSize: '15px',
              color: 'rgba(255, 255, 255, 0.8)',
              lineHeight: '1.6',
              fontWeight: 400
            }}>
              Join a global community of designers, photographers, architects, and creators. Save your mood boards, pin design inspirations, and express your visual style.
            </p>
          </div>

          <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', zIndex: 2 }}>
            © 2026 Pinspire. Crafted with modern aesthetics.
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div style={{
          flex: 1,
          padding: '48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          backgroundColor: 'var(--bg-card)'
        }} className="auth-form-pane">
          
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ fontSize: '28px', fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: '8px' }}>
              {isLogin ? 'Welcome back' : 'Create an account'}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              {isLogin ? 'New to Pinspire?' : 'Already have an account?'}{' '}
              <button
                onClick={toggleAuthMode}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: '14px',
                  textDecoration: 'underline'
                }}
              >
                {isLogin ? 'Sign up' : 'Log in'}
              </button>
            </p>
          </div>

          {/* Status Notifications */}
          {statusMsg.text && (
            <div style={{
              backgroundColor: statusMsg.error ? 'rgba(230, 0, 35, 0.1)' : 'rgba(34, 197, 94, 0.1)',
              borderLeft: `3px solid ${statusMsg.error ? 'var(--primary)' : '#22c55e'}`,
              color: statusMsg.error ? 'var(--primary)' : '#15803d',
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '14px',
              fontWeight: 600,
              marginBottom: '20px'
            }}>
              {statusMsg.text}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Username Input (Sign Up Only) */}
            {!isLogin && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Username</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }}>
                    <User size={16} />
                  </span>
                  <input
                    type="text"
                    placeholder="choose a username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.replace(/\s+/g, '').toLowerCase())}
                    className="input-field"
                    style={{ paddingLeft: '44px' }}
                    required
                  />
                </div>
              </div>
            )}

            {/* Email Input */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>
                {isLogin ? 'Email or Username' : 'Email Address'}
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }}>
                  <Mail size={16} />
                </span>
                <input
                  type={isLogin ? 'text' : 'email'}
                  placeholder={isLogin ? 'alex_creator or alex@pinspire.com' : 'you@example.com'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: '44px' }}
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Password</label>
                {isLogin && (
                  <a href="#" style={{ fontSize: '12px', color: 'var(--text-light)', fontWeight: 500 }}>
                    Forgot?
                  </a>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }}>
                  <Lock size={16} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: '44px', paddingRight: '44px' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '16px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-light)',
                    cursor: 'pointer'
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                marginTop: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              <span>{loading ? 'Please wait...' : isLogin ? 'Log in' : 'Create account'}</span>
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>
        </div>
      </div>

      {/* Styled breakpoints */}
      <style>{`
        .auth-card-container {
          display: flex;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
        }
        @media (max-width: 768px) {
          .auth-banner { display: none !important; }
          .auth-form-pane { padding: 32px !important; }
          .auth-card-container { max-width: 450px; }
        }
      `}</style>
    </div>
  );
};
