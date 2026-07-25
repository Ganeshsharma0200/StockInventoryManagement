import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { isFirebaseEnabled, auth, db } from '../firebase.js';

// Firebase imports (only used when Firebase is enabled)
let createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile;
let collection, doc, setDoc, getDocs, deleteDoc, updateDoc, onSnapshot, query, where, serverTimestamp;

if (isFirebaseEnabled) {
  import('firebase/auth').then(mod => {
    createUserWithEmailAndPassword = mod.createUserWithEmailAndPassword;
    signInWithEmailAndPassword = mod.signInWithEmailAndPassword;
    signOut = mod.signOut;
    onAuthStateChanged = mod.onAuthStateChanged;
    updateProfile = mod.updateProfile;
  });
  import('firebase/firestore').then(mod => {
    collection = mod.collection;
    doc = mod.doc;
    setDoc = mod.setDoc;
    getDocs = mod.getDocs;
    deleteDoc = mod.deleteDoc;
    updateDoc = mod.updateDoc;
    onSnapshot = mod.onSnapshot;
    query = mod.query;
    where = mod.where;
    serverTimestamp = mod.serverTimestamp;
  });
}

const AppContext = createContext();
const DATA_VERSION = 'v4';

// ============================================
// DEFAULT DATA
// ============================================
const initialRooms = [
  { id: 1, number: '101', floor: 'Floor 1', status: 'occupied', tenant: 'Arjun Kapoor', initials: 'AK', since: 'Oct 2023', rent: 8500 },
  { id: 2, number: '102', floor: 'Floor 1', status: 'vacant', tenant: null, initials: '', since: '', rent: 7000 },
  { id: 3, number: '103', floor: 'Floor 1', status: 'occupied', tenant: 'Priya Rai', initials: 'PR', since: 'Jan 2024', rent: 9000 },
  { id: 4, number: '201', floor: 'Floor 2', status: 'vacant', tenant: null, initials: '', since: '', rent: 8000, note: 'Under Maintenance' },
  { id: 5, number: '202', floor: 'Floor 2', status: 'occupied', tenant: 'Sanya Malhotra', initials: 'SM', since: 'Dec 2023', rent: 8500 },
  { id: 6, number: '203', floor: 'Floor 2', status: 'expiring', tenant: 'Rohan Verma', initials: 'RV', since: 'Mar 2023', rent: 8500, note: 'Leaves in 3 days' },
  { id: 7, number: '204', floor: 'Floor 2', status: 'occupied', tenant: 'Rahul Sharma', initials: 'RS', since: 'Aug 2023', rent: 5000 },
  { id: 8, number: '301', floor: 'Floor 3', status: 'occupied', tenant: 'Alex Miller', initials: 'AM', since: 'Jun 2023', rent: 7500 },
  { id: 9, number: '302', floor: 'Floor 3', status: 'vacant', tenant: null, initials: '', since: '', rent: 7000 },
  { id: 10, number: '303', floor: 'Floor 3', status: 'occupied', tenant: 'Neha Gupta', initials: 'NG', since: 'Nov 2023', rent: 8000 },
];

const initialTenants = [
  { id: 1, name: 'Alex Miller', initials: 'AM', room: '302', roomType: 'Standard Studio', rent: 1200, status: 'paid', phone: '+91 98765 43210', email: 'alex@email.com', color: 'indigo' },
  { id: 2, name: 'Sarah Koenig', initials: 'SK', room: '105', roomType: 'Premium Suite', rent: 1850, status: 'unpaid', phone: '+91 87654 32109', email: 'sarah@email.com', color: 'orange' },
  { id: 3, name: 'James Wilson', initials: 'JW', room: '412', roomType: 'Shared Deck', rent: 950, status: 'paid', phone: '+91 76543 21098', email: 'james@email.com', color: 'teal' },
  { id: 4, name: 'Priya Rai', initials: 'PR', room: '103', roomType: 'Deluxe Room', rent: 9000, status: 'paid', phone: '+91 65432 10987', email: 'priya@email.com', color: 'purple' },
  { id: 5, name: 'Rohan Verma', initials: 'RV', room: '203', roomType: 'Standard Room', rent: 8500, status: 'unpaid', phone: '+91 54321 09876', email: 'rohan@email.com', color: 'red' },
  { id: 6, name: 'Arjun Kapoor', initials: 'AK', room: '101', roomType: 'Standard Room', rent: 8500, status: 'paid', phone: '+91 43210 98765', email: 'arjun@email.com', color: 'blue' },
];

