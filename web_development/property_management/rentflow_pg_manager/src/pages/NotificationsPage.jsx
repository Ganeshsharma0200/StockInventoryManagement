import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function NotificationsPage() {
  const {
    notifications, dismissNotification, markAllNotificationsRead,
    smartReminders, setSmartReminders, addToast,
    sendWhatsAppReminder, requestPushPermission, sendPushNotification,
    rentRecords, tenants,
  } = useApp();
  const [pushEnabled, setPushEnabled] = useState('Notification' in window && Notification.permission === 'granted');

  const pendingPayments = rentRecords.filter(r => r.status !== 'paid');

  const handleEnablePush = async () => {
    const granted = await requestPushPermission();
    setPushEnabled(granted);
    if (granted) {
      sendPushNotification('RentFlow Notifications', 'You will now receive rent reminders here!');
    }
  };

  const handleSmartToggle = () => {
    const newState = !smartReminders;
    setSmartReminders(newState);
    addToast(newState ? 'Smart Reminders activated' : 'Smart Reminders paused', 'info');
    if (newState && pushEnabled) {
      sendPushNotification('Smart Reminders ON', 'Auto WhatsApp reminders are now active for overdue payments.');
    }
  };

  const handleWhatsApp = (notification) => {
    // Find tenant info from notification
    const tenantName = notification.title?.split(' ')[0] || 'Tenant';
    const tenant = tenants.find(t => t.name.toLowerCase().includes(tenantName.toLowerCase()));
    const phone = tenant?.phone || '+919876543210';
    const amount = notification.message?.match(/₹([\d,]+)/)?.[1] || '0';
    sendWhatsAppReminder(phone, tenantName, amount.replace(/,/g, ''));
  };

  const handleSendTestReminder = () => {
    if (pushEnabled) {
      sendPushNotification('Rent Reminder', `${pendingPayments.length} payments are pending this month.`);
      addToast('Push notification sent!', 'success');
    } else {
      addToast('Enable push notifications first', 'error');
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: 720 }}>
      {/* Header */}
      <section className="page-header" style={{ gap: '0.5rem' }}>
        <h1 className="page-title">Alerts & Reminders</h1>
        <p className="page-subtitle">
          You have {pendingPayments.length} pending rent payment{pendingPayments.length !== 1 ? 's' : ''} today.
        </p>
      </section>

      {/* Smart Reminders Card */}
      <div className="card" style={{ padding: 'var(--space-6)', marginBottom: 'var(--space-6)', borderRadius: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
          <h3 style={{ fontWeight: 700, fontSize: '1.125rem' }}>Smart Reminders</h3>
          <label className="toggle-switch">
            <input type="checkbox" checked={smartReminders} onChange={handleSmartToggle} />
            <span className="toggle-slider" />
          </label>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--on-surface-variant)', marginBottom: 'var(--space-3)' }}>
          Auto-send WhatsApp when rent is 2 days overdue.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16, color: smartReminders ? '#16a34a' : 'var(--error)' }}>
            {smartReminders ? 'bolt' : 'pause_circle'}
          </span>
          <span style={{
            fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase',
            letterSpacing: '0.08em', color: smartReminders ? '#16a34a' : 'var(--error)',
          }}>
            {smartReminders ? 'Automation Active' : 'Automation Paused'}
          </span>
        </div>
      </div>

      {/* Push Notifications Card */}
      <div className="card" style={{ padding: 'var(--space-6)', marginBottom: 'var(--space-6)', borderRadius: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <div style={{
              width: 40, height: 40, borderRadius: 'var(--radius-full)',
              background: pushEnabled ? '#dcfce7' : '#fef2f2',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span className="material-symbols-outlined" style={{ color: pushEnabled ? '#16a34a' : 'var(--error)', fontSize: 20 }}>
                {pushEnabled ? 'notifications_active' : 'notifications_off'}
              </span>
            </div>
            <div>
              <p style={{ fontWeight: 700, fontSize: '0.875rem' }}>Push Notifications</p>
              <p style={{ fontSize: '0.75rem', color: pushEnabled ? '#16a34a' : 'var(--outline)' }}>
                {pushEnabled ? 'Enabled — you will receive reminders' : 'Disabled — click to enable'}
              </p>
            </div>
          </div>
          {!pushEnabled && (
            <button className="btn" onClick={handleEnablePush} style={{
              padding: '0.5rem 1rem', background: 'var(--primary-container)', color: 'white',
              borderRadius: 'var(--radius-lg)', fontWeight: 700, fontSize: '0.75rem',
            }}>
              Enable
            </button>
          )}
          {pushEnabled && (
            <button className="btn" onClick={handleSendTestReminder} style={{
              padding: '0.5rem 1rem', background: '#eef2ff', color: 'var(--primary-container)',
              borderRadius: 'var(--radius-lg)', fontWeight: 700, fontSize: '0.75rem',
            }}>
              Test
            </button>
          )}
        </div>
      </div>

      {/* Priority Actions Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 'var(--space-4) 0 var(--space-4)' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--outline)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Priority Actions ({notifications.filter(n => !n.read).length})
        </span>
        <button
          style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
          onClick={markAllNotificationsRead}
        >
          Mark all as read
        </button>
      </div>

      {/* Notification Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {notifications.length === 0 && (
          <div style={{ textAlign: 'center', padding: 'var(--space-10)', color: 'var(--outline)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 64, opacity: 0.3 }}>notifications_none</span>
            <p style={{ marginTop: 'var(--space-4)', fontWeight: 600 }}>All caught up!</p>
            <p style={{ fontSize: '0.875rem' }}>No pending notifications</p>
          </div>
        )}
        {notifications.map(notif => (
          <div
            key={notif.id}
            className="card animate-in"
            style={{
              padding: 'var(--space-5)', borderRadius: '1.5rem',
              opacity: notif.read ? 0.6 : 1,
              borderLeft: notif.type === 'urgent' ? '3px solid var(--error)' : notif.type === 'warning' ? '3px solid #f59e0b' : '3px solid var(--outline)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 'var(--radius-full)',
                  background: notif.type === 'urgent' ? 'var(--tertiary-fixed)' : notif.type === 'warning' ? '#fef3c7' : 'var(--surface-container-high)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <span className="material-symbols-outlined" style={{
                    color: notif.type === 'urgent' ? 'var(--tertiary)' : notif.type === 'warning' ? '#d97706' : 'var(--on-surface-variant)',
                    fontSize: 20,
                  }}>
                    {notif.icon}
                  </span>
                </div>
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{notif.title}</h4>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--on-surface-variant)', marginTop: 2 }}>{notif.message}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                <span style={{ fontSize: '0.6875rem', color: 'var(--outline)', fontWeight: 600, textTransform: 'uppercase' }}>
                  {notif.time}
                </span>
                <button
                  className="btn-icon"
                  onClick={() => dismissNotification(notif.id)}
                  title="Dismiss"
                  style={{ width: 28, height: 28 }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
                </button>
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
              {notif.type === 'urgent' && (
                <button
                  onClick={() => handleWhatsApp(notif)}
                  style={{
                    flex: 1, padding: '0.625rem', borderRadius: 'var(--radius-lg)',
                    background: 'var(--primary-container)', color: 'white',
                    border: 'none', cursor: 'pointer', fontWeight: 700,
                    fontSize: '0.8125rem', fontFamily: 'inherit',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>chat</span>
                  Send WhatsApp Reminder
                </button>
              )}
              {notif.type === 'warning' && (
                <>
                  <button style={{
                    flex: 1, padding: '0.625rem', borderRadius: 'var(--radius-lg)',
                    background: 'var(--surface-container)', color: 'var(--on-surface)',
                    border: 'none', cursor: 'pointer', fontWeight: 700,
                    fontSize: '0.8125rem', fontFamily: 'inherit',
                  }}>
                    Review Lease
                  </button>
                  <button
                    onClick={() => dismissNotification(notif.id)}
                    style={{
                      width: 44, height: 44, borderRadius: 'var(--radius-lg)',
                      background: 'var(--surface-container)', display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                      border: 'none', cursor: 'pointer',
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>more_horiz</span>
                  </button>
                </>
              )}
              {notif.type === 'info' && (
                <button style={{
                  flex: 1, padding: '0.625rem', borderRadius: 'var(--radius-lg)',
                  background: 'var(--surface-container)', color: 'var(--on-surface)',
                  border: 'none', cursor: 'pointer', fontWeight: 700,
                  fontSize: '0.8125rem', fontFamily: 'inherit',
                }}>
                  View Details
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Analytics Suggestion */}
      <div className="card" style={{
        padding: 'var(--space-6)', marginTop: 'var(--space-8)',
        borderRadius: '1.5rem', background: '#faf5ff',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
          <span className="material-symbols-outlined" style={{ color: '#7c3aed' }}>analytics</span>
          <h4 style={{ fontWeight: 700, color: '#7c3aed' }}>Smart Insight</h4>
        </div>
        <p style={{ fontSize: '0.875rem', color: '#6b21a8' }}>
          {pendingPayments.length > 0
            ? `${pendingPayments.length} payment${pendingPayments.length > 1 ? 's are' : ' is'} still pending. Consider sending reminders to improve your collection rate.`
            : 'All payments collected! Your collection rate is 100% this month. 🎉'}
        </p>
      </div>
    </div>
  );
}
