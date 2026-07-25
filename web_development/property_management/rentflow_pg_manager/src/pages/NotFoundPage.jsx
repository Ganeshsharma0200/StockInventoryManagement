import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--surface-container-lowest)', padding: '2rem',
    }}>
      <div style={{ textAlign: 'center', maxWidth: 480 }}>
        <div style={{
          fontSize: '8rem', fontWeight: 900, lineHeight: 1,
          background: 'linear-gradient(135deg, #3525cd 0%, #4f46e5 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          marginBottom: '1rem',
        }}>
          404
        </div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Page Not Found
        </h1>
        <p style={{ color: 'var(--on-surface-variant)', marginBottom: '2rem', fontSize: '0.875rem' }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <button
          onClick={() => navigate('/')}
          style={{
            background: 'var(--primary-container)', color: 'white',
            padding: '0.875rem 2rem', borderRadius: '1rem',
            fontWeight: 700, border: 'none', cursor: 'pointer',
            fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>home</span>
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
