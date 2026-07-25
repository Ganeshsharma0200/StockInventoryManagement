import { useApp } from '../context/AppContext.jsx';

const barData = [
  { month: 'Jan', height: 50, value: '₹2.1L' },
  { month: 'Feb', height: 66, value: '₹2.8L' },
  { month: 'Mar', height: 75, value: '₹3.2L' },
  { month: 'Apr', height: 100, value: '₹4.2L' },
  { month: 'May', height: 83, value: '₹3.5L' },
  { month: 'Jun', height: 60, value: '₹2.5L' },
];

function generatePDF(stats, rentRecords, tenants, rooms, profile) {
  const date = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
  const month = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long' });

  const paidRecords = rentRecords.filter(r => r.status === 'paid');
  const pendingRecords = rentRecords.filter(r => r.status !== 'paid');
  const totalCollected = paidRecords.reduce((s, r) => s + r.amount, 0);
  const totalOutstanding = pendingRecords.reduce((s, r) => s + r.amount, 0);

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>RentFlow Monthly Report - ${month}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #191c1d; line-height: 1.6; padding: 40px; }
    .header { text-align: center; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 3px solid #4f46e5; }
    .header h1 { font-size: 28px; color: #3525cd; letter-spacing: -0.5px; }
    .header p { color: #777; font-size: 14px; margin-top: 4px; }
    .meta { display: flex; justify-content: space-between; margin-bottom: 30px; font-size: 13px; color: #555; }
    .section { margin-bottom: 30px; }
    .section h2 { font-size: 18px; font-weight: 700; color: #3525cd; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #e5e7eb; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 30px; }
    .stat-box { background: #f8f9fa; padding: 16px; border-radius: 12px; text-align: center; }
    .stat-box .label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #777; margin-bottom: 4px; }
    .stat-box .value { font-size: 24px; font-weight: 800; color: #191c1d; }
    .stat-box .value.green { color: #16a34a; }
    .stat-box .value.red { color: #dc2626; }
    .stat-box .value.indigo { color: #4f46e5; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #f1f5f9; padding: 10px 12px; text-align: left; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; font-size: 11px; color: #555; }
    td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 99px; font-size: 10px; font-weight: 700; text-transform: uppercase; }
    .badge-paid { background: #dcfce7; color: #15803d; }
    .badge-pending { background: #fef2f2; color: #dc2626; }
    .badge-overdue { background: #fef2f2; color: #991b1b; }
    .badge-occupied { background: #dcfce7; color: #15803d; }
    .badge-vacant { background: #fef2f2; color: #dc2626; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #999; }
    @media print { body { padding: 20px; } .stats-grid { grid-template-columns: repeat(4, 1fr); } }
  </style>
</head>
<body>
  <div class="header">
    <h1>🏠 RentFlow Monthly Report</h1>
    <p>Property Management Statement • Generated on ${date}</p>
  </div>

  <div class="meta">
    <div><strong>Manager:</strong> ${profile.name}</div>
    <div><strong>Email:</strong> ${profile.email}</div>
    <div><strong>Period:</strong> ${month}</div>
  </div>

  <div class="stats-grid">
    <div class="stat-box">
      <div class="label">Total Rooms</div>
      <div class="value">${stats.totalRooms}</div>
    </div>
    <div class="stat-box">
      <div class="label">Occupied</div>
      <div class="value indigo">${stats.occupiedRooms}</div>
    </div>
    <div class="stat-box">
      <div class="label">Collected</div>
      <div class="value green">₹${totalCollected.toLocaleString('en-IN')}</div>
    </div>
    <div class="stat-box">
      <div class="label">Outstanding</div>
      <div class="value red">₹${totalOutstanding.toLocaleString('en-IN')}</div>
    </div>
  </div>

  <div class="section">
    <h2>Rent Collection Summary</h2>
    <table>
      <thead>
        <tr>
          <th>Tenant</th>
          <th>Unit</th>
          <th>Type</th>
          <th>Amount</th>
          <th>Due Date</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${rentRecords.map(r => `
        <tr>
          <td><strong>${r.tenant}</strong></td>
          <td>${r.unit}</td>
          <td>${r.type}</td>
          <td>₹${r.amount.toLocaleString('en-IN')}</td>
          <td>${r.dueDate}</td>
          <td><span class="badge badge-${r.status}">${r.status.toUpperCase()}</span></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2>Room Occupancy</h2>
    <table>
      <thead>
        <tr>
          <th>Room</th>
          <th>Floor</th>
          <th>Status</th>
          <th>Tenant</th>
          <th>Rent</th>
        </tr>
      </thead>
      <tbody>
        ${rooms.map(r => `
        <tr>
          <td><strong>${r.number}</strong></td>
          <td>${r.floor}</td>
          <td><span class="badge badge-${r.status === 'vacant' ? 'vacant' : 'occupied'}">${r.status.toUpperCase()}</span></td>
          <td>${r.tenant || '—'}</td>
          <td>₹${r.rent.toLocaleString('en-IN')}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2>Tenant Directory</h2>
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Room</th>
          <th>Type</th>
          <th>Rent</th>
          <th>Payment</th>
          <th>Contact</th>
        </tr>
      </thead>
      <tbody>
        ${tenants.map(t => `
        <tr>
          <td><strong>${t.name}</strong></td>
          <td>${t.room}</td>
          <td>${t.roomType}</td>
          <td>₹${t.rent.toLocaleString('en-IN')}</td>
          <td><span class="badge badge-${t.status === 'paid' ? 'paid' : 'pending'}">${t.status.toUpperCase()}</span></td>
          <td>${t.phone || t.email || '—'}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>

  <div class="footer">
    <p>Generated by <strong>RentFlow</strong> — The Curated Habitat for PG Management</p>
    <p>This is an auto-generated report. For queries, contact ${profile.email}</p>
  </div>
</body>
</html>`;

  const printWindow = window.open('', '_blank');
  printWindow.document.write(html);
  printWindow.document.close();
  setTimeout(() => { printWindow.print(); }, 500);
}

export default function Dashboard() {
  const { stats, activities, rentRecords, tenants, rooms, profile, addToast } = useApp();

  const handleDownloadPDF = () => {
    generatePDF(stats, rentRecords, tenants, rooms, profile);
    addToast('Report generated — use Print > Save as PDF', 'success');
  };

  return (
    <div className="page-container">
      {/* Page Header */}
      <section className="page-header" style={{ gap: '0.5rem' }}>
        <h1 className="page-title">Dashboard Overview</h1>
        <p className="page-subtitle">Welcome back, RentFlow Admin. Here is your property status.</p>
      </section>

      {/* Stats Cards */}
      <section className="stats-grid" style={{ marginBottom: 'var(--space-10)' }}>
        {/* Total Tenants */}
        <div className="stat-card animate-in stagger-1">
          <div className="stat-card-header">
            <div className="stat-card-icon" style={{ background: 'var(--primary-fixed)', color: 'var(--primary)' }}>
              <span className="material-symbols-outlined">group</span>
            </div>
            <span className="stat-card-badge" style={{ background: 'rgba(226,223,255,0.3)', color: 'var(--primary)' }}>+12%</span>
          </div>
          <div>
            <p className="stat-card-label">Total Tenants</p>
            <p className="stat-card-value">{stats.totalTenants}</p>
          </div>
        </div>

        {/* Total Rooms */}
        <div className="stat-card animate-in stagger-2">
          <div className="stat-card-header">
            <div className="stat-card-icon" style={{ background: 'var(--surface-container-highest)', color: 'var(--on-surface-variant)' }}>
              <span className="material-symbols-outlined">bed</span>
            </div>
            <span className="stat-card-badge" style={{ background: 'rgba(225,227,228,0.5)', color: 'var(--on-surface-variant)' }}>
              {Math.round((stats.occupiedRooms / stats.totalRooms) * 100)}% full
            </span>
          </div>
          <div>
            <p className="stat-card-label">Total Rooms</p>
            <p className="stat-card-value">{stats.totalRooms}</p>
          </div>
        </div>

        {/* Pending Rent */}
        <div className="stat-card animate-in stagger-3" style={{ borderLeft: '4px solid var(--error)' }}>
          <div className="stat-card-header">
            <div className="stat-card-icon" style={{ background: 'var(--error-container)', color: 'var(--on-error-container)' }}>
              <span className="material-symbols-outlined">pending_actions</span>
            </div>
            <span className="badge badge-urgent">Urgent</span>
          </div>
          <div>
            <p className="stat-card-label">Pending Rent</p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
              <span style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--error)' }}>₹</span>
              <p className="stat-card-value" style={{ color: 'var(--error)' }}>
                {stats.pendingRent.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        {/* Monthly Income */}
        <div className="stat-card animate-in stagger-4" style={{ borderLeft: '4px solid #22c55e' }}>
          <div className="stat-card-header">
            <div className="stat-card-icon" style={{ background: '#dcfce7', color: '#15803d' }}>
              <span className="material-symbols-outlined">payments</span>
            </div>
            <span className="stat-card-badge" style={{ background: '#dcfce7', color: '#15803d' }}>Target reached</span>
          </div>
          <div>
            <p className="stat-card-label">Monthly Income</p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, color: '#16a34a' }}>
              <span style={{ fontSize: '1.125rem', fontWeight: 700 }}>₹</span>
              <p className="stat-card-value">{(stats.monthlyIncome / 100000).toFixed(1)}L</p>
            </div>
          </div>
        </div>
      </section>

      {/* Charts + Sidebar */}
      <section className="two-col-grid">
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Revenue Chart */}
          <div className="card card-lg">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Monthly Rent Revenue</h3>
              <span className="badge badge-info" style={{ borderRadius: 'var(--radius-full)', padding: '6px 12px' }}>Current Year</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: 192, gap: '1rem', padding: '0 0.5rem' }}>
              {barData.map((bar, i) => (
                <div
                  key={bar.month}
                  style={{
                    width: '100%',
                    height: `${bar.height}%`,
                    background: i === 3 ? 'var(--primary-container)' : 'var(--surface-container)',
                    borderRadius: '0.5rem 0.5rem 0 0',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                  }}
                  className="chart-bar"
                  title={bar.value}
                />
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', padding: '0 0.5rem' }}>
              {barData.map(bar => (
                <span key={bar.month} style={{
                  fontSize: 10, fontWeight: 700, color: 'var(--on-surface-variant)',
                  textTransform: 'uppercase', letterSpacing: '0.1em'
                }}>
                  {bar.month}
                </span>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card card-lg">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Recent Activity</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {activities.map(activity => (
                <div
                  key={activity.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '1rem',
                    padding: '1rem', borderRadius: 'var(--radius-lg)',
                    background: 'rgba(243,244,245,0.5)',
                    transition: 'background 0.2s ease',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{
                    width: 48, height: 48, borderRadius: 'var(--radius-full)',
                    background: activity.type === 'onboarding' ? '#e0e7ff' : '#e2e8f0',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: activity.type === 'onboarding' ? 'var(--primary-container)' : 'var(--on-surface-variant)',
                    overflow: 'hidden', flexShrink: 0,
                  }}>
                    {activity.type === 'onboarding' ? (
                      <span className="material-symbols-outlined">person_add</span>
                    ) : (
                      <span style={{ fontWeight: 700, fontSize: 14 }}>
                        {activity.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                      </span>
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.875rem' }}>
                      <strong>{activity.name}</strong>{' '}
                      <span style={{ color: 'var(--on-surface-variant)' }}>{activity.action}</span>
                    </p>
                    <p style={{ fontSize: 11, color: 'var(--on-surface-variant)', fontWeight: 500, marginTop: 4 }}>
                      {activity.time}
                    </p>
                  </div>
                  {activity.amount && (
                    <div style={{ textAlign: 'right' }}>
                      <p style={{
                        fontSize: '0.875rem', fontWeight: 700,
                        color: activity.status === 'success' ? '#16a34a' : 'var(--error)'
                      }}>
                        {activity.amount}
                      </p>
                      <span className={`badge ${activity.status === 'success' ? 'badge-success' : 'badge-pending'}`}
                        style={{ fontSize: 10 }}>
                        {activity.status === 'success' ? 'SUCCESS' : 'PENDING'}
                      </span>
                    </div>
                  )}
                  {activity.type === 'onboarding' && (
                    <span className="material-symbols-outlined" style={{ color: 'var(--on-surface-variant)' }}>chevron_right</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {/* Payment Status Donut */}
          <div className="card card-lg">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '2rem' }}>Payment Status</h3>
            <div style={{ position: 'relative', width: 192, height: 192, margin: '0 auto' }}>
              <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                <circle cx="18" cy="18" r="16" fill="none" stroke="#f1f5f9" strokeWidth="4" />
                <circle cx="18" cy="18" r="16" fill="none" stroke="var(--primary-container)" strokeWidth="4"
                  strokeDasharray="75, 100" />
                <circle cx="18" cy="18" r="16" fill="none" stroke="#22c55e" strokeWidth="4"
                  strokeDasharray="15, 100" strokeDashoffset="-75" />
              </svg>
              <div style={{
                position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center'
              }}>
                <span style={{ fontSize: '1.875rem', fontWeight: 900 }}>92%</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--on-surface-variant)', textTransform: 'uppercase' }}>
                  Collection
                </span>
              </div>
            </div>
            <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { color: 'var(--primary-container)', label: 'Paid Early', value: '75%' },
                { color: '#22c55e', label: 'On Time', value: '17%' },
                { color: 'var(--error)', label: 'Overdue', value: '8%' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: 12, height: 12, borderRadius: 'var(--radius-full)', background: item.color }} />
                    <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--on-surface-variant)' }}>{item.label}</span>
                  </div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Card */}
          <div style={{
            background: 'var(--primary-container)', padding: '1.5rem',
            borderRadius: 'var(--radius-xl)', color: 'white',
            boxShadow: 'var(--shadow-xl)', position: 'relative', overflow: 'hidden'
          }}>
            <div style={{ position: 'relative', zIndex: 10 }}>
              <h4 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem' }}>Need a Report?</h4>
              <p style={{ fontSize: '0.875rem', opacity: 0.8, marginBottom: '1.5rem' }}>
                Generate your tax-ready monthly statement in one click.
              </p>
              <button
                onClick={handleDownloadPDF}
                style={{
                  background: 'white', color: 'var(--primary-container)',
                  padding: '0.75rem', borderRadius: 'var(--radius-lg)',
                  fontSize: '0.875rem', fontWeight: 700, width: '100%',
                  border: 'none', cursor: 'pointer',
                  transition: 'transform 0.15s ease',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>picture_as_pdf</span>
                Download PDF Report
              </button>
            </div>
            <span className="material-symbols-outlined" style={{
              position: 'absolute', right: -16, bottom: -16,
              fontSize: 144, opacity: 0.1
            }}>analytics</span>
          </div>
        </div>
      </section>
    </div>
  );
}
