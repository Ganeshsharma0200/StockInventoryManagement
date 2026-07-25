import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Modal from '../components/Modal.jsx';

export default function RoomsPage() {
  const { rooms, addRoom, updateRoom, deleteRoom } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [newRoom, setNewRoom] = useState({ number: '', floor: 'Floor 1', rent: '', status: 'vacant' });
  const [editForm, setEditForm] = useState({});

  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.number.includes(search) || (room.tenant || '').toLowerCase().includes(search.toLowerCase());
    if (filter === 'all') return matchesSearch;
    if (filter === 'occupied') return matchesSearch && (room.status === 'occupied' || room.status === 'expiring');
    if (filter === 'vacant') return matchesSearch && room.status === 'vacant';
    return matchesSearch;
  });

  const counts = {
    all: rooms.length,
    occupied: rooms.filter(r => r.status === 'occupied' || r.status === 'expiring').length,
    vacant: rooms.filter(r => r.status === 'vacant').length,
  };

  const handleAdd = () => {
    if (!newRoom.number || !newRoom.rent) return;
    addRoom({ ...newRoom, rent: Number(newRoom.rent), tenant: null, initials: '', since: '' });
    setNewRoom({ number: '', floor: 'Floor 1', rent: '', status: 'vacant' });
    setShowModal(false);
  };

  const handleEditOpen = (room) => {
    setEditForm({ ...room });
    setShowEditModal(room);
  };

  const handleEditSave = () => {
    updateRoom(editForm.id, {
      number: editForm.number,
      floor: editForm.floor,
      rent: Number(editForm.rent),
      status: editForm.status,
      note: editForm.note || '',
    });
    setShowEditModal(null);
  };

  const handleDeleteConfirm = () => {
    if (showDeleteConfirm) {
      deleteRoom(showDeleteConfirm.id);
      setShowDeleteConfirm(null);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <section className="page-header">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1.5rem' }}>
            <div>
              <h1 className="page-title">Rooms</h1>
              <p className="page-subtitle">Manage and monitor PG unit availability.</p>
            </div>
            <div className="input-with-icon" style={{ width: '100%', maxWidth: 384 }}>
              <span className="material-symbols-outlined">search</span>
              <input
                className="search-input"
                placeholder="Search room number or tenant..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter Chips */}
      <div className="chips-row" style={{ marginBottom: 'var(--space-8)' }}>
        {[
          { key: 'all', label: `All Rooms (${counts.all})` },
          { key: 'occupied', label: `Occupied (${counts.occupied})` },
          { key: 'vacant', label: `Vacant (${counts.vacant})` },
        ].map(c => (
          <button
            key={c.key}
            className={`chip ${filter === c.key ? 'active-indigo' : ''}`}
            onClick={() => setFilter(c.key)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Room Grid */}
      <div className="rooms-grid">
        {filteredRooms.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 'var(--space-16)', color: 'var(--outline)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 64, opacity: 0.3 }}>meeting_room</span>
            <p style={{ marginTop: 'var(--space-4)', fontWeight: 600 }}>No rooms found</p>
            <p style={{ fontSize: '0.875rem' }}>Try adjusting your search or filters</p>
          </div>
        )}
        {filteredRooms.map(room => (
          <div
            key={room.id}
            className="card animate-in"
            style={{
              borderRadius: '2rem', padding: 'var(--space-6)',
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-6)' }}>
              <div>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginBottom: 4 }}>
                  {room.floor}
                </span>
                <h2 style={{ fontSize: '1.875rem', fontWeight: 900, letterSpacing: '-0.02em' }}>Room {room.number}</h2>
              </div>
              <span className={`badge ${room.status === 'occupied' ? 'badge-occupied' : room.status === 'expiring' ? 'badge-expiring' : 'badge-vacant'}`}>
                {room.status === 'expiring' ? 'Expiring' : room.status === 'occupied' ? 'Occupied' : 'Vacant'}
              </span>
            </div>

            {room.status === 'occupied' || room.status === 'expiring' ? (
              <div style={{ background: 'var(--surface-container-low)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 'var(--radius-full)',
                    background: 'var(--surface-container-high)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--primary)', fontWeight: 700, fontSize: '0.875rem'
                  }}>
                    {room.initials}
                  </div>
                  <div>
                    <p style={{ fontSize: '0.875rem', fontWeight: 700 }}>{room.tenant}</p>
                    <p style={{ fontSize: 11, color: room.status === 'expiring' ? 'var(--error)' : 'var(--outline)', fontWeight: room.status === 'expiring' ? 500 : 400, fontStyle: room.status === 'expiring' ? 'italic' : 'normal' }}>
                      {room.note || `Since ${room.since}`}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{
                border: '2px dashed rgba(199, 196, 216, 0.3)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-6)',
                marginBottom: 'var(--space-4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
              }}>
                <p style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--outline)' }}>{room.note || 'Ready for new tenant'}</p>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 'var(--space-2)' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--on-surface-variant)' }}>
                ₹{room.rent.toLocaleString('en-IN')} /mo
              </span>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button className="btn-icon primary" onClick={() => handleEditOpen(room)} title="Edit Room">
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>edit</span>
                </button>
                <button className="btn-icon danger" onClick={() => setShowDeleteConfirm(room)} title="Delete Room">
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>delete</span>
                </button>
                {room.status === 'vacant' ? (
                  <button className="btn" style={{ padding: '0.5rem 1rem', background: '#eef2ff', color: 'var(--primary-container)', fontSize: '0.75rem', fontWeight: 700, borderRadius: 'var(--radius-lg)' }}>
                    Assign
                  </button>
                ) : (
                  <button style={{
                    width: 36, height: 36, borderRadius: 'var(--radius-lg)',
                    background: 'var(--surface-container)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.2s ease', cursor: 'pointer', border: 'none'
                  }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>chevron_right</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* FAB */}
      <button className="fab" onClick={() => setShowModal(true)}>
        <span className="material-symbols-outlined">add</span>
      </button>

      {/* Add Room Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Room">
        <div className="input-group">
          <label className="input-label">Room Number</label>
          <input className="input-field" placeholder="e.g. 301" value={newRoom.number} onChange={e => setNewRoom({ ...newRoom, number: e.target.value })} />
        </div>
        <div className="input-group">
          <label className="input-label">Floor</label>
          <select className="select-field" value={newRoom.floor} onChange={e => setNewRoom({ ...newRoom, floor: e.target.value })}>
            <option>Floor 1</option>
            <option>Floor 2</option>
            <option>Floor 3</option>
            <option>Floor 4</option>
            <option>Floor 5</option>
          </select>
        </div>
        <div className="input-group">
          <label className="input-label">Monthly Rent (₹)</label>
          <input className="input-field" type="number" placeholder="e.g. 8500" value={newRoom.rent} onChange={e => setNewRoom({ ...newRoom, rent: e.target.value })} />
        </div>
        <div className="modal-actions">
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleAdd}>Add Room</button>
        </div>
      </Modal>

      {/* Edit Room Modal */}
      <Modal isOpen={!!showEditModal} onClose={() => setShowEditModal(null)} title="Edit Room">
        {showEditModal && (
          <>
            <div className="input-group">
              <label className="input-label">Room Number</label>
              <input className="input-field" value={editForm.number || ''} onChange={e => setEditForm({ ...editForm, number: e.target.value })} />
            </div>
            <div className="input-group">
              <label className="input-label">Floor</label>
              <select className="select-field" value={editForm.floor || 'Floor 1'} onChange={e => setEditForm({ ...editForm, floor: e.target.value })}>
                <option>Floor 1</option>
                <option>Floor 2</option>
                <option>Floor 3</option>
                <option>Floor 4</option>
                <option>Floor 5</option>
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <div className="input-group">
                <label className="input-label">Monthly Rent (₹)</label>
                <input className="input-field" type="number" value={editForm.rent || ''} onChange={e => setEditForm({ ...editForm, rent: e.target.value })} />
              </div>
              <div className="input-group">
                <label className="input-label">Status</label>
                <select className="select-field" value={editForm.status || 'vacant'} onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                  <option value="vacant">Vacant</option>
                  <option value="occupied">Occupied</option>
                  <option value="expiring">Expiring</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Note (optional)</label>
              <input className="input-field" placeholder="e.g. Under Maintenance" value={editForm.note || ''} onChange={e => setEditForm({ ...editForm, note: e.target.value })} />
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
                <span className="material-symbols-outlined" style={{ fontSize: 32 }}>delete_forever</span>
              </div>
              <p style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                Remove Room {showDeleteConfirm.number}?
              </p>
              <p style={{ color: 'var(--on-surface-variant)' }}>
                {showDeleteConfirm.tenant
                  ? `This room is occupied by ${showDeleteConfirm.tenant}. Removing it will also unassign the tenant.`
                  : 'This action cannot be undone. This room will be permanently removed.'}
              </p>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={handleDeleteConfirm}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>delete</span>
                Delete Room
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
