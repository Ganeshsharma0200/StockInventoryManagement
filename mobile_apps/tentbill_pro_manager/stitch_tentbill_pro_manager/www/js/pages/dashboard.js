/* ===== VoltFlow Pro — Dashboard Page ===== */

const DashboardPage = {
    render() {
        const stats = Store.getStats();
        const bills = Store.getBills();
        const settings = Store.getSettings();
        const recentBills = bills.slice(0, 5);
        const currency = settings.currency || '₹';

        // Build monthly units from actual bill data
        const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        const monthlyUnits = new Array(12).fill(0);
        bills.forEach(b => {
            if (b.date) {
                const d = new Date(b.date);
                const m = d.getMonth();
                monthlyUnits[m] += (b.units || 0);
            }
        });
        const maxVal = Math.max(...monthlyUnits, 1);

        return `
        <div class="page-enter">
            <!-- Hero Editorial Header -->
            <section class="mb-12">
                <h2 class="text-4xl md:text-5xl font-extrabold tracking-tighter mb-2 text-primary font-headline">System Overview</h2>
                <p class="text-on-surface-variant text-lg">Real-time performance and financial metrics for the current cycle.</p>
            </section>

            <!-- Bento Grid Stats -->
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-12">
                <!-- Total Customers -->
                <div class="bg-surface-container-lowest p-6 rounded-xl card-shadow flex flex-col justify-between">
                    <div>
                        <span class="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Total Customers</span>
                        <p class="text-3xl font-extrabold mt-2 font-headline">${stats.totalCustomers.toLocaleString()}</p>
                    </div>
                    <div class="flex items-center gap-1 text-secondary font-semibold text-sm mt-4">
                        <span class="material-symbols-outlined text-sm">trending_up</span>
                        <span>12% inc.</span>
                    </div>
                </div>
                <!-- Total Units -->
                <div class="bg-surface-container-lowest p-6 rounded-xl card-shadow flex flex-col justify-between">
                    <div>
                        <span class="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Total Units</span>
                        <p class="text-3xl font-extrabold mt-2 font-headline">${stats.totalUnits.toLocaleString()}</p>
                    </div>
                    <div class="flex items-center gap-1 text-error font-semibold text-sm mt-4">
                        <span class="material-symbols-outlined text-sm">trending_down</span>
                        <span>3% dec.</span>
                    </div>
                </div>
                <!-- Total Revenue (Hero Card) -->
                <div class="sm:col-span-2 bg-primary text-on-primary p-8 rounded-xl relative overflow-hidden flex flex-col justify-between min-h-[160px]">
                    <div class="relative z-10">
                        <span class="text-[10px] uppercase tracking-widest text-primary-fixed-dim font-bold">Total Revenue</span>
                        <p class="text-4xl md:text-5xl font-extrabold mt-2 font-headline tracking-tighter">${currency}${stats.totalRevenue.toLocaleString('en-IN')}</p>
                    </div>
                    <div class="absolute top-0 right-0 w-48 h-full bg-gradient-to-l from-primary-container to-transparent opacity-50"></div>
                    <div class="relative z-10 flex items-center gap-2 bg-white/10 w-fit px-3 py-1 rounded-full text-xs font-bold mt-4">
                        <span class="material-symbols-outlined text-xs filled">bolt</span>
                        Peak Performance
                    </div>
                </div>
            </div>

            <!-- Secondary Section: Chart & Actions -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                <!-- Bar Chart — Built from actual bill data -->
                <div class="lg:col-span-2 bg-surface-container-low rounded-xl p-6 md:p-8">
                    <div class="flex justify-between items-center mb-8">
                        <h3 class="text-xl font-bold tracking-tight font-headline">Monthly Units</h3>
                        <div class="flex gap-2">
                            <span class="px-3 py-1 bg-primary text-on-primary text-xs font-bold rounded-lg cursor-pointer">This Year</span>
                        </div>
                    </div>
                    <div class="h-48 md:h-64 flex items-end gap-1 sm:gap-2 md:gap-4 relative overflow-hidden">
                        ${monthlyUnits.map((val, i) => {
                            const h = maxVal > 0 ? Math.max(Math.round((val / maxVal) * 100), val > 0 ? 8 : 2) : 2;
                            const hasData = val > 0;
                            const barColor = hasData ? 'bg-primary' : 'bg-indigo-100';
                            return `<div class="flex-1 ${barColor} rounded-t-lg chart-bar relative group transition-all" style="height:${h}%">
                                <div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">${val.toLocaleString()} Units</div>
                            </div>`;
                        }).join('')}
                        ${maxVal > 1 ? `<div class="absolute bottom-1/2 left-0 w-full border-t-2 border-primary/20 border-dashed"></div>` : ''}
                    </div>
                    <div class="flex justify-between mt-4 text-[10px] text-on-surface-variant font-bold uppercase tracking-widest">
                        ${months.map(m => `<span>${m}</span>`).join('')}
                    </div>
                </div>

                <!-- Sidebar Column -->
                <div class="flex flex-col gap-6">
                    <!-- Quick Actions -->
                    <div class="bg-surface-container-lowest p-6 rounded-xl card-shadow">
                        <h3 class="text-sm font-bold uppercase tracking-widest text-on-surface-variant mb-6">Quick Actions</h3>
                        <div class="flex flex-col gap-3">
                            <a href="#/customers" class="flex items-center gap-4 p-4 rounded-xl bg-surface-container-low hover:bg-primary hover:text-white transition-all group">
                                <span class="material-symbols-outlined text-primary group-hover:text-white">person_add</span>
                                <span class="font-bold text-sm">Add Customer</span>
                            </a>
                            <a href="#/generate-bill" class="flex items-center gap-4 p-4 rounded-xl bg-surface-container-low hover:bg-primary hover:text-white transition-all group">
                                <span class="material-symbols-outlined text-primary group-hover:text-white">receipt_long</span>
                                <span class="font-bold text-sm">Generate Bill</span>
                            </a>
                            <a href="#/reports" class="flex items-center gap-4 p-4 rounded-xl bg-surface-container-low hover:bg-primary hover:text-white transition-all group">
                                <span class="material-symbols-outlined text-primary group-hover:text-white">cloud_download</span>
                                <span class="font-bold text-sm">Download Report</span>
                            </a>
                        </div>
                    </div>
                    <!-- Pending Bills -->
                    <div class="bg-tertiary-fixed text-on-tertiary-fixed p-6 rounded-xl">
                        <div class="flex justify-between items-start mb-4">
                            <span class="material-symbols-outlined filled">error</span>
                            <span class="text-xs font-bold px-2 py-1 bg-tertiary-container text-on-tertiary-container rounded">High Priority</span>
                        </div>
                        <h3 class="text-sm font-bold uppercase tracking-widest mb-1">Pending Bills</h3>
                        <p class="text-3xl font-extrabold font-headline">${stats.pendingBills}</p>
                        <p class="text-xs mt-4 font-medium opacity-80">Outstanding: ${currency}${stats.outstandingBalance.toLocaleString('en-IN')}</p>
                    </div>
                </div>
            </div>

            <!-- Recent Activity Table -->
            <section class="mt-12">
                <div class="flex justify-between items-end mb-8">
                    <div>
                        <h3 class="text-2xl font-extrabold tracking-tight font-headline">Recent Activity</h3>
                        <p class="text-on-surface-variant text-sm">Latest billing transactions</p>
                    </div>
                    <a href="#/bill-history" class="text-primary font-bold text-sm flex items-center gap-1 hover:underline">
                        View All <span class="material-symbols-outlined text-sm">arrow_forward</span>
                    </a>
                </div>
                <div class="bg-surface-container-low rounded-2xl overflow-hidden table-responsive">
                    <table class="w-full text-left border-collapse min-w-[600px]">
                        <thead class="bg-surface-container-high">
                            <tr>
                                <th class="px-6 py-4 text-[10px] uppercase font-bold tracking-widest text-on-surface-variant">Customer</th>
                                <th class="px-6 py-4 text-[10px] uppercase font-bold tracking-widest text-on-surface-variant">Status</th>
                                <th class="px-6 py-4 text-[10px] uppercase font-bold tracking-widest text-on-surface-variant">Units</th>
                                <th class="px-6 py-4 text-[10px] uppercase font-bold tracking-widest text-on-surface-variant text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-surface-container">
                            ${recentBills.map((bill, i) => {
                                const initials = bill.customerName.split(' ').map(w => w[0]).join('').substring(0,2);
                                const statusClass = bill.status === 'paid'
                                    ? 'bg-secondary-container text-on-secondary-container'
                                    : 'bg-error-container text-on-error-container';
                                const bgClass = i % 2 === 0 ? 'bg-surface-container-low' : 'bg-surface-container-lowest';
                                return `
                                <tr class="${bgClass} hover:bg-surface-container transition-colors">
                                    <td class="px-6 py-5">
                                        <div class="flex items-center gap-3">
                                            <div class="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">${initials}</div>
                                            <div>
                                                <p class="font-bold text-sm">${bill.customerName}</p>
                                                <p class="text-[10px] text-on-surface-variant font-medium">Tent: ${bill.tent}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td class="px-6 py-5">
                                        <span class="${statusClass} px-2 py-1 rounded text-[10px] font-bold uppercase">${bill.status}</span>
                                    </td>
                                    <td class="px-6 py-5">
                                        <p class="text-sm font-bold">${bill.units.toLocaleString()} Units</p>
                                    </td>
                                    <td class="px-6 py-5 text-right">
                                        <p class="text-sm font-extrabold text-primary">${currency}${bill.amount.toLocaleString('en-IN')}</p>
                                    </td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>`;
    },

    init() {
        // Dashboard is mostly display; no complex init needed
    }
};
