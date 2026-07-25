import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

const navItems = [
  { path: '/', label: 'Dashboard', icon: 'dashboard' },
  { path: '/rooms', label: 'Rooms', icon: 'bed' },
  { path: '/tenants', label: 'Tenants', icon: 'group' },
  { path: '/rent', label: 'Payments', icon: 'payments' },
  { path: '/notifications', label: 'Alerts', icon: 'notifications' },
  { path: '/settings', label: 'Settings', icon: 'settings' },
];

const bottomNavItems = [
  { path: '/', label: 'Home', icon: 'home' },
  { path: '/rooms', label: 'Rooms', icon: 'meeting_room' },
  { path: '/tenants', label: 'Tenants', icon: 'person' },
  { path: '/rent', label: 'Pay', icon: 'payments' },
  { path: '/notifications', label: 'Alerts', icon: 'notifications' },
];

export default function Layout({ children }) {
  const { logout, profile, stats, storageMode } = useApp();
  const navigate = useNavigate();
  const unread = stats.unreadNotifications || 0;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>RentFlow</h1>
        </div>

        <div className="sidebar-profile">
          <div className="sidebar-profile-avatar">
            <span className="material-symbols-outlined filled" style={{ color: 'var(--on-primary)', fontSize: 28 }}>account_circle</span>
          </div>
          <div className="sidebar-profile-info">
            <h3>{profile.name}</h3>
            <p style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span className="material-symbols-outlined" style={{
                fontSize: 12, color: storageMode === 'cloud' ? '#16a34a' : '#a16207'
              }}>
                {storageMode === 'cloud' ? 'cloud_done' : 'smartphone'}
              </span>
              {storageMode === 'cloud' ? 'Cloud' : 'Local'} Mode
            </p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span>{item.label}</span>
              {item.path === '/notifications' && unread > 0 && (
                <span style={{
                  marginLeft: 'auto', background: 'var(--error)', color: 'white',
                  fontSize: 11, fontWeight: 800, borderRadius: '50%',
                  width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {unread}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-logout">
          <button onClick={handleLogout}>
            <span className="material-symbols-outlined">logout</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="mobile-header">
        <div className="mobile-header-left">
          <span className="material-symbols-outlined" style={{ color: 'var(--primary-container)' }}>apartment</span>
          <span className="mobile-header-logo">RentFlow</span>
        </div>
        <div className="mobile-header-right">
          <NavLink to="/notifications" style={{ position: 'relative', textDecoration: 'none' }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--on-surface-variant)' }}>notifications</span>
            {unread > 0 && (
              <span style={{
                position: 'absolute', top: -4, right: -4,
                background: 'var(--error)', color: 'white',
                fontSize: 9, fontWeight: 800, borderRadius: '50%',
                width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {unread}
              </span>
            )}
          </NavLink>
          <div className="header-avatar">
            <span className="material-symbols-outlined filled" style={{ fontSize: 24 }}>account_circle</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="bottom-nav">
        {bottomNavItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
          >
            <span style={{ position: 'relative' }}>
              <span className="material-symbols-outlined">{item.icon}</span>
              {item.path === '/notifications' && unread > 0 && (
                <span style={{
                  position: 'absolute', top: -4, right: -6,
                  background: 'var(--error)', color: 'white',
                  fontSize: 8, fontWeight: 800, borderRadius: '50%',
                  width: 14, height: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {unread}
                </span>
              )}
            </span>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
