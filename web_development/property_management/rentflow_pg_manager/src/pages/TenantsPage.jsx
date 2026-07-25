import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Modal from '../components/Modal.jsx';

const colorMap = {
  indigo: { bg: '#e0e7ff', text: '#4338ca' },
  orange: { bg: '#ffedd5', text: '#c2410c' },
  teal: { bg: '#ccfbf1', text: '#0f766e' },
  purple: { bg: '#ede9fe', text: '#6d28d9' },
  red: { bg: '#fee2e2', text: '#dc2626' },
  blue: { bg: '#dbeafe', text: '#2563eb' },
  green: { bg: '#dcfce7', text: '#16a34a' },
  pink: { bg: '#fce7f3', text: '#db2777' },
};

export default function TenantsPage() {
  const { tenants, addTenant, updateTenant, deleteTenant, stats } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [showEditModal, setShowEditModal] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [newTenant, setNewTenant] = useState({ name: '', room: '', roomType: 'Standard Room', rent: '', status: 'paid', phone: '', email: '' });
  const [editForm, setEditForm] = useState({});

  const filteredTenants = tenants.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) || t.room.includes(search);
    if (filter === 'all') return matchesSearch;
    if (filter === 'paid') return matchesSearch && t.status === 'paid';
    if (filter === 'unpaid') return matchesSearch && t.status === 'unpaid';
    return matchesSearch;
  });

  const handleAdd = () => {
    if (!newTenant.name || !newTenant.room || !newTenant.rent) return;
    addTenant({ ...newTenant, rent: Number(newTenant.rent) });
    setNewTenant({ name: '', room: '', roomType: 'Standard Room', rent: '', status: 'paid', phone: '', email: '' });
    setShowModal(false);
  };

  const handleEdit = (tenant) => {
    setEditForm({ ...tenant });
    setShowEditModal(tenant);
  };

  const handleEditSave = () => {
    updateTenant(editForm.id, {
      name: editForm.name,
      room: editForm.room,
      roomType: editForm.roomType,
      rent: Number(editForm.rent),
      phone: editForm.phone,
      email: editForm.email,
      status: editForm.status,
      initials: editForm.name.split(' ').map(n => n[0]).join('').toUpperCase(),
    });
    setShowEditModal(null);
  };

  const handleDeleteConfirm = () => {
    if (showDeleteConfirm) {
      deleteTenant(showDeleteConfirm.id);
      setShowDeleteConfirm(null);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: 960 }}>
      {/* Search & Filter */}
      <section style={{ marginBottom: 'var(--space-8)' }}>
        <div className="input-with-icon" style={{ marginBottom: 'var(--space-6)' }}>
          <span className="material-symbols-outlined">search</span>
          <input
            className="search-input"
            placeholder="Search by name, room, or phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="chips-row">
          {['all', 'paid', 'unpaid'].map(f => (
            <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All Tenants' : f === 'paid' ? 'Paid' : 'Unpaid'}
            </button>
          ))}
          <button className="chip" onClick={() => setFilter('all')}>Lease Expiring</button>
        </div>
      </section>

      {/* Stats Overview */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)', marginBottom: 'var(--space-10)' }}>
        <div style={{ background: '#eef2ff', borderRadius: 'var(--radius-2xl)', padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 160 }}>
          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary-container)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Active Tenants</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
            <span style={{ fontSize: '3rem', fontWeight: 900, color: '#312e81' }}>{tenants.length}</span>
            <span style={{ color: 'var(--primary-container)', fontWeight: 600 }}>/ {stats.totalRooms} Rooms</span>
          </div>
        </div>
        <div style={{ background: 'var(--tertiary-fixed)', borderRadius: 'var(--radius-2xl)', padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 160 }}>
          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--tertiary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Pending</span>
          <span style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--tertiary)' }}>
            {String(tenants.filter(t => t.status === 'unpaid').length).padStart(2, '0')}
          </span>
        </div>
        <div style={{ background: 'var(--surface-container-low)', borderRadius: 'var(--radius-2xl)', padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 160 }}>
          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--on-surface-variant)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Revenue</span>
          <span style={{ fontSize: '1.5rem', fontWeight: 900 }}>
            ₹{(tenants.reduce((s, t) => s + t.rent, 0) / 1000).toFixed(1)}k
          </span>
        </div>
      </section>

      {/* Tenant Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, padding: '0 0.5rem' }}>Recent Residents</h2>
        {filteredTenants.length === 0 && (
          <div style={{ textAlign: 'center', padding: 'var(--space-16)', color: 'var(--outline)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 64, opacity: 0.3 }}>person_off</span>
            <p style={{ marginTop: 'var(--space-4)', fontWeight: 600 }}>No tenants found</p>
            <p style={{ fontSize: '0.875rem' }}>Try adjusting your search or filters</p>
          </div>
        )}
        {filteredTenants.map(tenant => {
          const colors = colorMap[tenant.color] || colorMap.indigo;
          return (
            <div
              key={tenant.id}
              className="card animate-in"
              style={{
                borderRadius: '2rem', padding: 'var(--space-5)',
                display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-4)',
                transition: 'all 0.3s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flex: 1, minWidth: 200 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 'var(--radius-xl)',
                  background: colors.bg, color: colors.text,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: '1.25rem', flexShrink: 0,
                }}>
                  {tenant.initials}
                </div>
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: '1.125rem', letterSpacing: '-0.02em' }}>{tenant.name}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--on-surface-variant)', fontWeight: 500 }}>
                    Room {tenant.room} • {tenant.roomType}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-6)', padding: '0 0.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--outline)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Rent</span>
                  <span style={{ fontWeight: 700 }}>₹{tenant.rent.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--outline)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Status</span>
                  <span className={`badge ${tenant.status === 'paid' ? 'badge-paid' : 'badge-unpaid'}`} style={{ marginTop: 4 }}>
                    {tenant.status}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button className="btn-icon" onClick={() => setShowDetail(tenant)} title="View Details">
                  <span className="material-symbols-outlined">visibility</span>
                </button>
                <button className="btn-icon primary" onClick={() => handleEdit(tenant)} title="Edit Tenant">
                  <span className="material-symbols-outlined">edit</span>
                </button>
                <button className="btn-icon danger" onClick={() => setShowDeleteConfirm(tenant)} title="Delete Tenant">
                  <span className="material-symbols-outlined">delete</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* FAB */}
      <button className="fab" onClick={() => setShowModal(true)}>
        <span className="material-symbols-outlined">add</span>
      </button>

      {/* Add Tenant Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Tenant">
        <div className="input-group">
          <label className="input-label">Full Name</label>
          <input className="input-field" placeholder="e.g. Rahul Sharma" value={newTenant.name} onChange={e => setNewTenant({ ...newTenant, name: e.target.value })} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <div className="input-group">
            <label className="input-label">Room</label>
            <input className="input-field" placeholder="e.g. 301" value={newTenant.room} onChange={e => setNewTenant({ ...newTenant, room: e.target.value })} />
          </div>
          <div className="input-group">
            <label className="input-label">Room Type</label>
            <select className="select-field" value={newTenant.roomType} onChange={e => setNewTenant({ ...newTenant, roomType: e.target.value })}>
              <option>Standard Room</option>
              <option>Premium Suite</option>
              <option>Shared Deck</option>
              <option>Standard Studio</option>
              <option>Deluxe Room</option>
            </select>
          </div>
        </div>
        <div className="input-group">
          <label className="input-label">Monthly Rent (₹)</label>
          <input className="input-field" type="number" placeholder="e.g. 8500" value={newTenant.rent} onChange={e => setNewTenant({ ...newTenant, rent: e.target.value })} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <div className="input-group">
            <label className="input-label">Phone</label>
            <input className="input-field" placeholder="+91..." value={newTenant.phone} onChange={e => setNewTenant({ ...newTenant, phone: e.target.value })} />
          </div>
          <div className="input-group">
            <label className="input-label">Email</label>
            <input className="input-field" type="email" placeholder="email@..." value={newTenant.email} onChange={e => setNewTenant({ ...newTenant, email: e.target.value })} />
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleAdd}>Add Tenant</button>
        </div>
      </Modal>

      {/* Edit Tenant Modal */}
      <Modal isOpen={!!showEditModal} onClose={() => setShowEditModal(null)} title="Edit Tenant">
        {showEditModal && (
          <>
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <input className="input-field" value={editForm.name || ''} onChange={e => setEditForm({ ...editForm, name: e.target.value })} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <div className="input-group">
                <label className="input-label">Room</label>
                <input className="input-field" value={editForm.room || ''} onChange={e => setEditForm({ ...editForm, room: e.target.value })} />
              </div>
              <div className="input-group">
                <label className="input-label">Room Type</label>
                <select className="select-field" value={editForm.roomType || 'Standard Room'} onChange={e => setEditForm({ ...editForm, roomType: e.target.value })}>
                  <option>Standard Room</option>
                  <option>Premium Suite</option>
                  <option>Shared Deck</option>
                  <option>Standard Studio</option>
                  <option>Deluxe Room</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <div className="input-group">
                <label className="input-label">Monthly Rent (₹)</label>
                <input className="input-field" type="number" value={editForm.rent || ''} onChange={e => setEditForm({ ...editForm, rent: e.target.value })} />
              </div>
              <div className="input-group">
                <label className="input-label">Payment Status</label>
                <select className="select-field" value={editForm.status || 'paid'} onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <div className="input-group">
                <label className="input-label">Phone</label>
                <input className="input-field" value={editForm.phone || ''} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} />
              </div>
              <div className="input-group">
                <label className="input-label">Email</label>
                <input className="input-field" type="email" value={editForm.email || ''} onChange={e => setEditForm({ ...editForm, email: e.target.value })} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowEditModal(null)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleEditSave}>Save Changes</button>
            </div>
          </>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!showDeleteConfirm} onClose={() => setShowDeleteConfirm(null)} title="Confirm Delete">
        {showDeleteConfirm && (
          <>
            <div style={{ textAlign: 'center', padding: 'var(--space-4) 0' }}>
              <div style={{
                width: 64, height: 64, borderRadius: 'var(--radius-full)',
                background: 'var(--error-container)', color: 'var(--error)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto var(--space-4)',
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: 32 }}>person_remove</span>
              </div>
              <p style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                Remove {showDeleteConfirm.name}?
              </p>
              <p style={{ color: 'var(--on-surface-variant)' }}>
                This action cannot be undone. The tenant will be removed from Room {showDeleteConfirm.room}.
              </p>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={handleDeleteConfirm}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>delete</span>
                Delete
              </button>
            </div>
          </>
        )}
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!showDetail} onClose={() => setShowDetail(null)} title="Tenant Details">
        {showDetail && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
              <div style={{
                width: 64, height: 64, borderRadius: 'var(--radius-xl)',
                background: (colorMap[showDetail.color] || colorMap.indigo).bg,
                color: (colorMap[showDetail.color] || colorMap.indigo).text,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '1.5rem',
              }}>
                {showDetail.initials}
              </div>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{showDetail.name}</h3>
                <p style={{ color: 'var(--on-surface-variant)' }}>Room {showDetail.room} • {showDetail.roomType}</p>
              </div>
            </div>
            {[
              { label: 'Monthly Rent', value: `₹${showDetail.rent.toLocaleString('en-IN')}` },
              { label: 'Payment Status', value: showDetail.status.toUpperCase() },
              { label: 'Phone', value: showDetail.phone || 'Not provided' },
              { label: 'Email', value: showDetail.email || 'Not provided' },
            ].map(item => (
              <div key={item.label} style={{ background: 'var(--surface-container-low)', borderRadius: 'var(--radius-sm)', padding: 'var(--space-4)' }}>
                <label style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700, color: 'var(--primary)', display: 'block', marginBottom: 4 }}>
                  {item.label}
                </label>
                <p style={{ fontWeight: 500 }}>{item.value}</p>
              </div>
            ))}
            <div className="modal-actions">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { setShowDetail(null); handleEdit(showDetail); }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>edit</span>
                Edit
              </button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => { setShowDetail(null); setShowDeleteConfirm(showDetail); }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>delete</span>
                Delete
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
