/* ===== VoltFlow Pro — Main App (Router & Initialization) ===== */

const App = {
    currentPage: 'dashboard',

    // ---- Route Map ----
    routes: {
        'dashboard': { page: DashboardPage, title: 'Dashboard' },
        'customers': { page: CustomersPage, title: 'Customers' },
        'generate-bill': { page: GenerateBillPage, title: 'Generate Bill' },
        'bill-history': { page: BillHistoryPage, title: 'Bill History' },
        'reports': { page: ReportsPage, title: 'Reports & Data' },
        'settings': { page: SettingsPage, title: 'Settings' },
    },

    // ---- Initialize ----
    init() {
        Store.init();

        // Route handling
        window.addEventListener('hashchange', () => this.handleRoute());

        // Drawer toggle
        const menuToggle = document.getElementById('menu-toggle');
        const drawerOverlay = document.getElementById('drawer-overlay');
        if (menuToggle) menuToggle.addEventListener('click', () => this.toggleDrawer());
        if (drawerOverlay) drawerOverlay.addEventListener('click', () => this.closeDrawer());

        // Logout buttons
        const logoutBtn = document.getElementById('logout-btn');
        const drawerLogout = document.getElementById('drawer-logout');
        if (logoutBtn) logoutBtn.addEventListener('click', () => this.logout());
        if (drawerLogout) drawerLogout.addEventListener('click', () => this.logout());

        // Profile dropdown toggle
        const profileToggle = document.getElementById('profile-toggle');
        if (profileToggle) {
            profileToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleProfileDropdown();
            });
        }
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            const wrapper = document.getElementById('profile-wrapper');
            if (wrapper && !wrapper.contains(e.target)) {
                this.closeProfileDropdown();
            }
        });

        // Modal close on overlay click
        const modalOverlay = document.getElementById('modal-overlay');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) this.closeModal();
            });
        }

        // Check auth state
        if (Store.isLoggedIn()) {
            this.showApp();
            this.handleRoute();
        } else {
            this.showLogin();
        }
    },

    // ---- Auth Views ----
    showLogin() {
        const loginPage = document.getElementById('login-page');
        const appShell = document.getElementById('app-shell');
        loginPage.classList.remove('hidden');
        loginPage.innerHTML = LoginPage.render();
        appShell.classList.add('hidden');
        LoginPage.init();
        document.title = 'Login | VoltFlow Pro';
    },

    showApp() {
        const loginPage = document.getElementById('login-page');
        const appShell = document.getElementById('app-shell');
        loginPage.classList.add('hidden');
        loginPage.innerHTML = '';
        appShell.classList.remove('hidden');

        // Update profile in nav
        this.updateProfileUI();

        if (!window.location.hash || window.location.hash === '#/' || window.location.hash === '#/login') {
            window.location.hash = '#/dashboard';
        } else {
            this.handleRoute();
        }
    },

    logout() {
        Store.logout();
        this.closeProfileDropdown();
        window.location.hash = '#/login';
        this.showLogin();
        this.toast('Logged out successfully', 'info');
    },

    // ---- Profile Dropdown ----
    toggleProfileDropdown() {
        const dd = document.getElementById('profile-dropdown');
        if (dd) dd.classList.toggle('hidden');
    },
    closeProfileDropdown() {
        const dd = document.getElementById('profile-dropdown');
        if (dd) dd.classList.add('hidden');
    },

    updateProfileUI() {
        const user = Store.getUser();
        const nameEl = document.getElementById('dropdown-name');
        const emailEl = document.getElementById('dropdown-email');
        const navImg = document.getElementById('nav-avatar-img');
        const ddImg = document.getElementById('dropdown-avatar-img');
        const navAvatar = document.getElementById('nav-avatar');
        const ddAvatarWrap = document.getElementById('dropdown-avatar-wrap');

        if (nameEl) nameEl.textContent = user.name || 'Admin';
        if (emailEl) emailEl.textContent = user.email || 'admin@voltflow.com';

        if (user.profilePic) {
            if (navImg) { navImg.src = user.profilePic; navImg.style.display = ''; }
            if (ddImg) { ddImg.src = user.profilePic; ddImg.style.display = ''; }
        } else {
            // Show initials fallback
            const initials = (user.name || 'A').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
            if (navAvatar && navImg) {
                navImg.style.display = 'none';
                // Check if initials span already exists
                if (!navAvatar.querySelector('.avatar-initials')) {
                    const span = document.createElement('span');
                    span.className = 'avatar-initials text-xs font-bold text-white';
                    span.textContent = initials;
                    navAvatar.appendChild(span);
                }
            }
            if (ddAvatarWrap && ddImg) {
                ddImg.style.display = 'none';
                if (!ddAvatarWrap.querySelector('.avatar-initials')) {
                    const span = document.createElement('span');
                    span.className = 'avatar-initials text-lg font-bold text-white';
                    span.textContent = initials;
                    ddAvatarWrap.appendChild(span);
                }
            }
        }
    },

    // ---- Profile Modal ----
    showProfileModal() {
        this.closeProfileDropdown();
        const user = Store.getUser();
        this.showModal(`
            <div class="p-6 md:p-8">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="font-headline font-extrabold text-xl">Edit Profile</h3>
                    <button onclick="App.closeModal()" class="text-on-surface-variant hover:text-on-surface transition-colors">
                        <span class="material-symbols-outlined">close</span>
                    </button>
                </div>
                <form id="profile-form" class="space-y-5">
                    <!-- Profile Picture -->
                    <div class="flex justify-center mb-2">
                        <div class="relative group cursor-pointer" id="profile-pic-upload">
                            <div class="w-24 h-24 rounded-full overflow-hidden bg-primary-container flex items-center justify-center">
                                ${user.profilePic
                                    ? `<img id="profile-pic-preview" src="${user.profilePic}" class="w-full h-full object-cover"/>`
                                    : `<span class="text-3xl font-bold text-white" id="profile-pic-preview">${(user.name || 'A').split(' ').map(w=>w[0]).join('').substring(0,2).toUpperCase()}</span>`
                                }
                            </div>
                            <div class="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                <span class="material-symbols-outlined text-white">camera_alt</span>
                            </div>
                            <input type="file" id="profile-pic-input" accept="image/*" class="hidden"/>
                        </div>
                    </div>
                    <div class="space-y-2">
                        <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase">Full Name</label>
                        <input id="profile-name" class="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary text-on-surface font-medium" type="text" value="${user.name || ''}" required/>
                    </div>
                    <div class="space-y-2">
                        <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase">Email</label>
                        <input id="profile-email" class="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 text-on-surface-variant font-medium cursor-not-allowed" type="email" value="${user.email || ''}" disabled/>
                        <p class="text-[10px] text-on-surface-variant italic">Email cannot be changed</p>
                    </div>
                    <div class="space-y-2">
                        <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase">Phone Number</label>
                        <input id="profile-phone" class="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary text-on-surface font-medium" type="tel" value="${user.phone || ''}" placeholder="+91 98765 43210"/>
                    </div>
                    <div class="flex gap-3 pt-4">
                        <button type="button" onclick="App.closeModal()" class="flex-1 py-3 rounded-full bg-surface-container-low text-on-surface-variant font-bold hover:bg-surface-container transition-colors">Cancel</button>
                        <button type="submit" class="flex-1 py-3 rounded-full bg-primary text-on-primary font-bold hover:opacity-90 transition-all">Save Profile</button>
                    </div>
                </form>
            </div>
        `);

        // Init profile form
        const picUpload = document.getElementById('profile-pic-upload');
        const picInput = document.getElementById('profile-pic-input');
        if (picUpload && picInput) {
            picUpload.addEventListener('click', () => picInput.click());
            picInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                        const preview = document.getElementById('profile-pic-preview');
                        if (preview.tagName === 'IMG') {
                            preview.src = ev.target.result;
                        } else {
                            // Replace initials with img
                            preview.parentElement.innerHTML = `<img id="profile-pic-preview" src="${ev.target.result}" class="w-full h-full object-cover"/>`;
                        }
                        picInput.dataset.newPic = ev.target.result;
                    };
                    reader.readAsDataURL(e.target.files[0]);
                }
            });
        }

        const profileForm = document.getElementById('profile-form');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const updateData = {
                    name: document.getElementById('profile-name').value.trim(),
                    phone: document.getElementById('profile-phone').value.trim(),
                };
                const newPic = picInput?.dataset?.newPic;
                if (newPic) updateData.profilePic = newPic;

                Store.updateUser(updateData);
                this.updateProfileUI();
                this.closeModal();
                this.toast('Profile updated successfully!', 'success');
            });
        }
    },

    // ---- Router ----
    handleRoute() {
        if (!Store.isLoggedIn()) {
            this.showLogin();
            return;
        }

        const hash = window.location.hash.replace('#/', '') || 'dashboard';

        if (hash === 'login') {
            this.showApp();
            return;
        }

        const route = this.routes[hash];
        if (!route) {
            window.location.hash = '#/dashboard';
            return;
        }

        this.currentPage = hash;
        this.renderPage(route);
        this.updateNav(hash);
        document.title = `${route.title} | VoltFlow Pro`;

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Close drawer if open
        this.closeDrawer();
        this.closeProfileDropdown();
    },

    renderPage(route) {
        const content = document.getElementById('page-content');
        if (content) {
            content.innerHTML = route.page.render();
            route.page.init();
        }
    },

    renderCurrentPage() {
        const route = this.routes[this.currentPage];
        if (route) {
            this.renderPage(route);
        }
    },

    // ---- Navigation State ----
    updateNav(activeKey) {
        // Desktop nav
        document.querySelectorAll('.nav-link').forEach(link => {
            const page = link.dataset.page;
            link.classList.toggle('active', page === activeKey);
        });

        // Bottom nav
        document.querySelectorAll('.bottom-nav-link').forEach(link => {
            const page = link.dataset.page;
            link.classList.toggle('active', page === activeKey);
        });

        // Drawer nav
        document.querySelectorAll('.drawer-link').forEach(link => {
            const page = link.dataset.page;
            link.classList.toggle('active', page === activeKey);
        });
    },

    // ---- Side Drawer ----
    toggleDrawer() {
        const drawer = document.getElementById('side-drawer');
        drawer.classList.toggle('show');
    },
    closeDrawer() {
        const drawer = document.getElementById('side-drawer');
        if (drawer) drawer.classList.remove('show');
    },

    // ---- Modal ----
    showModal(html) {
        const overlay = document.getElementById('modal-overlay');
        const content = document.getElementById('modal-content');
        content.innerHTML = html;
        overlay.classList.remove('hidden');
        overlay.classList.add('show');
        document.body.style.overflow = 'hidden';
    },
    closeModal() {
        const overlay = document.getElementById('modal-overlay');
        overlay.classList.remove('show');
        overlay.classList.add('hidden');
        document.body.style.overflow = '';
    },

    // ---- Toast Notifications ----
    toast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');

        const colors = {
            success: 'bg-secondary text-on-secondary',
            error: 'bg-error text-on-error',
            info: 'bg-primary text-on-primary',
        };
        const icons = {
            success: 'check_circle',
            error: 'error',
            info: 'info',
        };

        toast.className = `${colors[type] || colors.info} px-5 py-3 rounded-xl font-semibold text-sm flex items-center gap-3 shadow-xl toast-enter max-w-sm`;
        toast.innerHTML = `
            <span class="material-symbols-outlined text-lg filled">${icons[type] || icons.info}</span>
            <span class="flex-1">${message}</span>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.remove('toast-enter');
            toast.classList.add('toast-exit');
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }
};

// ---- Boot ----
document.addEventListener('DOMContentLoaded', () => App.init());
