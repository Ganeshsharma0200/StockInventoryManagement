export default function LoadingSkeleton({ type = 'page' }) {
  if (type === 'page') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-container-lowest)' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="skeleton-pulse" style={{
            width: 64, height: 64, borderRadius: '1rem',
            background: 'var(--primary-container)',
            margin: '0 auto 1rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 32, color: 'white' }}>apartment</span>
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>RentFlow</h2>
          <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.875rem', marginTop: 4 }}>Loading...</p>
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: 6, justifyContent: 'center' }}>
            {[0, 1, 2].map(i => (
              <div key={i} className="skeleton-dot" style={{
                width: 8, height: 8, borderRadius: '50%',
                background: 'var(--primary-container)',
                animation: `skeleton-bounce 1.4s ease-in-out ${i * 0.16}s infinite both`,
              }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (type === 'cards') {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="skeleton-card" style={{
            background: 'var(--surface-container-low)', borderRadius: '2rem',
            padding: '1.5rem', minHeight: 180,
          }}>
            <div className="skeleton-line" style={{ width: '40%', height: 12, borderRadius: 6, marginBottom: 8 }} />
            <div className="skeleton-line" style={{ width: '60%', height: 24, borderRadius: 8, marginBottom: 16 }} />
            <div className="skeleton-line" style={{ width: '100%', height: 48, borderRadius: 12, marginBottom: 12 }} />
            <div className="skeleton-line" style={{ width: '30%', height: 14, borderRadius: 6 }} />
          </div>
        ))}
      </div>
    );
  }

  return null;
}
