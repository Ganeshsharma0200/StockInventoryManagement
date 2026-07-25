/* ===== VoltFlow Pro — Bill History Page ===== */

const BillHistoryPage = {
    showAll: false,

    render() {
        const bills = Store.getBills();
        const stats = Store.getStats();
        const settings = Store.getSettings();
        const currency = settings.currency || '₹';
        const displayBills = this.showAll ? bills : bills.slice(0, 8);
        const totalConsumption = bills.reduce((s, b) => s + b.units, 0);

        return `
        <div class="page-enter max-w-5xl mx-auto">
            <div class="mb-10">
                <h2 class="font-headline font-bold text-4xl tracking-tight text-on-surface mb-2">Reports</h2>
                <p class="text-on-surface-variant font-medium text-lg">Transaction history and billing ledger.</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-12">
                <div class="bg-surface-container-lowest p-6 rounded-xl">
                    <span class="text-on-surface-variant font-label text-[11px] font-semibold tracking-wide uppercase mb-4 block">Total Consumption</span>
                    <div class="flex items-baseline gap-2">
                        <span class="font-headline font-extrabold text-3xl text-primary">${totalConsumption.toLocaleString()}</span>
                        <span class="text-on-surface-variant font-medium">Units</span>
                    </div>
                </div>
                <div class="bg-surface-container-lowest p-6 rounded-xl">
                    <span class="text-on-surface-variant font-label text-[11px] font-semibold tracking-wide uppercase mb-4 block">Outstanding Balance</span>
                    <div class="flex items-baseline gap-2">
                        <span class="font-headline font-extrabold text-3xl text-on-surface">${currency}${stats.outstandingBalance.toLocaleString('en-IN')}</span>
                    </div>
                </div>
                <div class="bg-primary-container p-6 rounded-xl text-on-primary-container">
                    <span class="text-primary-fixed font-label text-[11px] font-semibold tracking-wide uppercase mb-4 block">Efficiency Rating</span>
                    <div class="flex items-baseline gap-2">
                        <span class="font-headline font-extrabold text-3xl">Grade A+</span>
                    </div>
                </div>
            </div>

            <section class="bg-surface-container-low rounded-xl overflow-hidden">
                <div class="hidden sm:grid grid-cols-12 px-6 py-4 bg-surface-container text-on-surface-variant">
                    <div class="col-span-3 text-[11px] font-bold tracking-widest uppercase">Name</div>
                    <div class="col-span-2 text-[11px] font-bold tracking-widest uppercase">Tent No.</div>
                    <div class="col-span-2 text-[11px] font-bold tracking-widest uppercase">Bill Amount</div>
                    <div class="col-span-2 text-[11px] font-bold tracking-widest uppercase">Date</div>
                    <div class="col-span-3 text-[11px] font-bold tracking-widest uppercase text-right">Actions</div>
                </div>
                <div class="flex flex-col">
                    ${displayBills.length === 0 ? `
                        <div class="p-12 text-center text-on-surface-variant">
                            <span class="material-symbols-outlined text-4xl mb-2 block opacity-40">receipt_long</span>
                            <p class="font-medium">No bills generated yet</p>
                        </div>
                    ` : displayBills.map((bill, i) => {
                        const bgClass = i % 2 === 0 ? '' : 'bg-white/40';
                        const statusBadge = bill.status === 'paid'
                            ? '<span class="text-[10px] font-bold bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded">PAID</span>'
                            : '<span class="text-[10px] font-bold bg-error-container text-on-error-container px-2 py-0.5 rounded">PENDING</span>';
                        return `
                        <div class="grid grid-cols-1 sm:grid-cols-12 px-6 py-5 sm:py-6 items-center ${bgClass} hover:bg-surface-container-lowest transition-colors duration-200 group gap-2 sm:gap-0">
                            <div class="sm:col-span-3 flex items-center justify-between sm:block">
                                <div>
                                    <span class="block font-semibold text-on-surface">${bill.customerName}</span>
                                    <span class="sm:hidden block text-xs text-on-surface-variant">${bill.tent} · ${new Date(bill.date).toLocaleDateString('en-IN', {month:'short', day:'numeric', year:'numeric'})}</span>
                                </div>
                                <div class="sm:hidden flex gap-2">${statusBadge}</div>
                            </div>
                            <div class="hidden sm:block sm:col-span-2 font-medium text-on-surface-variant">${bill.tent}</div>
                            <div class="sm:col-span-2 flex items-center justify-between sm:block">
                                <span class="font-headline font-bold text-on-primary-fixed">${currency}${bill.amount.toLocaleString('en-IN')}</span>
                                <span class="sm:hidden text-sm text-on-surface-variant">${bill.units} Units</span>
                            </div>
                            <div class="hidden sm:block sm:col-span-2 text-sm text-on-surface-variant">${new Date(bill.date).toLocaleDateString('en-IN', {month:'short', day:'numeric', year:'numeric'})}</div>
                            <div class="sm:col-span-3 flex flex-wrap justify-end gap-2 sm:gap-3 mt-2 sm:mt-0 items-center">
                                ${bill.status === 'pending' ? `
                                    <button onclick="BillHistoryPage.collectPayment('${bill.id}')" class="flex items-center gap-1.5 px-4 py-2 rounded-full bg-secondary text-on-secondary font-bold text-xs hover:opacity-90 active:scale-95 transition-all shadow-sm">
                                        <span class="material-symbols-outlined text-sm">payments</span>
                                        Collect Payment
                                    </button>` : `
                                    <span class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-bold text-xs">
                                        <span class="material-symbols-outlined text-sm filled">verified</span>
                                        Paid
                                    </span>`}
                                <button onclick="BillHistoryPage.downloadPDF('${bill.id}')" class="p-2 rounded-full text-primary hover:bg-primary/10 transition-colors" title="Download PDF">
                                    <span class="material-symbols-outlined text-lg">picture_as_pdf</span>
                                </button>
                                <button onclick="BillHistoryPage.sendWhatsApp('${bill.id}')" class="p-2 rounded-full text-secondary hover:bg-secondary/10 transition-colors" title="Send WhatsApp">
                                    <span class="material-symbols-outlined text-lg">chat</span>
                                </button>
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </section>

            ${!this.showAll && bills.length > 8 ? `
            <div class="mt-8 flex justify-center pb-10">
                <button onclick="BillHistoryPage.toggleShowAll()" class="bg-surface-container-high px-8 py-3 rounded-full text-on-surface font-semibold text-sm hover:bg-surface-container-highest transition-all active:scale-95">
                    View All Transactions (${bills.length})
                </button>
            </div>` : ''}
            ${this.showAll ? `
            <div class="mt-8 flex justify-center pb-10">
                <button onclick="BillHistoryPage.toggleShowAll()" class="bg-surface-container-high px-8 py-3 rounded-full text-on-surface font-semibold text-sm hover:bg-surface-container-highest transition-all active:scale-95">
                    Show Less
                </button>
            </div>` : ''}
        </div>`;
    },

    init() {},
    toggleShowAll() { this.showAll = !this.showAll; App.renderCurrentPage(); },

    collectPayment(billId) {
        const bills = Store.getBills();
        const bill = bills.find(b => b.id === billId);
        if (!bill) return;
        const settings = Store.getSettings();
        const currency = settings.currency || '₹';

        App.showModal(`
            <div class="p-6 md:p-8">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="font-headline font-extrabold text-xl">Collect Payment</h3>
                    <button onclick="App.closeModal()" class="text-on-surface-variant hover:text-on-surface transition-colors">
                        <span class="material-symbols-outlined">close</span>
                    </button>
                </div>

                <!-- Bill Summary Card -->
                <div class="bg-gradient-to-r from-primary to-primary-container text-white p-6 rounded-2xl mb-6">
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <p class="font-bold text-lg">${bill.customerName}</p>
                            <p class="text-sm opacity-80">Tent: ${bill.tent}</p>
                        </div>
                        <span class="text-[10px] font-bold bg-error/80 px-2 py-1 rounded uppercase">Pending</span>
                    </div>
                    <div class="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <p class="text-[10px] uppercase tracking-widest opacity-60">Units Consumed</p>
                            <p class="font-headline font-extrabold text-xl">${bill.units} Units</p>
                        </div>
                        <div>
                            <p class="text-[10px] uppercase tracking-widest opacity-60">Rate</p>
                            <p class="font-headline font-extrabold text-xl">${currency}${bill.rate}/Unit</p>
                        </div>
                    </div>
                    <div class="border-t border-white/20 pt-4">
                        <p class="text-[10px] uppercase tracking-widest opacity-60">Total Amount Due</p>
                        <p class="font-headline font-extrabold text-3xl tracking-tight">${currency}${bill.amount.toLocaleString('en-IN')}</p>
                    </div>
                </div>

                <!-- Payment Method -->
                <div class="space-y-4 mb-6">
                    <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase">Payment Method</label>
                    <div class="grid grid-cols-3 gap-3">
                        <button type="button" class="payment-method-btn active flex flex-col items-center gap-1 p-3 rounded-xl border-2 border-primary bg-primary/5 transition-all" data-method="cash" onclick="BillHistoryPage.selectMethod(this)">
                            <span class="material-symbols-outlined text-primary">payments</span>
                            <span class="text-xs font-bold">Cash</span>
                        </button>
                        <button type="button" class="payment-method-btn flex flex-col items-center gap-1 p-3 rounded-xl border-2 border-outline-variant/30 hover:border-primary/50 transition-all" data-method="upi" onclick="BillHistoryPage.selectMethod(this)">
                            <span class="material-symbols-outlined text-on-surface-variant">qr_code_2</span>
                            <span class="text-xs font-bold">UPI</span>
                        </button>
                        <button type="button" class="payment-method-btn flex flex-col items-center gap-1 p-3 rounded-xl border-2 border-outline-variant/30 hover:border-primary/50 transition-all" data-method="bank" onclick="BillHistoryPage.selectMethod(this)">
                            <span class="material-symbols-outlined text-on-surface-variant">account_balance</span>
                            <span class="text-xs font-bold">Bank</span>
                        </button>
                    </div>
                </div>

                <!-- Note -->
                <div class="space-y-2 mb-6">
                    <label class="block text-[11px] font-bold text-on-surface-variant tracking-widest uppercase">Payment Note (Optional)</label>
                    <input id="payment-note" class="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary text-on-surface text-sm" placeholder="e.g. Received in cash by hand" />
                </div>

                <!-- Actions -->
                <div class="flex gap-3">
                    <button onclick="App.closeModal()" class="flex-1 py-3.5 rounded-full bg-surface-container-low text-on-surface-variant font-bold hover:bg-surface-container transition-colors">Cancel</button>
                    <button onclick="BillHistoryPage.confirmPayment('${bill.id}')" class="flex-1 py-3.5 rounded-full bg-secondary text-on-secondary font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg">
                        <span class="material-symbols-outlined text-sm">check_circle</span>
                        Confirm Payment
                    </button>
                </div>
            </div>
        `);
    },

    selectedPaymentMethod: 'cash',

    selectMethod(btn) {
        document.querySelectorAll('.payment-method-btn').forEach(b => {
            b.classList.remove('active', 'border-primary', 'bg-primary/5');
            b.classList.add('border-outline-variant/30');
            b.querySelector('.material-symbols-outlined').classList.remove('text-primary');
            b.querySelector('.material-symbols-outlined').classList.add('text-on-surface-variant');
        });
        btn.classList.add('active', 'border-primary', 'bg-primary/5');
        btn.classList.remove('border-outline-variant/30');
        btn.querySelector('.material-symbols-outlined').classList.add('text-primary');
        btn.querySelector('.material-symbols-outlined').classList.remove('text-on-surface-variant');
        this.selectedPaymentMethod = btn.dataset.method;
    },

    confirmPayment(billId) {
        const note = document.getElementById('payment-note')?.value || '';
        const method = this.selectedPaymentMethod || 'cash';

        // Update bill status to paid
        const bills = Store.getBills();
        const idx = bills.findIndex(b => b.id === billId);
        if (idx !== -1) {
            bills[idx].status = 'paid';
            bills[idx].paidDate = new Date().toISOString().split('T')[0];
            bills[idx].paymentMethod = method;
            bills[idx].paymentNote = note;
            localStorage.setItem(Store.KEYS.BILLS, JSON.stringify(bills));
        }

        App.closeModal();
        const bill = bills[idx];
        const settings = Store.getSettings();
        const currency = settings.currency || '₹';
        App.toast(`✅ Payment of ${currency}${bill.amount.toLocaleString('en-IN')} received from ${bill.customerName}`, 'success');
        App.renderCurrentPage();
    },

    markPaid(billId) {
        Store.updateBillStatus(billId, 'paid');
        App.toast('Bill marked as paid', 'success');
        App.renderCurrentPage();
    },

    sendWhatsApp(billId) {
        const bills = Store.getBills();
        const bill = bills.find(b => b.id === billId);
        if (!bill) return;
        const settings = Store.getSettings();
        const currency = settings.currency || '₹';
        const c = Store.getCustomer(bill.customerId);
        const phone = c ? c.phone.replace(/\D/g, '') : '';
        const msg = encodeURIComponent(
            `📊 *VoltFlow Pro — Bill Reminder*\n\nDear ${bill.customerName},\nTent: ${bill.tent}\nUnits: ${bill.units} Units\nAmount: ${currency}${bill.amount.toLocaleString('en-IN')}\nDate: ${bill.date}\nStatus: ${bill.status.toUpperCase()}\n\nThank you!\n${settings.companyName}`
        );
        window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
        App.toast('Opening WhatsApp...', 'success');
    },

    downloadPDF(billId) {
        const bills = Store.getBills();
        const bill = bills.find(b => b.id === billId);
        if (!bill) return;
        const settings = Store.getSettings();
        const currency = settings.currency || '₹';

        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            doc.setFillColor(53, 37, 205); doc.rect(0, 0, 210, 40, 'F');
            doc.setTextColor(255, 255, 255); doc.setFontSize(24); doc.setFont('helvetica', 'bold');
            doc.text('ELECTRICITY BILL', 20, 25); doc.setFontSize(10);
            doc.text(settings.companyName || 'VoltFlow Pro', 20, 33);

            doc.setTextColor(25, 28, 29); doc.setFontSize(11);
            let y = 55;
            const addRow = (label, value) => {
                doc.setFont('helvetica', 'bold'); doc.text(label, 20, y);
                doc.setFont('helvetica', 'normal'); doc.text(String(value), 80, y); y += 10;
            };
            addRow('Date:', new Date(bill.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }));
            addRow('Customer:', bill.customerName);
            addRow('Tent:', bill.tent);
            addRow('Prev Reading:', `${bill.prevReading.toLocaleString()} Units`);
            addRow('Curr Reading:', `${bill.currReading.toLocaleString()} Units`);
            addRow('Units:', `${bill.units.toLocaleString()} Units`);
            addRow('Rate:', `${currency}${bill.rate}/Unit`);
            addRow('Status:', bill.status.toUpperCase());

            y += 5; doc.setDrawColor(199, 196, 216); doc.line(20, y, 190, y); y += 12;
            doc.setFont('helvetica', 'bold'); doc.setFontSize(16);
            doc.text('Total:', 20, y);
            doc.setTextColor(53, 37, 205); doc.text(`${currency}${bill.amount.toLocaleString('en-IN')}`, 185, y, { align: 'right' });
            doc.setTextColor(119, 117, 135); doc.setFontSize(8); doc.setFont('helvetica', 'normal');
            doc.text('Generated by VoltFlow Pro', 105, 280, { align: 'center' });

            doc.save(`Bill_${bill.tent}_${bill.date}.pdf`);
            App.toast('PDF downloaded', 'success');
        } catch (err) { console.error(err); App.toast('PDF generation failed', 'error'); }
    }
};