const initialRentRecords = [
  { id: 1, tenant: 'Sarah Jenkins', unit: 'Room 402', type: '2BHK', amount: 2400, dueDate: 'Oct 01, 2023', status: 'paid', paidAt: '2023-10-01T10:30:00Z' },
  { id: 2, tenant: 'Marcus Thorne', unit: 'Room 108', type: 'Studio', amount: 1850, dueDate: 'Oct 05, 2023', status: 'pending', paidAt: null },
  { id: 3, tenant: 'Elena Rodriguez', unit: 'Room 315', type: '1BHK', amount: 2100, dueDate: 'Oct 02, 2023', status: 'paid', paidAt: '2023-10-02T14:15:00Z' },
  { id: 4, tenant: 'David Kim', unit: 'Room 501', type: 'Penthouse', amount: 5500, dueDate: 'Sep 30, 2023', status: 'overdue', paidAt: null },
  { id: 5, tenant: 'Rahul Sharma', unit: 'Room 204', type: 'Standard', amount: 5000, dueDate: 'Oct 01, 2023', status: 'paid', paidAt: '2023-10-01T08:45:00Z' },
  { id: 6, tenant: 'Aman Verma', unit: 'Room 102', type: 'Standard', amount: 6500, dueDate: 'Oct 03, 2023', status: 'pending', paidAt: null },
];

const initialNotifications = [
  { id: 1, type: 'urgent', title: 'Aman rent pending', message: 'Room 402 • ₹18,500 due since Oct 5th.', time: '2h ago', icon: 'error', iconBg: 'tertiary', read: false },
  { id: 2, type: 'warning', title: 'Lease Expiring', message: "Priya Sharma's lease for Room 108 expires in 15 days.", time: '5h ago', icon: 'schedule', iconBg: 'secondary', read: false },
  { id: 3, type: 'info', title: 'Maintenance Update', message: 'Plumbing fix marked as complete for Room 203.', time: 'Yesterday', icon: 'receipt_long', iconBg: 'neutral', read: true },
];

const initialActivities = [
  { id: 1, name: 'Rahul Sharma', action: 'paid rent for Room 204', time: '2 hours ago', amount: '+₹5,000', status: 'success', type: 'payment' },
  { id: 2, name: "Aman Verma's", action: 'rent is overdue for Room 102', time: '5 hours ago', amount: '₹6,500', status: 'pending', type: 'overdue' },
  { id: 3, name: 'New Tenant Onboarding', action: 'added to Room 405', time: 'Yesterday', amount: '', status: '', type: 'onboarding' },
];

// ============================================
// FORM VALIDATORS
// ============================================
export const validators = {
  email: (value) => {
    if (!value) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Invalid email format';
    return '';
  },
  password: (value) => {
    if (!value) return 'Password is required';
    if (value.length < 6) return 'Password must be at least 6 characters';
    return '';
  },
  name: (value) => {
    if (!value || !value.trim()) return 'Name is required';
    if (value.trim().length < 2) return 'Name must be at least 2 characters';
    return '';
  },
  phone: (value) => {
    if (!value) return ''; // optional
    if (!/^[+]?[\d\s-]{8,15}$/.test(value.replace(/\s/g, ''))) return 'Invalid phone number';
    return '';
  },
  required: (value) => {
    if (!value && value !== 0) return 'This field is required';
    return '';
  },
  rent: (value) => {
    if (!value) return 'Rent amount is required';
    if (isNaN(value) || Number(value) <= 0) return 'Enter a valid amount';
    return '';
  },
};

