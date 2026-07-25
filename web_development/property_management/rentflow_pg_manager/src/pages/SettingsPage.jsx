import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import Modal from '../components/Modal.jsx';

export default function SettingsPage() {
  const { profile, setProfile, logout, addToast } = useApp();
  const navigate = useNavigate();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ ...profile });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleEditSave = () => {
    setProfile({ ...profile, ...editForm });
    setShowEditModal(false);
    addToast('Profile updated successfully', 'success');
  };

  const handlePasswordChange = () => {
    setShowPasswordModal(false);
    addToast('Password changed successfully', 'success');
  };

  return (
    <div className="page-container" style={{ maxWidth: 720 }}>
      {/* Header */}
      <section style={{ marginBottom: 'var(--space-10)' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
          Settings
        </h1>
        <p style={{ color: 'var(--on-surface-variant)', fontWeight: 500 }}>
          Manage your personal information, security preferences, and subscription plan.
        </p>
      </section>

      {/* Profile Section */}
      <div className="card" style={{
        borderRadius: 'var(--radius-lg)', padding: 'var(--space-6)',
        marginBottom: 'var(--space-6)', boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-8)' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Profile Identity</h2>
          <button onClick={() => { setEditForm({ ...profile }); setShowEditModal(true); }} style={{ cursor: 'pointer', background: 'none', border: 'none' }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>edit_square</span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-6)', marginBottom: 'var(--space-8)' }}>
          <div style={{ position: 'relative' }}>
            <div style={{
              width: 80, height: 80, borderRadius: 'var(--radius-full)',
              background: 'var(--primary-container)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', color: 'white',
              fontSize: '2rem', fontWeight: 700,
              boxShadow: '0 0 0 4px var(--surface-container)',
            }}>
              {profile.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div style={{
              position: 'absolute', bottom: 0, right: 0,
              background: 'var(--primary)', color: 'var(--on-primary)',
              padding: 6, borderRadius: 'var(--radius-full)',
              boxShadow: 'var(--shadow-md)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>photo_camera</span>
            </div>
          </div>
          <div>
            <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>{profile.name}</p>
            <p style={{ color: 'var(--on-surface-variant)' }}>{profile.email}</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div style={{ background: 'var(--surface-container-low)', borderRadius: 'var(--radius-sm)', padding: 'var(--space-4)' }}>
            <label style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700, color: 'var(--primary)', display: 'block', marginBottom: 4 }}>Full Name</label>
            <p style={{ fontWeight: 500 }}>{profile.name}</p>
          </div>
          <div style={{ background: 'var(--surface-container-low)', borderRadius: 'var(--radius-sm)', padding: 'var(--space-4)' }}>
            <label style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700, color: 'var(--primary)', display: 'block', marginBottom: 4 }}>Phone Number</label>
            <p style={{ fontWeight: 500 }}>{profile.phone}</p>
          </div>
        </div>
      </div>

      {/* Security Section */}
      <div className="card" style={{
        borderRadius: 'var(--radius-lg)', padding: 'var(--space-6)',
        marginBottom: 'var(--space-6)', boxShadow: 'var(--shadow-md)'
      }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 'var(--space-6)' }}>Security & Access</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button
            onClick={() => setShowPasswordModal(true)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center',
              justifyContent: 'space-between', padding: 'var(--space-4)',
              borderRadius: 'var(--radius-sm)', background: 'transparent',
              transition: 'background 0.2s ease', cursor: 'pointer',
              border: 'none', fontFamily: 'inherit',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-container-low)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              <div style={{ width: 40, height: 40, background: '#eef2ff', color: 'var(--primary)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined">lock</span>
              </div>
              <div style={{ textAlign: 'left' }}>
                <p style={{ fontWeight: 700 }}>Change Password</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--on-surface-variant)' }}>Last changed 3 months ago</p>
              </div>
            </div>
            <span className="material-symbols-outlined" style={{ color: 'var(--outline)' }}>chevron_right</span>
          </button>

          <div style={{
            width: '100%', display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', padding: 'var(--space-4)',
            borderRadius: 'var(--radius-sm)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              <div style={{ width: 40, height: 40, background: '#eef2ff', color: 'var(--primary)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined">security</span>
              </div>
              <div style={{ textAlign: 'left' }}>
                <p style={{ fontWeight: 700 }}>Two-Factor Authentication</p>
                <p style={{ fontSize: '0.75rem', color: '#16a34a' }}>Enabled (SMS/Email)</p>
              </div>
            </div>
            <span className="material-symbols-outlined" style={{ color: 'var(--outline)' }}>chevron_right</span>
          </div>
        </div>
      </div>

      {/* Subscription Card */}
      <div style={{
        position: 'relative', overflow: 'hidden',
        background: '#312e81', borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-8)', marginBottom: 'var(--space-12)',
        color: 'white', boxShadow: 'var(--shadow-xl)',
      }}>
        <div style={{
          position: 'absolute', top: 0, right: 0,
          width: 192, height: 192, background: 'rgba(99,102,241,0.2)',
          borderRadius: 'var(--radius-full)', marginRight: -64, marginTop: -64,
          filter: 'blur(48px)',
        }} />
        <div style={{ position: 'relative', zIndex: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-6)' }}>
            <div>
              <span style={{ padding: '4px 12px', background: 'rgba(255,255,255,0.2)', borderRadius: 'var(--radius-full)', fontSize: 10, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Active Plan
              </span>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 900, marginTop: '0.5rem' }}>{profile.plan}</h2>
            </div>
            <span className="material-symbols-outlined" style={{ fontSize: 36, color: '#a5b4fc' }}>auto_awesome</span>
          </div>
          <p style={{ color: '#c7d2fe', marginBottom: 'var(--space-8)', maxWidth: 240, fontSize: '0.875rem' }}>
            Managing up to 25 properties with advanced analytics and direct payouts.
          </p>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, marginBottom: 'var(--space-8)' }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 900 }}>${profile.planPrice}</span>
            <span style={{ color: '#a5b4fc', paddingBottom: 4 }}>/ month</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
            <button style={{
              background: 'white', color: '#312e81',
              padding: '0.75rem', borderRadius: 'var(--radius-lg)',
              fontWeight: 700, fontSize: '0.875rem',
              border: 'none', cursor: 'pointer',
              boxShadow: 'var(--shadow-md)',
            }}>
              Upgrade Plan
            </button>
            <button style={{
              background: 'rgba(55, 48, 163, 0.5)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(99, 102, 241, 0.5)',
              color: 'white',
              padding: '0.75rem', borderRadius: 'var(--radius-lg)',
              fontWeight: 700, fontSize: '0.875rem',
              cursor: 'pointer',
            }}>
              View Billing
            </button>
          </div>
        </div>
      </div>

      {/* Action Grid */}
      <div className="bento-grid" style={{ marginBottom: 'var(--space-8)' }}>
        <div style={{
          background: 'var(--surface-container-high)',
          padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)',
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          aspectRatio: '1', cursor: 'pointer',
        }}>
          <span className="material-symbols-outlined" style={{ color: 'var(--tertiary)' }}>help_center</span>
          <div>
            <p style={{ fontWeight: 700 }}>Support</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--on-surface-variant)' }}>Get help now</p>
          </div>
        </div>
        <div
          style={{
            background: 'var(--error-container)',
            padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)',
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            aspectRatio: '1', cursor: 'pointer',
          }}
          onClick={handleLogout}
        >
          <span className="material-symbols-outlined" style={{ color: 'var(--error)' }}>logout</span>
          <div>
            <p style={{ fontWeight: 700, color: 'var(--on-error-container)' }}>Sign Out</p>
            <p style={{ fontSize: '0.75rem', color: 'rgba(147,0,10,0.7)' }}>Clear session</p>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Profile">
        <div className="input-group">
          <label className="input-label">Full Name</label>
          <input className="input-field" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} />
        </div>
        <div className="input-group">
          <label className="input-label">Email</label>
          <input className="input-field" type="email" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} />
        </div>
        <div className="input-group">
          <label className="input-label">Phone</label>
          <input className="input-field" value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} />
        </div>
        <div className="modal-actions">
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowEditModal(false)}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleEditSave}>Save Changes</button>
        </div>
      </Modal>

      {/* Password Modal */}
      <Modal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} title="Change Password">
        <div className="input-group">
          <label className="input-label">Current Password</label>
          <input className="input-field" type="password" placeholder="Enter current password" />
        </div>
        <div className="input-group">
          <label className="input-label">New Password</label>
          <input className="input-field" type="password" placeholder="Enter new password" />
        </div>
        <div className="input-group">
          <label className="input-label">Confirm Password</label>
          <input className="input-field" type="password" placeholder="Confirm new password" />
        </div>
        <div className="modal-actions">
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowPasswordModal(false)}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={handlePasswordChange}>Update Password</button>
        </div>
      </Modal>
    </div>
  );
}
