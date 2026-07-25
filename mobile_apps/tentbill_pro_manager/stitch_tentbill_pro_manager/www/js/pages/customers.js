/* ===== VoltFlow Pro — Customers Page ===== */

const CustomersPage = {
    currentPage: 1,
    perPage: 8,
    searchQuery: '',
    sortBy: 'tent',

    render() {
        const allCustomers = Store.getCustomers();
        let filtered = allCustomers;

        // Search
        if (this.searchQuery) {
            const q = this.searchQuery.toLowerCase();
            filtered = filtered.filter(c =>
                c.name.toLowerCase().includes(q) ||
                c.tent.toLowerCase().includes(q) ||
                c.phone.includes(q)
            );
        }

        // Sort
        filtered.sort((a, b) => {
            if (this.sortBy === 'tent') return a.tent.localeCompare(b.tent);
            if (this.sortBy === 'name') return a.name.localeCompare(b.name);
            if (this.sortBy === 'reading') return b.prevReading - a.prevReading;
            return 0;
        });

        // Paginate
        const totalPages = Math.ceil(filtered.length / this.perPage);
        const start = (this.currentPage - 1) * this.perPage;
        const paged = filtered.slice(start, start + this.perPage);

        const colors = ['primary', 'secondary', 'tertiary', 'on-primary-fixed-variant'];

        return `
        <div class="page-enter">
            <!-- Header -->
            <section class="mb-10">
                <div class="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                    <div>
                        <p class="font-label text-on-surface-variant uppercase tracking-[0.2em] text-xs mb-2">Management Console</p>
                        <h2 class="font-headline font-extrabold text-4xl text-on-surface tracking-tight">Active Users</h2>
                    </div>
                    <button onclick="CustomersPage.showAddModal()" class="flex items-center gap-2 bg-gradient-to-r from-primary to-primary-container text-on-primary px-6 py-3 rounded-full font-semibold shadow-[0_4px_24px_rgba(53,37,205,0.2)] active:scale-95 transition-transform">
                        <span class="material-symbols-outlined text-[20px]">person_add</span>
                        <span>Add Customer</span>
                    </button>
                </div>
            </section>

            <!-- Search & Filter -->
            <div class="bg-surface-container-low rounded-xl p-4 mb-8 flex flex-col md:flex-row gap-4 items-center">
                <div class="relative w-full md:w-96">
                    <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">search</span>
                    <input id="customer-search" class="w-full bg-surface-container-lowest border-none rounded-lg pl-12 pr-4 py-3 focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-outline-variant" placeholder="Search by name, tent, or phone..." type="text" value="${this.searchQuery}"/>
                </div>
                <div class="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                    <select id="customer-sort" class="bg-surface-container-lowest px-4 py-2 rounded-lg text-sm font-medium text-on-surface-variant border border-outline-variant/10 cursor-pointer">
                        <option value="tent" ${this.sortBy === 'tent' ? 'selected' : ''}>Sort: Tent No.</option>
                        <option value="name" ${this.sortBy === 'name' ? 'selected' : ''}>Sort: Name</option>
                        <option value="reading" ${this.sortBy === 'reading' ? 'selected' : ''}>Sort: Reading</option>
                    </select>
                </div>
            </div>

            <!-- Customer Table -->
            <div class="bg-surface-container-lowest rounded-xl overflow-hidden">
                <div class="table-responsive">
                    <table class="w-full text-left border-collapse min-w-[640px]">
                        <thead>
                            <tr class="bg-surface-container-low">
                                <th class="px-6 py-4 font-label text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">Name</th>
                                <th class="px-6 py-4 font-label text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">Phone</th>
                                <th class="px-6 py-4 font-label text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">Tent No.</th>
                                <th class="px-6 py-4 font-label text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">Prev Reading</th>
                                <th class="px-6 py-4 font-label text-[11px] font-bold uppercase tracking-wider text-on-surface-variant text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-surface-container">
                            ${paged.length === 0 ? `
                                <tr><td colspan="5" class="px-6 py-12 text-center text-on-surface-variant">
                                    <span class="material-symbols-outlined text-4xl mb-2 block opacity-40">search_off</span>
                                    <p class="font-medium">No customers found</p>
                                </td></tr>
                            ` : paged.map((c, i) => {
                                const initials = c.name.split(' ').map(w => w[0]).join('').substring(0,2);
                                const color = colors[i % colors.length];
                                const bgClass = i % 2 === 0 ? '' : 'bg-surface-container-low/20';
                                return `
                                <tr class="${bgClass} hover:bg-surface-container-low/50 transition-colors">
                                    <td class="px-6 py-5">
                                        <div class="flex items-center gap-3">
                                            <div class="w-10 h-10 rounded-full bg-${color}/10 flex items-center justify-center text-${color} font-bold text-sm flex-shrink-0">${initials}</div>
                                            <span class="font-headline font-bold text-on-surface">${c.name}</span>
                                        </div>
                                    </td>
                                    <td class="px-6 py-5 font-body text-on-surface-variant text-sm">${c.phone}</td>
                                    <td class="px-6 py-5">
                                        <span class="bg-surface-container text-on-surface-variant px-3 py-1 rounded-md font-mono text-sm font-bold">${c.tent}</span>
                                    </td>
                                    <td class="px-6 py-5">
                                        <div class="flex items-center gap-1">
                                            <span class="font-headline font-bold text-lg text-on-surface">${c.prevReading.toLocaleString()}</span>
                                            <span class="text-[10px] text-outline font-bold uppercase">Unit</span>
                                        </div>
                                    </td>
                                    <td class="px-6 py-5 text-right">
                                        <div class="flex justify-end gap-2">
                                            <button onclick="CustomersPage.showEditModal('${c.id}')" class="p-2 hover:bg-surface-container rounded-lg text-primary transition-colors active:scale-90" title="Edit">
                                                <span class="material-symbols-outlined">edit</span>
                                            </button>
                                            <button onclick="CustomersPage.confirmDelete('${c.id}','${c.name}')" class="p-2 hover:bg-error-container rounded-lg text-error transition-colors active:scale-90" title="Delete">
                                                <span class="material-symbols-outlined">delete</span>
                                            </button>
                                        </div>
                                    </td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
                <!-- Pagination -->
                <div class="p-6 flex items-center justify-between border-t border-surface-container">
                    <p class="text-xs font-label text-outline">Showing ${paged.length} of ${filtered.length} users</p>
                    <div class="flex gap-2 items-center">
                        <button onclick="CustomersPage.prevPage()" class="p-2 rounded-lg bg-surface-container-low text-on-surface-variant disabled:opacity-50 hover:bg-surface-container transition-colors" ${this.currentPage <= 1 ? 'disabled' : ''}>
                            <span class="material-symbols-outlined">chevron_left</span>
                        </button>
                        <span class="text-sm font-bold text-on-surface-variant">${this.currentPage} / ${totalPages || 1}</span>
                        <button onclick="CustomersPage.nextPage(${totalPages})" class="p-2 rounded-lg bg-surface-container text-on-surface active:scale-95 transition-transform disabled:opacity-50" ${this.currentPage >= totalPages ? 'disabled' : ''}>
                            <span class="material-symbols-outlined">chevron_right</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>`;
    },

    init() {
        const searchInput = document.getElementById('customer-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value;
                this.currentPage = 1;
                App.renderCurrentPage();
            });
        }
        const sortSelect = document.getElementById('customer-sort');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.sortBy = e.target.value;
                this.currentPage = 1;
                App.renderCurrentPage();
            });
        }
    },

    prevPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            App.renderCurrentPage();
        }
    },
    nextPage(total) {
        if (this.currentPage < total) {
            this.currentPage++;
            App.renderCurrentPage();
        }
    },

    showAddModal() {
        App.showModal(`
            <div class="p-8">
                <h3 class="font-headline font-extrabold text-2xl mb-6">Add New Customer</h3>
                <form id="add-customer-form" class="space-y-5">
                    <div>
                        <label class="block text-[11px] font-bold text-on-surface-variant mb-2 tracking-widest uppercase">Full Name</label>
                        <input id="ac-name" class="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary text-on-surface" required placeholder="e.g. John Doe"/>
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-on-surface-variant mb-2 tracking-widest uppercase">Phone Number</label>
                        <input id="ac-phone" class="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary text-on-surface" required placeholder="e.g. +1 (555) 123-4567"/>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[11px] font-bold text-on-surface-variant mb-2 tracking-widest uppercase">Tent Number</label>
                            <input id="ac-tent" class="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary text-on-surface" required placeholder="e.g. A-01"/>
                        </div>
                        <div>
                            <label class="block text-[11px] font-bold text-on-surface-variant mb-2 tracking-widest uppercase">Initial Reading (Unit)</label>
                            <input id="ac-reading" type="number" class="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary text-on-surface" required placeholder="0" min="0"/>
                        </div>
                    </div>
                    <div class="flex gap-3 pt-4">
                        <button type="button" onclick="App.closeModal()" class="flex-1 py-3 rounded-full bg-surface-container-low text-on-surface-variant font-bold hover:bg-surface-container transition-colors">Cancel</button>
                        <button type="submit" class="flex-1 py-3 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold hover:opacity-90 transition-all">Add Customer</button>
                    </div>
                </form>
            </div>
        `);
        document.getElementById('add-customer-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const customer = {
                name: document.getElementById('ac-name').value.trim(),
                phone: document.getElementById('ac-phone').value.trim(),
                tent: document.getElementById('ac-tent').value.trim().toUpperCase(),
                prevReading: parseFloat(document.getElementById('ac-reading').value) || 0,
            };
            if (!customer.name || !customer.phone || !customer.tent) {
                App.toast('Please fill all fields', 'error');
                return;
            }
            Store.addCustomer(customer);
            App.closeModal();
            App.toast(`${customer.name} added successfully`, 'success');
            App.renderCurrentPage();
        });
    },

    showEditModal(id) {
        const c = Store.getCustomer(id);
        if (!c) return;
        App.showModal(`
            <div class="p-8">
                <h3 class="font-headline font-extrabold text-2xl mb-6">Edit Customer</h3>
                <form id="edit-customer-form" class="space-y-5">
                    <div>
                        <label class="block text-[11px] font-bold text-on-surface-variant mb-2 tracking-widest uppercase">Full Name</label>
                        <input id="ec-name" class="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary text-on-surface" required value="${c.name}"/>
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-on-surface-variant mb-2 tracking-widest uppercase">Phone Number</label>
                        <input id="ec-phone" class="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary text-on-surface" required value="${c.phone}"/>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[11px] font-bold text-on-surface-variant mb-2 tracking-widest uppercase">Tent Number</label>
                            <input id="ec-tent" class="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary text-on-surface" required value="${c.tent}"/>
                        </div>
                        <div>
                            <label class="block text-[11px] font-bold text-on-surface-variant mb-2 tracking-widest uppercase">Prev Reading (Unit)</label>
                            <input id="ec-reading" type="number" class="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary text-on-surface" required value="${c.prevReading}" min="0"/>
                        </div>
                    </div>
                    <div class="flex gap-3 pt-4">
                        <button type="button" onclick="App.closeModal()" class="flex-1 py-3 rounded-full bg-surface-container-low text-on-surface-variant font-bold hover:bg-surface-container transition-colors">Cancel</button>
                        <button type="submit" class="flex-1 py-3 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold hover:opacity-90 transition-all">Save Changes</button>
                    </div>
                </form>
            </div>
        `);
        document.getElementById('edit-customer-form').addEventListener('submit', (e) => {
            e.preventDefault();
            Store.updateCustomer(id, {
                name: document.getElementById('ec-name').value.trim(),
                phone: document.getElementById('ec-phone').value.trim(),
                tent: document.getElementById('ec-tent').value.trim().toUpperCase(),
                prevReading: parseFloat(document.getElementById('ec-reading').value) || 0,
            });
            App.closeModal();
            App.toast('Customer updated successfully', 'success');
            App.renderCurrentPage();
        });
    },

    confirmDelete(id, name) {
        App.showModal(`
            <div class="p-8 text-center">
                <div class="w-16 h-16 bg-error-container rounded-full flex items-center justify-center mx-auto mb-4">
                    <span class="material-symbols-outlined text-error text-3xl">delete_forever</span>
                </div>
                <h3 class="font-headline font-extrabold text-xl mb-2">Delete Customer?</h3>
                <p class="text-on-surface-variant mb-6">Are you sure you want to remove <strong>${name}</strong>? This action cannot be undone.</p>
                <div class="flex gap-3">
                    <button onclick="App.closeModal()" class="flex-1 py-3 rounded-full bg-surface-container-low text-on-surface-variant font-bold hover:bg-surface-container transition-colors">Cancel</button>
                    <button onclick="CustomersPage.deleteCustomer('${id}')" class="flex-1 py-3 rounded-full bg-error text-on-error font-bold hover:opacity-90 transition-all">Delete</button>
                </div>
            </div>
        `);
    },

    deleteCustomer(id) {
        Store.deleteCustomer(id);
        App.closeModal();
        App.toast('Customer deleted', 'success');
        App.renderCurrentPage();
    }
};
