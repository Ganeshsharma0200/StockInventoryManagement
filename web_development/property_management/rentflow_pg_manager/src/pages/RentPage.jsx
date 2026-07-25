import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Modal from '../components/Modal.jsx';

export default function RentPage() {
  const { rentRecords, addRentRecord, updateRentStatus, transactions, generateReceipt, stats } = useApp();
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [newRecord, setNewRecord] = useState({ tenant: '', unit: '', type: 'Standard', amount: '', dueDate: '', status: 'pending' });

  const filtered = rentRecords.filter(r => {
    if (filter === 'all') return true;
    return r.status === filter;
  });

  const totalCollected = rentRecords.filter(r => r.status === 'paid').reduce((s, r) => s + r.amount, 0);
  const totalOutstanding = rentRecords.filter(r => r.status !== 'paid').reduce((s, r) => s + r.amount, 0);

  const handleAdd = () => {
    if (!newRecord.tenant || !newRecord.unit || !newRecord.amount || !newRecord.dueDate) return;
    addRentRecord({ ...newRecord, amount: Number(newRecord.amount) });
    setNewRecord({ tenant: '', unit: '', type: 'Standard', amount: '', dueDate: '', status: 'pending' });
    setShowModal(false);
  };

  return (
    <div className="page-container" style={{ maxWidth: 960 }}>
      {/* Header */}
      <section className="page-header" style={{ gap: '0.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 className="page-title">Rent Tracking</h1>
            <p className="page-subtitle">Monitor payments and generate receipts.</p>
          </div>
          <button
            onClick={() => setShowHistory(true)}
            className="btn"
            style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.625rem 1.25rem', background: '#eef2ff', color: 'var(--primary-container)',
              borderRadius: 'var(--radius-lg)', fontWeight: 700, fontSize: '0.875rem',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>receipt_long</span>
            Transaction History
          </button>
        </div>
      </section>

      {/* Stats Row */}
      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
        <div className="card" style={{ padding: 'var(--space-6)', borderLeft: '4px solid #16a34a' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Collected</p>
          <p style={{ fontSize: '2rem', fontWeight: 900, color: '#16a34a', marginTop: 4 }}>
            ₹{totalCollected.toLocaleString('en-IN')}
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--outline)', marginTop: 4 }}>{stats.paidCount} payments received</p>
        </div>
        <div className="card" style={{ padding: 'var(--space-6)', borderLeft: '4px solid var(--error)' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Outstanding</p>
          <p style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--error)', marginTop: 4 }}>
            ₹{totalOutstanding.toLocaleString('en-IN')}
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--outline)', marginTop: 4 }}>{stats.pendingCount + stats.overdueCount} payments pending</p>
        </div>
      </section>

      {/* Filter Chips */}
      <div className="chips-row" style={{ marginBottom: 'var(--space-6)' }}>
        {[
          { key: 'all', label: 'All Units' },
          { key: 'paid', label: 'Paid' },
          { key: 'pending', label: 'Pending' },
          { key: 'overdue', label: 'Overdue' },
        ].map(c => (
          <button key={c.key} className={`chip ${filter === c.key ? 'active-indigo' : ''}`} onClick={() => setFilter(c.key)}>
            {c.label}
          </button>
        ))}
      </div>

      {/* Rent Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: 'var(--space-16)', color: 'var(--outline)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 64, opacity: 0.3 }}>payments</span>
            <p style={{ marginTop: 'var(--space-4)', fontWeight: 600 }}>No records found</p>
          </div>
        )}
        {filtered.map(record => (
          <div key={record.id} className="card animate-in" style={{ padding: 'var(--space-5)', borderRadius: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 'var(--radius-full)',
                  background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--primary-container)',
                }}>
                  <span className="material-symbols-outlined">person</span>
                </div>
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>{record.tenant}</h3>
                  <p style={{ fontSize: '0.75rem', color: 'var(--on-surface-variant)' }}>{record.unit} • {record.type}</p>
                </div>
              </div>
              <span className={`badge ${record.status === 'paid' ? 'badge-paid' : record.status === 'overdue' ? 'badge-urgent' : 'badge-pending'}`}>
                {record.status.toUpperCase()}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 'var(--space-8)' }}>
                <div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--outline)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Amount</span>
                  <p style={{ fontWeight: 700, fontSize: '1.125rem' }}>₹{record.amount.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--outline)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Due Date</span>
                  <p style={{ fontWeight: 500, fontSize: '0.875rem' }}>{record.dueDate}</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {record.status === 'paid' && (
                  <button
                    className="btn-icon primary"
                    onClick={() => generateReceipt(record)}
                    title="Download Receipt"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>receipt</span>
                  </button>
                )}
                {record.status !== 'paid' && (
                  <button
                    className="btn"
                    onClick={() => updateRentStatus(record.id, 'paid')}
                    style={{
                      padding: '0.5rem 1rem', background: '#dcfce7', color: '#15803d',
                      borderRadius: 'var(--radius-lg)', fontWeight: 700, fontSize: '0.75rem',
                      display: 'flex', alignItems: 'center', gap: 4,
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>check</span>
                    Mark as Paid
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

      {/* Add Rent Record Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Rent Record">
        <div className="input-group">
          <label className="input-label">Tenant Name</label>
          <input className="input-field" placeholder="e.g. Rahul Sharma" value={newRecord.tenant} onChange={e => setNewRecord({ ...newRecord, tenant: e.target.value })} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <div className="input-group">
            <label className="input-label">Unit / Room</label>
            <input className="input-field" placeholder="e.g. Room 301" value={newRecord.unit} onChange={e => setNewRecord({ ...newRecord, unit: e.target.value })} />
          </div>
          <div className="input-group">
            <label className="input-label">Room Type</label>
            <select className="select-field" value={newRecord.type} onChange={e => setNewRecord({ ...newRecord, type: e.target.value })}>
              <option>Standard</option>
              <option>Premium</option>
              <option>Studio</option>
              <option>1BHK</option>
              <option>2BHK</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <div className="input-group">
            <label className="input-label">Amount (₹)</label>
            <input className="input-field" type="number" placeholder="e.g. 8500" value={newRecord.amount} onChange={e => setNewRecord({ ...newRecord, amount: e.target.value })} />
          </div>
          <div className="input-group">
            <label className="input-label">Due Date</label>
            <input className="input-field" type="date" value={newRecord.dueDate} onChange={e => setNewRecord({ ...newRecord, dueDate: e.target.value })} />
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleAdd}>Add Record</button>
        </div>
      </Modal>

      {/* Transaction History Modal */}
      <Modal isOpen={showHistory} onClose={() => setShowHistory(false)} title="Transaction History">
        <div style={{ maxHeight: 400, overflowY: 'auto' }}>
          {transactions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--outline)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 48, opacity: 0.3 }}>receipt_long</span>
              <p style={{ marginTop: 'var(--space-2)', fontWeight: 600 }}>No transactions yet</p>
              <p style={{ fontSize: '0.875rem' }}>Transactions appear when you mark rent as paid</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {transactions.map(txn => (
                <div key={txn.id} style={{
                  padding: 'var(--space-4)', background: 'var(--surface-container-low)',
                  borderRadius: 'var(--radius-lg)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <p style={{ fontWeight: 700, fontSize: '0.875rem' }}>{txn.tenant}</p>
                    <span style={{ fontWeight: 700, color: '#16a34a' }}>+₹{txn.amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--outline)' }}>
                      {txn.unit} • {new Date(txn.date).toLocaleDateString('en-IN')}
                    </p>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)', fontFamily: 'monospace' }}>
                      {txn.receiptId}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
