/* ===== VoltFlow Pro — Data Store (localStorage) ===== */

const Store = {
    // ---- Keys ----
    KEYS: {
        AUTH: 'vf_auth',
        CUSTOMERS: 'vf_customers',
        BILLS: 'vf_bills',
        SETTINGS: 'vf_settings',
        REMEMBER: 'vf_remember',
        USER: 'vf_user',
        USERS_DB: 'vf_users_db',
    },

    // ---- Default Data ----
    DEFAULT_CUSTOMERS: [
        { id: 'c1', name: 'Julianne Smith', phone: '+1 (555) 012-3456', tent: 'A-24', prevReading: 1402, createdAt: '2023-08-15' },
        { id: 'c2', name: 'Marcus Rivera', phone: '+1 (555) 987-6543', tent: 'B-09', prevReading: 2810, createdAt: '2023-07-22' },
        { id: 'c3', name: 'Elena Kovic', phone: '+1 (555) 246-8101', tent: 'A-12', prevReading: 943, createdAt: '2023-09-01' },
        { id: 'c4', name: 'Thomas Henderson', phone: '+1 (555) 777-8899', tent: 'C-31', prevReading: 4215, createdAt: '2023-06-10' },
        { id: 'c5', name: 'Alex Rivera', phone: '+1 (555) 333-4455', tent: 'T-102', prevReading: 1820, createdAt: '2023-05-20' },
        { id: 'c6', name: 'Samantha Chen', phone: '+1 (555) 222-3344', tent: 'T-204', prevReading: 956, createdAt: '2023-07-15' },
        { id: 'c7', name: 'Jordan Smyth', phone: '+1 (555) 111-2233', tent: 'T-088', prevReading: 3400, createdAt: '2023-08-05' },
        { id: 'c8', name: 'Elena Rodriguez', phone: '+1 (555) 444-5566', tent: 'T-115', prevReading: 670, createdAt: '2023-09-10' },
        { id: 'c9', name: 'Marcus Thorne', phone: '+1 (555) 666-7788', tent: 'T-230', prevReading: 5100, createdAt: '2023-06-25' },
        { id: 'c10', name: 'Julian Rivera', phone: '+1 (555) 888-9900', tent: 'D-05', prevReading: 1240, createdAt: '2023-10-01' },
        { id: 'c11', name: 'Elena Vance', phone: '+1 (555) 999-0011', tent: 'D-12', prevReading: 890, createdAt: '2023-10-02' },
        { id: 'c12', name: 'Marcus Chen', phone: '+1 (555) 123-4567', tent: 'E-08', prevReading: 2100, createdAt: '2023-09-15' },
    ],

    DEFAULT_BILLS: [
        { id: 'b1', customerId: 'c5', customerName: 'Alex Rivera', tent: 'T-102', prevReading: 1580, currReading: 1820, units: 240, rate: 8, amount: 1920, date: '2023-10-12', status: 'paid' },
        { id: 'b2', customerId: 'c6', customerName: 'Samantha Chen', tent: 'T-204', prevReading: 812, currReading: 956, units: 144, rate: 8, amount: 1152, date: '2023-10-10', status: 'paid' },
        { id: 'b3', customerId: 'c7', customerName: 'Jordan Smyth', tent: 'T-088', prevReading: 2900, currReading: 3400, units: 500, rate: 8, amount: 4000, date: '2023-10-05', status: 'pending' },
        { id: 'b4', customerId: 'c8', customerName: 'Elena Rodriguez', tent: 'T-115', prevReading: 520, currReading: 670, units: 150, rate: 8, amount: 1200, date: '2023-09-28', status: 'paid' },
        { id: 'b5', customerId: 'c9', customerName: 'Marcus Thorne', tent: 'T-230', prevReading: 4450, currReading: 5100, units: 650, rate: 8, amount: 5200, date: '2023-09-20', status: 'pending' },
        { id: 'b6', customerId: 'c10', customerName: 'Julian Rivera', tent: 'D-05', prevReading: 998, currReading: 1240, units: 242, rate: 8, amount: 1936, date: '2023-10-14', status: 'paid' },
        { id: 'b7', customerId: 'c11', customerName: 'Elena Vance', tent: 'D-12', prevReading: 710, currReading: 890, units: 180, rate: 8, amount: 1440, date: '2023-10-14', status: 'pending' },
        { id: 'b8', customerId: 'c12', customerName: 'Marcus Chen', tent: 'E-08', prevReading: 1680, currReading: 2100, units: 420, rate: 8, amount: 3360, date: '2023-10-13', status: 'paid' },
    ],

    DEFAULT_SETTINGS: {
        ratePerUnit: 8,
        companyName: 'VoltFlow Global Systems',
        companyAddress: '2440 Innovation Way, Suite 400\nMumbai, Maharashtra 400001\nIndia',
        companyLogo: '',
        whatsappApiKey: '',
        twilioSid: '',
        twilioAuthToken: '',
        currency: '₹',
    },

    // ---- Initialize ----
    init() {
        if (!localStorage.getItem(this.KEYS.CUSTOMERS)) {
            localStorage.setItem(this.KEYS.CUSTOMERS, JSON.stringify(this.DEFAULT_CUSTOMERS));
        }
        if (!localStorage.getItem(this.KEYS.BILLS)) {
            localStorage.setItem(this.KEYS.BILLS, JSON.stringify(this.DEFAULT_BILLS));
        }
        if (!localStorage.getItem(this.KEYS.SETTINGS)) {
            localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(this.DEFAULT_SETTINGS));
        }
    },

    // ---- Auth ----
    isLoggedIn() {
        return localStorage.getItem(this.KEYS.AUTH) === 'true';
    },
    login(email, password) {
        // Check registered users first
        const usersDB = this.getUsersDB();
        const user = usersDB.find(u => u.email === email && u.password === password);
        if (user) {
            localStorage.setItem(this.KEYS.AUTH, 'true');
            localStorage.setItem(this.KEYS.USER, JSON.stringify({ name: user.name, email: user.email, phone: user.phone || '', profilePic: user.profilePic || '' }));
            return true;
        }
        // Default admin fallback
        if (email === 'admin@voltflow.com' && password === 'admin123') {
            localStorage.setItem(this.KEYS.AUTH, 'true');
            localStorage.setItem(this.KEYS.USER, JSON.stringify({ name: 'Admin', email: 'admin@voltflow.com', phone: '', profilePic: '' }));
            return true;
        }
        return false;
    },
    signup(name, email, password, phone) {
        const usersDB = this.getUsersDB();
        if (usersDB.find(u => u.email === email)) return { success: false, error: 'Email already registered' };
        usersDB.push({ name, email, password, phone, profilePic: '', createdAt: new Date().toISOString() });
        localStorage.setItem(this.KEYS.USERS_DB, JSON.stringify(usersDB));
        // Auto-login after signup
        localStorage.setItem(this.KEYS.AUTH, 'true');
        localStorage.setItem(this.KEYS.USER, JSON.stringify({ name, email, phone, profilePic: '' }));
        return { success: true };
    },
    getUsersDB() {
        return JSON.parse(localStorage.getItem(this.KEYS.USERS_DB) || '[]');
    },
    logout() {
        localStorage.removeItem(this.KEYS.AUTH);
    },
    getUser() {
        const u = localStorage.getItem(this.KEYS.USER);
        return u ? JSON.parse(u) : { name: 'Admin', email: 'admin@voltflow.com', phone: '', profilePic: '' };
    },
    updateUser(data) {
        const user = { ...this.getUser(), ...data };
        localStorage.setItem(this.KEYS.USER, JSON.stringify(user));
        // Also update in users DB if exists
        const usersDB = this.getUsersDB();
        const idx = usersDB.findIndex(u => u.email === user.email);
        if (idx !== -1) {
            usersDB[idx] = { ...usersDB[idx], ...data };
            localStorage.setItem(this.KEYS.USERS_DB, JSON.stringify(usersDB));
        }
        return user;
    },
    getRemember() {
        const d = localStorage.getItem(this.KEYS.REMEMBER);
        return d ? JSON.parse(d) : null;
    },
    setRemember(email) {
        localStorage.setItem(this.KEYS.REMEMBER, JSON.stringify({ email }));
    },
    clearRemember() {
        localStorage.removeItem(this.KEYS.REMEMBER);
    },

    // ---- Customers CRUD ----
    getCustomers() {
        return JSON.parse(localStorage.getItem(this.KEYS.CUSTOMERS) || '[]');
    },
    getCustomer(id) {
        return this.getCustomers().find(c => c.id === id);
    },
    addCustomer(customer) {
        const customers = this.getCustomers();
        customer.id = 'c' + Date.now();
        customer.createdAt = new Date().toISOString().split('T')[0];
        customers.push(customer);
        localStorage.setItem(this.KEYS.CUSTOMERS, JSON.stringify(customers));
        return customer;
    },
    updateCustomer(id, data) {
        const customers = this.getCustomers();
        const idx = customers.findIndex(c => c.id === id);
        if (idx !== -1) {
            customers[idx] = { ...customers[idx], ...data };
            localStorage.setItem(this.KEYS.CUSTOMERS, JSON.stringify(customers));
            return customers[idx];
        }
        return null;
    },
    deleteCustomer(id) {
        const customers = this.getCustomers().filter(c => c.id !== id);
        localStorage.setItem(this.KEYS.CUSTOMERS, JSON.stringify(customers));
    },

    // ---- Bills CRUD ----
    getBills() {
        return JSON.parse(localStorage.getItem(this.KEYS.BILLS) || '[]');
    },
    addBill(bill) {
        const bills = this.getBills();
        bill.id = 'b' + Date.now();
        bill.date = new Date().toISOString().split('T')[0];
        bills.unshift(bill);
        localStorage.setItem(this.KEYS.BILLS, JSON.stringify(bills));
        // Update customer previous reading
        this.updateCustomer(bill.customerId, { prevReading: bill.currReading });
        return bill;
    },
    updateBillStatus(id, status) {
        const bills = this.getBills();
        const idx = bills.findIndex(b => b.id === id);
        if (idx !== -1) {
            bills[idx].status = status;
            localStorage.setItem(this.KEYS.BILLS, JSON.stringify(bills));
        }
    },

    // ---- Settings ----
    getSettings() {
        return JSON.parse(localStorage.getItem(this.KEYS.SETTINGS) || '{}');
    },
    updateSettings(data) {
        const settings = { ...this.getSettings(), ...data };
        localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(settings));
        return settings;
    },

    // ---- Stats Helpers ----
    getStats() {
        const customers = this.getCustomers();
        const bills = this.getBills();
        const totalCustomers = customers.length;
        const totalUnits = bills.reduce((sum, b) => sum + (b.units || 0), 0);
        const totalRevenue = bills.reduce((sum, b) => sum + (b.amount || 0), 0);
        const pendingBills = bills.filter(b => b.status === 'pending').length;
        const paidBills = bills.filter(b => b.status === 'paid').length;
        const outstandingBalance = bills.filter(b => b.status === 'pending').reduce((s, b) => s + b.amount, 0);
        return { totalCustomers, totalUnits, totalRevenue, pendingBills, paidBills, outstandingBalance };
    },

    // ---- Utility ----
    generateId() {
        return Math.random().toString(36).substr(2, 9);
    }
};