// ============================================
// PROVIDER
// ============================================
export function AppProvider({ children }) {
  // Version check → force refresh old data
  const storedVersion = localStorage.getItem('rentflow_version');
  if (storedVersion !== DATA_VERSION) {
    localStorage.removeItem('rentflow_rooms');
    localStorage.removeItem('rentflow_tenants');
    localStorage.removeItem('rentflow_rent');
    localStorage.removeItem('rentflow_transactions');
    localStorage.setItem('rentflow_version', DATA_VERSION);
  }

  // ---- Auth State ----
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('rentflow_auth') === 'true');
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('rentflow_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [authLoading, setAuthLoading] = useState(isFirebaseEnabled);
  const [authError, setAuthError] = useState('');

  // ---- Registered Users (localStorage auth) ----
  const [registeredUsers, setRegisteredUsers] = useState(() => {
    const saved = localStorage.getItem('rentflow_users');
    return saved ? JSON.parse(saved) : [
      { email: 'admin@rentflow.com', password: 'password123', name: 'Alex Thorne' },
      { email: 'demo@rentflow.com', password: 'demo123', name: 'Demo User' },
    ];
  });

  // ---- Data State ----
  const [rooms, setRooms] = useState(() => {
    const saved = localStorage.getItem('rentflow_rooms');
    return saved ? JSON.parse(saved) : initialRooms;
  });
  const [tenants, setTenants] = useState(() => {
    const saved = localStorage.getItem('rentflow_tenants');
    return saved ? JSON.parse(saved) : initialTenants;
  });
  const [rentRecords, setRentRecords] = useState(() => {
    const saved = localStorage.getItem('rentflow_rent');
    return saved ? JSON.parse(saved) : initialRentRecords;
  });
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('rentflow_transactions');
    return saved ? JSON.parse(saved) : [];
  });
  const [notifications, setNotifications] = useState(initialNotifications);
  const [activities, setActivities] = useState(initialActivities);
  const [toasts, setToasts] = useState([]);
  const [smartReminders, setSmartReminders] = useState(true);
  const [appLoading, setAppLoading] = useState(true);

  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('rentflow_profile');
    return saved ? JSON.parse(saved) : {
      name: 'Alex Thorne',
      email: 'alex.thorne@example.com',
      phone: '+91 98765 43210',
      plan: 'Premium Partner',
      planPrice: 49,
    };
  });

  // ---- Firebase Auth Listener ----
  useEffect(() => {
    if (isFirebaseEnabled && auth) {
      const unsubscribe = onAuthStateChanged?.(auth, (user) => {
        if (user) {
          setCurrentUser({ uid: user.uid, email: user.email, name: user.displayName || user.email });
          setIsAuthenticated(true);
        } else {
          setCurrentUser(null);
          setIsAuthenticated(false);
        }
        setAuthLoading(false);
      });
      return () => unsubscribe?.();
    } else {
      setAuthLoading(false);
    }
  }, []);

  // ---- Simulate loading ----
  useEffect(() => {
    const timer = setTimeout(() => setAppLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  // ---- Persist to localStorage ----
  useEffect(() => { localStorage.setItem('rentflow_rooms', JSON.stringify(rooms)); }, [rooms]);
  useEffect(() => { localStorage.setItem('rentflow_tenants', JSON.stringify(tenants)); }, [tenants]);
  useEffect(() => { localStorage.setItem('rentflow_rent', JSON.stringify(rentRecords)); }, [rentRecords]);
  useEffect(() => { localStorage.setItem('rentflow_transactions', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('rentflow_auth', isAuthenticated.toString()); }, [isAuthenticated]);
  useEffect(() => { localStorage.setItem('rentflow_users', JSON.stringify(registeredUsers)); }, [registeredUsers]);
  useEffect(() => { localStorage.setItem('rentflow_profile', JSON.stringify(profile)); }, [profile]);
  useEffect(() => {
    if (currentUser) localStorage.setItem('rentflow_user', JSON.stringify(currentUser));
  }, [currentUser]);

  // ============================================
  // TOAST SYSTEM
  // ============================================
  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  // ============================================
  // AUTH — Login / Signup / Logout
  // ============================================
  const login = async (email, password) => {
    setAuthError('');
    const emailErr = validators.email(email);
    const passErr = validators.password(password);
    if (emailErr) { setAuthError(emailErr); return false; }
    if (passErr) { setAuthError(passErr); return false; }

    if (isFirebaseEnabled && auth) {
      try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        setCurrentUser({ uid: result.user.uid, email: result.user.email, name: result.user.displayName || email });
        setIsAuthenticated(true);
        addToast('Welcome back to RentFlow!', 'success');
        return true;
      } catch (err) {
        const msg = err.code === 'auth/user-not-found' ? 'No account found with this email'
          : err.code === 'auth/wrong-password' ? 'Incorrect password'
          : err.code === 'auth/invalid-credential' ? 'Invalid email or password'
          : 'Login failed. Please try again.';
        setAuthError(msg);
        return false;
      }
    } else {
      // localStorage auth
      const user = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (!user) { setAuthError('No account found. Please sign up first.'); return false; }
      if (user.password !== password) { setAuthError('Incorrect password'); return false; }
      setCurrentUser({ email: user.email, name: user.name });
      setProfile(prev => ({ ...prev, name: user.name, email: user.email }));
      setIsAuthenticated(true);
      addToast(`Welcome back, ${user.name}!`, 'success');
      return true;
    }
  };

  const signup = async (name, email, password) => {
    setAuthError('');
    const nameErr = validators.name(name);
    const emailErr = validators.email(email);
    const passErr = validators.password(password);
    if (nameErr) { setAuthError(nameErr); return false; }
    if (emailErr) { setAuthError(emailErr); return false; }
    if (passErr) { setAuthError(passErr); return false; }

    if (isFirebaseEnabled && auth) {
      try {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(result.user, { displayName: name });
        setCurrentUser({ uid: result.user.uid, email, name });
        setIsAuthenticated(true);
        addToast('Account created! Welcome to RentFlow!', 'success');
        return true;
      } catch (err) {
        const msg = err.code === 'auth/email-already-in-use' ? 'An account with this email already exists'
          : err.code === 'auth/weak-password' ? 'Password should be at least 6 characters'
          : 'Signup failed. Please try again.';
        setAuthError(msg);
        return false;
      }
    } else {
      // localStorage signup
      const exists = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (exists) { setAuthError('An account with this email already exists'); return false; }
      const newUser = { email, password, name };
      setRegisteredUsers(prev => [...prev, newUser]);
      setCurrentUser({ email, name });
      setProfile(prev => ({ ...prev, name, email }));
      setIsAuthenticated(true);
      addToast(`Account created! Welcome, ${name}!`, 'success');
      return true;
    }
  };

  const logout = async () => {
    if (isFirebaseEnabled && auth) {
      try { await signOut(auth); } catch (e) { console.error(e); }
    }
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem('rentflow_user');
    addToast('Logged out successfully', 'info');
  };

  // ============================================
  // ROOM CRUD
  // ============================================
  const addRoom = (room) => {
    const newRoom = { ...room, id: Date.now() };
    setRooms(prev => [...prev, newRoom]);
    addActivity(`Room ${room.number}`, 'added to the property', 'onboarding');
    addToast(`Room ${room.number} added successfully`, 'success');
  };

  const updateRoom = (id, updates) => {
    setRooms(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
    addToast('Room updated successfully', 'success');
  };

  const deleteRoom = (id) => {
    const room = rooms.find(r => r.id === id);
    setRooms(prev => prev.filter(r => r.id !== id));
    if (room) addActivity(`Room ${room.number}`, 'was removed from property', 'removal');
    addToast('Room removed', 'info');
  };

  // ============================================
  // TENANT CRUD
  // ============================================
  const addTenant = (tenant) => {
    const colors = ['indigo', 'orange', 'teal', 'purple', 'red', 'blue', 'green', 'pink'];
    const newTenant = {
      ...tenant,
      id: Date.now(),
      initials: tenant.name.split(' ').map(n => n[0]).join('').toUpperCase(),
      color: colors[Math.floor(Math.random() * colors.length)],
    };
    setTenants(prev => [...prev, newTenant]);
    addActivity(tenant.name, `onboarded to Room ${tenant.room}`, 'onboarding');
    addToast(`${tenant.name} added as tenant`, 'success');
  };

  const updateTenant = (id, updates) => {
    setTenants(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    addToast('Tenant updated successfully', 'success');
  };

  const deleteTenant = (id) => {
    const tenant = tenants.find(t => t.id === id);
    setTenants(prev => prev.filter(t => t.id !== id));
    if (tenant) {
      addActivity(tenant.name, `removed from Room ${tenant.room}`, 'removal');
      addToast(`${tenant.name} removed`, 'info');
    }
  };

  // ============================================
  // RENT RECORDS + TRANSACTIONS
  // ============================================
  const addRentRecord = (record) => {
    const newRecord = { ...record, id: Date.now(), paidAt: null };
    setRentRecords(prev => [...prev, newRecord]);
    addToast('Rent record added', 'success');
  };

  const updateRentStatus = (id, status) => {
    const now = new Date().toISOString();
    setRentRecords(prev => prev.map(r => r.id === id ? { ...r, status, paidAt: status === 'paid' ? now : null } : r));

    // Record transaction
    const record = rentRecords.find(r => r.id === id);
    if (record && status === 'paid') {
      const txn = {
        id: Date.now(),
        type: 'rent_payment',
        tenant: record.tenant,
        unit: record.unit,
        amount: record.amount,
        date: now,
        method: 'Manual',
        receiptId: `RF-${Date.now().toString(36).toUpperCase()}`,
        status: 'completed',
      };
      setTransactions(prev => [txn, ...prev]);
      addActivity(record.tenant, `paid ₹${record.amount.toLocaleString('en-IN')} for ${record.unit}`, 'payment');
    }
    addToast(`Payment marked as ${status}`, 'success');
  };

  // ============================================
  // NOTIFICATIONS
  // ============================================
  const dismissNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    addToast('All notifications marked as read', 'info');
  };

  const addNotification = (notification) => {
    setNotifications(prev => [{ ...notification, id: Date.now(), read: false }, ...prev]);
  };

  // Send WhatsApp (opens wa.me link)
  const sendWhatsAppReminder = (phone, tenantName, amount) => {
    const cleanPhone = (phone || '919876543210').replace(/[^0-9]/g, '');
    const message = encodeURIComponent(
      `Hi ${tenantName},\n\nThis is a friendly reminder from RentFlow that your rent payment of ₹${amount?.toLocaleString('en-IN') || '0'} is pending.\n\nPlease make the payment at your earliest convenience.\n\nThank you,\nRentFlow Management`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
    addToast(`WhatsApp opened for ${tenantName}`, 'success');
    addActivity('WhatsApp Reminder', `sent to ${tenantName}`, 'notification');
  };

  // Request push notification permission
  const requestPushPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        addToast('Push notifications enabled!', 'success');
        return true;
      }
      addToast('Notification permission denied', 'error');
    }
    return false;
  };

  // Send local push notification
  const sendPushNotification = (title, body) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png' });
    }
  };

  // ============================================
  // ACTIVITY LOG
  // ============================================
  const addActivity = (name, action, type) => {
    const newActivity = {
      id: Date.now(),
      name,
      action,
      time: 'Just now',
      amount: '',
      status: type === 'payment' ? 'success' : '',
      type,
    };
    setActivities(prev => [newActivity, ...prev.slice(0, 9)]);
  };

  // ============================================
  // RECEIPT GENERATION
  // ============================================
  const generateReceipt = (record) => {
    const txn = transactions.find(t => t.tenant === record.tenant && t.amount === record.amount) || {};
    const date = record.paidAt ? new Date(record.paidAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
      : new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Payment Receipt - ${txn.receiptId || 'RF-XXXXX'}</title>
    <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Segoe UI',Arial,sans-serif;color:#191c1d;padding:40px;max-width:600px;margin:0 auto}
    .header{text-align:center;padding:24px 0;border-bottom:2px solid #4f46e5;margin-bottom:24px}.header h1{color:#4f46e5;font-size:24px}
    .receipt-id{font-size:12px;color:#777;margin-top:4px}.badge{display:inline-block;padding:4px 12px;border-radius:99px;font-size:12px;font-weight:700;background:#dcfce7;color:#15803d}
    .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:24px 0}.info-item{background:#f8f9fa;padding:12px;border-radius:8px}
    .info-item label{font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#777;display:block;margin-bottom:4px}.info-item p{font-weight:600}
    .amount-box{text-align:center;background:#eef2ff;padding:24px;border-radius:12px;margin:24px 0}.amount-box .amount{font-size:32px;font-weight:900;color:#4f46e5}
    .amount-box .label{font-size:12px;color:#777;text-transform:uppercase;letter-spacing:1px}
    .footer{text-align:center;padding-top:24px;border-top:1px solid #e5e7eb;margin-top:24px;font-size:12px;color:#999}
    @media print{body{padding:20px}}</style></head><body>
    <div class="header"><h1>🏠 RentFlow</h1><p class="receipt-id">Receipt #${txn.receiptId || 'RF-' + Date.now().toString(36).toUpperCase()}</p></div>
    <div style="text-align:center;margin-bottom:16px"><span class="badge">✓ PAYMENT RECEIVED</span></div>
    <div class="info-grid">
      <div class="info-item"><label>Tenant</label><p>${record.tenant}</p></div>
      <div class="info-item"><label>Unit</label><p>${record.unit}</p></div>
      <div class="info-item"><label>Payment Date</label><p>${date}</p></div>
      <div class="info-item"><label>Payment Method</label><p>${txn.method || 'Manual'}</p></div>
      <div class="info-item"><label>Due Date</label><p>${record.dueDate}</p></div>
      <div class="info-item"><label>Room Type</label><p>${record.type}</p></div>
    </div>
    <div class="amount-box"><div class="label">Amount Paid</div><div class="amount">₹${record.amount.toLocaleString('en-IN')}</div></div>
    <div class="footer"><p>This is a computer-generated receipt from <strong>RentFlow</strong></p>
    <p>The Curated Habitat for PG Management</p></div></body></html>`;

    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    setTimeout(() => w.print(), 500);
    addToast('Receipt generated', 'success');
  };

  // ============================================
  // COMPUTED STATS
  // ============================================
  const stats = {
    totalTenants: tenants.length,
    totalRooms: rooms.length,
    occupiedRooms: rooms.filter(r => r.status === 'occupied' || r.status === 'expiring').length,
    vacantRooms: rooms.filter(r => r.status === 'vacant').length,
    pendingRent: rentRecords.filter(r => r.status !== 'paid').reduce((acc, r) => acc + r.amount, 0),
    monthlyIncome: rentRecords.filter(r => r.status === 'paid').reduce((acc, r) => acc + r.amount, 0),
    paidCount: rentRecords.filter(r => r.status === 'paid').length,
    pendingCount: rentRecords.filter(r => r.status === 'pending').length,
    overdueCount: rentRecords.filter(r => r.status === 'overdue').length,
    unreadNotifications: notifications.filter(n => !n.read).length,
  };

  const storageMode = isFirebaseEnabled ? 'cloud' : 'local';

  // ============================================
  // CONTEXT VALUE
  // ============================================
  const value = {
    // Auth
    isAuthenticated, login, signup, logout, currentUser, authLoading, authError, setAuthError,
    // Data
    rooms, addRoom, updateRoom, deleteRoom,
    tenants, addTenant, updateTenant, deleteTenant,
    rentRecords, addRentRecord, updateRentStatus,
    transactions,
    // Notifications
    notifications, dismissNotification, markAllNotificationsRead, addNotification,
    sendWhatsAppReminder, requestPushPermission, sendPushNotification,
    // UI
    activities, stats, toasts, addToast,
    profile, setProfile,
    smartReminders, setSmartReminders,
    appLoading,
    // Utils
    generateReceipt, storageMode,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
