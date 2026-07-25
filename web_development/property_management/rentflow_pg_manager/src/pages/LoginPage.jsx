import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { validators } from '../context/AppContext.jsx';

export default function LoginPage() {
  const { login, signup, authError, setAuthError, storageMode } = useApp();
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => { setAuthError(''); setErrors({}); }, [isSignup]);

  const validateForm = () => {
    const newErrors = {};
    if (isSignup) {
      const nameErr = validators.name(form.name);
      if (nameErr) newErrors.name = nameErr;
    }
    const emailErr = validators.email(form.email);
    if (emailErr) newErrors.email = emailErr;
    const passErr = validators.password(form.password);
    if (passErr) newErrors.password = passErr;
    if (isSignup && form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      let success;
      if (isSignup) {
        success = await signup(form.name, form.email, form.password);
      } else {
        success = await login(form.email, form.password);
      }
      if (success) navigate('/');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 30%, #f0f2ff 70%, #dbeafe 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem', fontFamily: '"Inter", sans-serif',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Background blobs */}
      <div style={{ position: 'absolute', top: -100, right: -100, width: 300, height: 300, background: '#c7d2fe', borderRadius: '50%', filter: 'blur(80px)', opacity: 0.5 }} />
      <div style={{ position: 'absolute', bottom: -100, left: -100, width: 400, height: 400, background: '#a5b4fc', borderRadius: '50%', filter: 'blur(100px)', opacity: 0.3 }} />

      <div style={{ position: 'relative', width: '100%', maxWidth: 440, zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: 64, height: 64, borderRadius: '1rem', margin: '0 auto 1rem',
            background: 'var(--primary-container)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 32px rgba(79,70,229,0.25)',
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 32, color: 'white' }}>apartment</span>
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)', letterSpacing: '-0.03em' }}>
            RentFlow
          </h1>
          <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.875rem', fontWeight: 500 }}>
            The Curated Habitat for PG Management
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)',
          borderRadius: '2rem', padding: '2.5rem', boxShadow: '0 16px 64px rgba(0,0,0,0.06)',
        }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem' }}>
            {isSignup ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p style={{ color: 'var(--on-surface-variant)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
            {isSignup ? 'Start managing your properties today' : 'Please enter your details to continue'}
          </p>

          {/* Storage Mode Badge */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6, marginBottom: '1rem',
            padding: '6px 12px', borderRadius: 'var(--radius-full)',
            background: storageMode === 'cloud' ? '#dcfce7' : '#fef9c3',
            width: 'fit-content', fontSize: 11, fontWeight: 700,
          }}>
            <span className="material-symbols-outlined" style={{
              fontSize: 14, color: storageMode === 'cloud' ? '#15803d' : '#a16207'
            }}>
              {storageMode === 'cloud' ? 'cloud_done' : 'smartphone'}
            </span>
            <span style={{ color: storageMode === 'cloud' ? '#15803d' : '#a16207' }}>
              {storageMode === 'cloud' ? 'Cloud Mode' : 'Local Mode (data saved in browser)'}
            </span>
          </div>

          {/* Auth Error */}
          {authError && (
            <div style={{
              padding: '0.75rem 1rem', borderRadius: 'var(--radius-lg)',
              background: 'var(--error-container)', color: 'var(--error)',
              marginBottom: '1rem', fontSize: '0.875rem', fontWeight: 500,
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>error</span>
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Name (signup only) */}
            {isSignup && (
              <div className="input-group" style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 700, display: 'block', marginBottom: 6 }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <span className="material-symbols-outlined" style={{
                    position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                    fontSize: 20, color: errors.name ? 'var(--error)' : 'var(--outline)',
                  }}>person</span>
                  <input
                    type="text"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    style={{
                      width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem',
                      borderRadius: 'var(--radius-lg)', border: `2px solid ${errors.name ? 'var(--error)' : 'transparent'}`,
                      background: 'var(--surface-container-low)', fontSize: '0.875rem',
                      fontFamily: 'inherit', outline: 'none', transition: 'border 0.2s',
                    }}
                    onFocus={e => e.target.style.border = '2px solid var(--primary)'}
                    onBlur={e => e.target.style.border = `2px solid ${errors.name ? 'var(--error)' : 'transparent'}`}
                  />
                </div>
                {errors.name && <p style={{ color: 'var(--error)', fontSize: 12, marginTop: 4, fontWeight: 500 }}>{errors.name}</p>}
              </div>
            )}

            {/* Email */}
            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 700, display: 'block', marginBottom: 6 }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <span className="material-symbols-outlined" style={{
                  position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                  fontSize: 20, color: errors.email ? 'var(--error)' : 'var(--outline)',
                }}>mail</span>
                <input
                  type="email"
                  placeholder="manager@rentflow.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  autoComplete="email"
                  style={{
                    width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem',
                    borderRadius: 'var(--radius-lg)', border: `2px solid ${errors.email ? 'var(--error)' : 'transparent'}`,
                    background: 'var(--surface-container-low)', fontSize: '0.875rem',
                    fontFamily: 'inherit', outline: 'none', transition: 'border 0.2s',
                  }}
                  onFocus={e => e.target.style.border = '2px solid var(--primary)'}
                  onBlur={e => e.target.style.border = `2px solid ${errors.email ? 'var(--error)' : 'transparent'}`}
                />
              </div>
              {errors.email && <p style={{ color: 'var(--error)', fontSize: 12, marginTop: 4, fontWeight: 500 }}>{errors.email}</p>}
            </div>

            {/* Password */}
            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 700 }}>Password</label>
                {!isSignup && (
                  <button type="button" style={{
                    background: 'none', border: 'none', color: 'var(--primary)',
                    fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
                  }}>
                    Forgot Password?
                  </button>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <span className="material-symbols-outlined" style={{
                  position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                  fontSize: 20, color: errors.password ? 'var(--error)' : 'var(--outline)',
                }}>lock</span>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  style={{
                    width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem',
                    borderRadius: 'var(--radius-lg)', border: `2px solid ${errors.password ? 'var(--error)' : 'transparent'}`,
                    background: 'var(--surface-container-low)', fontSize: '0.875rem',
                    fontFamily: 'inherit', outline: 'none', transition: 'border 0.2s',
                  }}
                  onFocus={e => e.target.style.border = '2px solid var(--primary)'}
                  onBlur={e => e.target.style.border = `2px solid ${errors.password ? 'var(--error)' : 'transparent'}`}
                />
              </div>
              {errors.password && <p style={{ color: 'var(--error)', fontSize: 12, marginTop: 4, fontWeight: 500 }}>{errors.password}</p>}
            </div>

            {/* Confirm Password (signup only) */}
            {isSignup && (
              <div className="input-group" style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 700, display: 'block', marginBottom: 6 }}>Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <span className="material-symbols-outlined" style={{
                    position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                    fontSize: 20, color: errors.confirmPassword ? 'var(--error)' : 'var(--outline)',
                  }}>lock</span>
                  <input
                    type="password"
                    placeholder="Confirm your password"
                    value={form.confirmPassword}
                    onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                    autoComplete="new-password"
                    style={{
                      width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem',
                      borderRadius: 'var(--radius-lg)', border: `2px solid ${errors.confirmPassword ? 'var(--error)' : 'transparent'}`,
                      background: 'var(--surface-container-low)', fontSize: '0.875rem',
                      fontFamily: 'inherit', outline: 'none', transition: 'border 0.2s',
                    }}
                    onFocus={e => e.target.style.border = '2px solid var(--primary)'}
                    onBlur={e => e.target.style.border = `2px solid ${errors.confirmPassword ? 'var(--error)' : 'transparent'}`}
                  />
                </div>
                {errors.confirmPassword && <p style={{ color: 'var(--error)', fontSize: 12, marginTop: 4, fontWeight: 500 }}>{errors.confirmPassword}</p>}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '1rem',
                background: 'var(--primary-container)', color: 'white',
                borderRadius: 'var(--radius-lg)', border: 'none',
                fontSize: '1rem', fontWeight: 700, cursor: loading ? 'wait' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                marginTop: '0.5rem', opacity: loading ? 0.7 : 1,
                boxShadow: '0 4px 16px rgba(79,70,229,0.3)',
                transition: 'all 0.2s ease',
              }}
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined" style={{ fontSize: 20, animation: 'spin 1s linear infinite' }}>progress_activity</span>
                  {isSignup ? 'Creating Account...' : 'Logging in...'}
                </>
              ) : (
                <>
                  {isSignup ? 'Create Account' : 'Login to Dashboard'}
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>arrow_forward</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1.5rem 0' }}>
            <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--outline)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              or continue with
            </span>
            <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
          </div>

          {/* Social Login */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <button type="button" style={{
              padding: '0.75rem', borderRadius: 'var(--radius-lg)',
              border: '1px solid #e2e8f0', background: 'white',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              fontWeight: 600, fontSize: '0.875rem', fontFamily: 'inherit',
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Google
            </button>
            <button type="button" style={{
              padding: '0.75rem', borderRadius: 'var(--radius-lg)',
              border: '1px solid #e2e8f0', background: 'white',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              fontWeight: 600, fontSize: '0.875rem', fontFamily: 'inherit',
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" fill="#000"/></svg>
              Apple
            </button>
          </div>

          {/* Toggle */}
          <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--on-surface-variant)' }}>
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => setIsSignup(!isSignup)}
              style={{
                background: 'none', border: 'none', color: 'var(--primary)',
                fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.875rem',
              }}
            >
              {isSignup ? 'Login' : 'Sign Up'}
            </button>
          </p>
        </div>

        {/* Demo credentials */}
        {!isSignup && (
          <div style={{
            textAlign: 'center', marginTop: '1rem', fontSize: 12,
            color: 'var(--on-surface-variant)', opacity: 0.7,
          }}>
            <p>Demo: <strong>admin@rentflow.com</strong> / <strong>password123</strong></p>
          </div>
        )}
      </div>
    </div>
  );
}
