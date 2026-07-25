/* ===== VoltFlow Pro — Generate Bill Page ===== */

const GenerateBillPage = {
    selectedCustomer: null,
    currentReading: 0,
    rate: 8,

    render() {
        const customers = Store.getCustomers();
        const settings = Store.getSettings();
        this.rate = settings.ratePerUnit || 8;
        const currency = settings.currency || '₹';

        const selCust = this.selectedCustomer ? Store.getCustomer(this.selectedCustomer) : customers[0];
        const prevReading = selCust ? selCust.prevReading : 0;
        const units = Math.max(0, this.currentReading - prevReading);
        const total = (units * this.rate).toFixed(2);

        return `
        <div class="page-enter max-w-4xl mx-auto space-y-8">
            <!-- Hero Section -->
            <div class="space-y-2">
                <span class="text-primary font-bold uppercase tracking-widest text-[10px]">Operations Console</span>
                <h2 class="font-headline font-extrabold text-4xl tracking-tight text-on-surface">Generate New Bill</h2>
                <p class="text-on-surface-variant text-lg">Create precise energy invoices with real-time consumption mapping.</p>
            </div>

            <!-- Bento Grid Form Layout -->
            <div class="grid grid-cols-1 md:grid-cols-12 gap-6">
                <!-- Left Column: Input Panel -->
                <div class="md:col-span-7 space-y-6">
                    <div class="bg-surface-container-lowest p-6 md:p-8 rounded-2xl card-shadow space-y-6">
                        <!-- Customer Selection -->
                        <div class="space-y-4">
                            <label class="block font-label text-sm font-semibold text-on-surface-variant uppercase tracking-wider">Select Customer</label>
                            <div class="relative group">
                                <select id="bill-customer" class="w-full bg-surface-container-low border-none rounded-xl py-4 px-5 text-on-surface focus:ring-2 focus:ring-primary-container appearance-none transition-all cursor-pointer">
                                    ${customers.map(c => `<option value="${c.id}" ${(selCust && c.id === selCust.id) ? 'selected' : ''}>${c.name} — ${c.tent}</option>`).join('')}
                                </select>
                                <span class="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">expand_more</span>
                            </div>
                        </div>
                        <!-- Readings -->
                        <div class="grid grid-cols-2 gap-4 md:gap-6">
                            <div class="space-y-3">
                                <label class="block font-label text-xs font-bold text-on-surface-variant uppercase tracking-widest">Previous Reading</label>
                                <div id="prev-reading-display" class="bg-surface-container-low rounded-xl py-4 px-5 font-headline font-bold text-xl text-primary/60">
                                    ${prevReading.toLocaleString()} <span class="text-xs font-normal opacity-50 ml-1 uppercase">Unit</span>
                                </div>
                            </div>
                            <div class="space-y-3">
                                <label class="block font-label text-xs font-bold text-on-surface-variant uppercase tracking-widest">Current Reading</label>
                                <input id="bill-current-reading" class="w-full bg-surface-container-low border-none rounded-xl py-4 px-5 font-headline font-bold text-xl text-on-surface focus:ring-2 focus:ring-primary-container transition-all" placeholder="0" type="number" min="${prevReading}" value="${this.currentReading || ''}"/>
                            </div>
                        </div>
                        <!-- Rate -->
                        <div class="space-y-4">
                            <label class="block font-label text-sm font-semibold text-on-surface-variant uppercase tracking-wider">Rate per Unit</label>
                            <div class="flex items-center gap-4 bg-surface-container-low rounded-xl px-5 py-2">
                                <span class="text-on-surface-variant font-bold">${currency}</span>
                                <input id="bill-rate" class="w-full bg-transparent border-none py-3 text-lg font-bold text-on-surface focus:ring-0" type="text" value="${this.rate}"/>
                                <span class="text-on-surface-variant/50 text-sm whitespace-nowrap">per Unit</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Right Column: Live Summary -->
                <div class="md:col-span-5">
                    <div class="md:sticky md:top-24 bg-primary-container text-on-primary-container p-6 md:p-8 rounded-3xl overflow-hidden relative shadow-2xl">
                        <div class="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
                        <div class="absolute -bottom-8 -left-8 w-32 h-32 bg-secondary-fixed/20 rounded-full blur-2xl"></div>
                        <div class="relative z-10 space-y-8">
                            <div>
                                <span class="text-xs font-bold uppercase tracking-[0.2em] opacity-80">Ledger Preview</span>
                                <h3 class="text-2xl font-headline font-extrabold mt-1">Real-time Summary</h3>
                            </div>
                            <div class="space-y-6">
                                <div class="flex justify-between items-end">
                                    <div class="space-y-1">
                                        <p class="text-xs font-medium opacity-70 uppercase tracking-widest">Units Consumed</p>
                                        <p id="summary-units" class="text-4xl font-headline font-extrabold">${units.toLocaleString()}</p>
                                    </div>
                                    <span class="text-sm font-bold opacity-70 mb-2">Units</span>
                                </div>
                                <div class="h-px bg-white/10"></div>
                                <div class="space-y-1">
                                    <p class="text-xs font-medium opacity-70 uppercase tracking-widest text-secondary-fixed">Estimated Total</p>
                                    <div class="flex items-start">
                                        <span class="text-2xl font-bold mt-2 mr-1">${currency}</span>
                                        <span id="summary-total" class="text-5xl md:text-6xl font-headline font-extrabold tracking-tighter">${total}</span>
                                    </div>
                                </div>
                            </div>
                            <button id="generate-bill-btn" class="w-full bg-secondary-fixed text-on-secondary-fixed font-headline font-bold py-4 md:py-5 rounded-full flex items-center justify-center gap-3 hover:opacity-90 active:scale-95 transition-all shadow-lg disabled:opacity-50" ${units <= 0 ? 'disabled' : ''}>
                                <span class="material-symbols-outlined">bolt</span>
                                Generate Bill
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Action Grid -->
            <div id="bill-actions" class="grid grid-cols-1 md:grid-cols-2 gap-6 pb-10 ${units <= 0 ? 'opacity-50 pointer-events-none' : ''}">
                <button id="whatsapp-btn" class="group bg-surface-container-low hover:bg-surface-container-high p-6 rounded-2xl flex items-center gap-5 transition-all active:scale-[0.98]">
                    <div class="w-14 h-14 rounded-xl bg-[#25D366]/10 text-[#25D366] flex items-center justify-center">
                        <span class="material-symbols-outlined text-3xl">chat_bubble</span>
                    </div>
                    <div class="text-left">
                        <p class="font-headline font-bold text-lg text-on-surface">Send via WhatsApp</p>
                        <p class="text-on-surface-variant text-sm" id="whatsapp-phone">Select a customer first</p>
                    </div>
                    <span class="material-symbols-outlined ml-auto text-on-surface-variant group-hover:translate-x-1 transition-transform">chevron_right</span>
                </button>
                <button id="pdf-btn" class="group bg-surface-container-low hover:bg-surface-container-high p-6 rounded-2xl flex items-center gap-5 transition-all active:scale-[0.98]">
                    <div class="w-14 h-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <span class="material-symbols-outlined text-3xl">picture_as_pdf</span>
                    </div>
                    <div class="text-left">
                        <p class="font-headline font-bold text-lg text-on-surface">Download PDF</p>
                        <p class="text-on-surface-variant text-sm">Official invoice for accounting</p>
                    </div>
                    <span class="material-symbols-outlined ml-auto text-on-surface-variant group-hover:translate-x-1 transition-transform">chevron_right</span>
                </button>
            </div>
        </div>`;
    },

    init() {
        const customerSelect = document.getElementById('bill-customer');
        const currentReadingInput = document.getElementById('bill-current-reading');
        const rateInput = document.getElementById('bill-rate');
        const generateBtn = document.getElementById('generate-bill-btn');
        const whatsappBtn = document.getElementById('whatsapp-btn');
        const pdfBtn = document.getElementById('pdf-btn');

        if (customerSelect) {
            this.selectedCustomer = customerSelect.value;
            this.updatePhoneDisplay();
            customerSelect.addEventListener('change', () => {
                this.selectedCustomer = customerSelect.value;
                this.currentReading = 0;
                App.renderCurrentPage();
            });
        }

        if (currentReadingInput) {
            currentReadingInput.addEventListener('input', () => {
                this.currentReading = parseFloat(currentReadingInput.value) || 0;
                this.updateSummary();
            });
        }
        if (rateInput) {
            rateInput.addEventListener('input', () => {
                this.rate = parseFloat(rateInput.value) || 0;
                this.updateSummary();
            });
        }

        if (generateBtn) generateBtn.addEventListener('click', () => this.generateBill());
        if (whatsappBtn) whatsappBtn.addEventListener('click', () => this.sendWhatsApp());
        if (pdfBtn) pdfBtn.addEventListener('click', () => this.downloadPDF());
    },

    updatePhoneDisplay() {
        const c = Store.getCustomer(this.selectedCustomer);
        const el = document.getElementById('whatsapp-phone');
        if (c && el) el.textContent = `Instant notification to ${c.phone}`;
    },

    updateSummary() {
        const c = Store.getCustomer(this.selectedCustomer);
        if (!c) return;
        const units = Math.max(0, this.currentReading - c.prevReading);
        const total = (units * this.rate).toFixed(2);
        const unitsEl = document.getElementById('summary-units');
        const totalEl = document.getElementById('summary-total');
        const btn = document.getElementById('generate-bill-btn');
        const actions = document.getElementById('bill-actions');

        if (unitsEl) unitsEl.textContent = units.toLocaleString();
        if (totalEl) totalEl.textContent = total;
        if (btn) btn.disabled = units <= 0;
        if (actions) {
            if (units <= 0) actions.classList.add('opacity-50', 'pointer-events-none');
            else actions.classList.remove('opacity-50', 'pointer-events-none');
        }
    },

    generateBill() {
        const c = Store.getCustomer(this.selectedCustomer);
        if (!c) return App.toast('Select a customer', 'error');
        const units = Math.max(0, this.currentReading - c.prevReading);
        if (units <= 0) return App.toast('Current reading must be greater than previous', 'error');
        const settings = Store.getSettings();
        const currency = settings.currency || '₹';

        const bill = {
            customerId: c.id, customerName: c.name, tent: c.tent,
            prevReading: c.prevReading, currReading: this.currentReading,
            units, rate: this.rate, amount: parseFloat((units * this.rate).toFixed(2)), status: 'pending',
        };

        Store.addBill(bill);
        App.toast(`Bill of ${currency}${bill.amount.toLocaleString('en-IN')} generated for ${c.name}`, 'success');
        this.currentReading = 0;
        this.selectedCustomer = null;
        App.renderCurrentPage();
    },

    sendWhatsApp() {
        const c = Store.getCustomer(this.selectedCustomer);
        if (!c) return;
        const units = Math.max(0, this.currentReading - c.prevReading);
        const total = (units * this.rate).toFixed(2);
        const settings = Store.getSettings();
        const currency = settings.currency || '₹';
        const msg = encodeURIComponent(
            `📊 *VoltFlow Pro - Electricity Bill*\n\n` +
            `Dear ${c.name},\n\n` +
            `🏕️ Tent: ${c.tent}\n` +
            `📖 Previous Reading: ${c.prevReading} Units\n` +
            `📖 Current Reading: ${this.currentReading} Units\n` +
            `⚡ Units Consumed: ${units} Units\n` +
            `💰 Rate: ${currency}${this.rate}/Unit\n\n` +
            `💵 *Total Amount: ${currency}${total}*\n\n` +
            `Thank you!\n${settings.companyName}`
        );
        const phone = c.phone.replace(/\D/g, '');
        window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
        App.toast('Opening WhatsApp...', 'success');
    },

    downloadPDF() {
        const c = Store.getCustomer(this.selectedCustomer);
        if (!c) return;
        const units = Math.max(0, this.currentReading - c.prevReading);
        const total = (units * this.rate).toFixed(2);
        const settings = Store.getSettings();
        const currency = settings.currency || '₹';

        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            doc.setFillColor(53, 37, 205);
            doc.rect(0, 0, 210, 40, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(24);
            doc.setFont('helvetica', 'bold');
            doc.text('ELECTRICITY BILL', 20, 25);
            doc.setFontSize(10);
            doc.text(settings.companyName || 'VoltFlow Pro', 20, 33);

            doc.setTextColor(25, 28, 29);
            doc.setFontSize(11);
            let y = 55;

            doc.setFont('helvetica', 'bold'); doc.text('Bill Date:', 20, y);
            doc.setFont('helvetica', 'normal'); doc.text(new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }), 70, y); y += 10;
            doc.setFont('helvetica', 'bold'); doc.text('Customer:', 20, y);
            doc.setFont('helvetica', 'normal'); doc.text(c.name, 70, y); y += 8;
            doc.setFont('helvetica', 'bold'); doc.text('Tent No.:', 20, y);
            doc.setFont('helvetica', 'normal'); doc.text(c.tent, 70, y); y += 8;
            doc.setFont('helvetica', 'bold'); doc.text('Phone:', 20, y);
            doc.setFont('helvetica', 'normal'); doc.text(c.phone, 70, y); y += 15;

            doc.setDrawColor(199, 196, 216); doc.line(20, y, 190, y); y += 10;
            doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('Consumption Details', 20, y); y += 10;
            doc.setFontSize(10);
            doc.setFillColor(243, 244, 245); doc.rect(20, y, 170, 10, 'F');
            doc.text('Description', 25, y + 7); doc.text('Value', 160, y + 7, { align: 'right' }); y += 14;

            const rows = [
                ['Previous Reading', `${c.prevReading.toLocaleString()} Units`],
                ['Current Reading', `${this.currentReading.toLocaleString()} Units`],
                ['Units Consumed', `${units.toLocaleString()} Units`],
                ['Rate per Unit', `${currency}${this.rate}`],
            ];
            doc.setFont('helvetica', 'normal');
            rows.forEach(([label, value]) => { doc.text(label, 25, y + 5); doc.text(value, 185, y + 5, { align: 'right' }); y += 10; });

            y += 5; doc.setDrawColor(199, 196, 216); doc.line(20, y, 190, y); y += 10;
            doc.setFont('helvetica', 'bold'); doc.setFontSize(16);
            doc.text('Total Amount:', 25, y + 5);
            doc.setTextColor(53, 37, 205); doc.text(`${currency}${total}`, 185, y + 5, { align: 'right' });
            doc.setTextColor(119, 117, 135); doc.setFontSize(8); doc.setFont('helvetica', 'normal');
            doc.text('Generated by VoltFlow Pro', 105, 280, { align: 'center' });

            doc.save(`Bill_${c.tent}_${new Date().toISOString().split('T')[0]}.pdf`);
            App.toast('PDF downloaded successfully', 'success');
        } catch (err) {
            console.error(err);
            App.toast('PDF generation failed. Please try again.', 'error');
        }
    }
};
