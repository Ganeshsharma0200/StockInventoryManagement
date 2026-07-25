import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('RentFlow Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'var(--surface-container-lowest)', padding: '2rem',
        }}>
          <div style={{
            textAlign: 'center', maxWidth: 480,
            background: 'var(--surface-container-low)', padding: '3rem',
            borderRadius: '2rem', boxShadow: 'var(--shadow-xl)',
          }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'var(--error-container)', color: 'var(--error)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 1.5rem', fontSize: 40,
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 40 }}>error</span>
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Something went wrong
            </h1>
            <p style={{ color: 'var(--on-surface-variant)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <button
              onClick={() => { this.setState({ hasError: false, error: null }); window.location.href = '/'; }}
              style={{
                background: 'var(--primary-container)', color: 'white',
                padding: '0.75rem 2rem', borderRadius: '1rem',
                fontWeight: 700, border: 'none', cursor: 'pointer',
                fontSize: '0.875rem',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18, verticalAlign: 'middle', marginRight: 8 }}>refresh</span>
              Go to Dashboard
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
