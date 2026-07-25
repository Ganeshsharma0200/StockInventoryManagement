/* ===== VoltFlow Pro — Reports & Excel Page ===== */

const ReportsPage = {
    render() {
        return `
        <div class="page-enter max-w-6xl mx-auto space-y-12">
            <!-- Hero -->
            <header>
                <h2 class="font-headline font-extrabold text-4xl tracking-tight text-on-surface mb-2">Reports & Data</h2>
                <p class="text-on-surface-variant font-medium">Manage your energy ecosystem data through high-precision exports and bulk processing.</p>
            </header>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                <!-- Export Section -->
                <section class="flex flex-col gap-6">
                    <div class="flex items-center gap-3">
                        <span class="material-symbols-outlined text-primary text-3xl">upload_file</span>
                        <h3 class="font-headline font-bold text-2xl tracking-tight">Export Engine</h3>
                    </div>
                    <div class="bg-surface-container-lowest p-6 md:p-8 rounded-xl card-shadow flex flex-col gap-8">
                        <div class="space-y-6">
                            <div class="space-y-2">
                                <label class="font-label text-[11px] font-semibold tracking-wide uppercase text-on-surface-variant">Report Type</label>
                                <select id="report-type" class="w-full bg-surface-container-low border-none rounded-lg p-4 font-body font-medium text-on-surface focus:ring-2 focus:ring-primary/20">
                                    <option value="consumption">Consumption Analytics Report</option>
                                    <option value="billing">Billing History Summary</option>
                                    <option value="customers">Customer Demographics</option>
                                    <option value="peak">Peak Load Analysis</option>
                                </select>
                            </div>
                            <div class="grid grid-cols-2 gap-4">
                                <div class="space-y-2">
                                    <label class="font-label text-[11px] font-semibold tracking-wide uppercase text-on-surface-variant">Start Date</label>
                                    <input id="report-start" class="w-full bg-surface-container-low border-none rounded-lg p-4 font-body font-medium text-on-surface focus:ring-2 focus:ring-primary/20" type="date" value="2023-01-01"/>
                                </div>
                                <div class="space-y-2">
                                    <label class="font-label text-[11px] font-semibold tracking-wide uppercase text-on-surface-variant">End Date</label>
                                    <input id="report-end" class="w-full bg-surface-container-low border-none rounded-lg p-4 font-body font-medium text-on-surface focus:ring-2 focus:ring-primary/20" type="date" value="${new Date().toISOString().split('T')[0]}"/>
                                </div>
                            </div>
                        </div>
                        <div class="pt-4">
                            <button id="export-excel-btn" class="w-full bg-gradient-to-r from-primary to-primary-container text-on-primary py-4 rounded-full font-headline font-bold text-lg hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                                <span class="material-symbols-outlined">download</span>
                                Download Excel Report
                            </button>
                            <p class="text-center text-[11px] font-medium text-on-surface-variant mt-4 uppercase tracking-widest">Format: .XLSX</p>
                        </div>
                    </div>

                    <!-- Recent Exports -->
                    <div class="space-y-4">
                        <h4 class="font-label text-[11px] font-semibold tracking-wide uppercase text-on-surface-variant px-2">Recent Archives</h4>
                        <div id="recent-exports" class="bg-surface-container-low rounded-xl overflow-hidden">
                            <div class="flex items-center justify-between p-4 text-on-surface-variant text-sm">
                                <span class="italic opacity-60">Export history will appear here</span>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Import Section -->
                <section class="flex flex-col gap-6">
                    <div class="flex items-center gap-3">
                        <span class="material-symbols-outlined text-secondary text-3xl">download_for_offline</span>
                        <h3 class="font-headline font-bold text-2xl tracking-tight">Bulk Import</h3>
                    </div>
                    <div id="drop-zone" class="drop-zone bg-surface-container-lowest p-6 md:p-8 rounded-xl card-shadow border-2 border-dashed border-outline-variant/30 flex flex-col items-center justify-center min-h-[340px] text-center gap-6 group hover:border-primary/50 transition-colors cursor-pointer">
                        <div class="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <span class="material-symbols-outlined text-secondary text-4xl filled">cloud_upload</span>
                        </div>
                        <div class="space-y-2">
                            <p class="font-headline font-bold text-xl">Drop your ledger here</p>
                            <p class="text-on-surface-variant max-w-[240px] mx-auto text-sm">Upload Excel files to bulk-add customers or update meter readings in seconds.</p>
                        </div>
                        <input type="file" id="import-file" accept=".xlsx,.xls,.csv" class="hidden"/>
                        <button id="browse-files-btn" class="bg-on-secondary-fixed-variant text-on-secondary px-8 py-3 rounded-full font-bold text-sm hover:opacity-90 active:scale-95 transition-all">
                            Browse Files
                        </button>
                    </div>

                    <!-- Templates -->
                    <div class="bg-surface-container-low p-6 rounded-xl space-y-4">
                        <div class="flex items-center justify-between">
                            <h4 class="font-headline font-bold text-sm">Required Templates</h4>
                            <span class="text-[10px] font-bold text-secondary uppercase tracking-tighter">Verified formats</span>
                        </div>
                        <div class="grid grid-cols-1 gap-3">
                            <div class="flex items-center justify-between p-3 bg-surface-container-lowest rounded-lg border border-outline-variant/10">
                                <span class="text-xs font-semibold">Bulk_Customer_Onboarding.xlsx</span>
                                <button onclick="ReportsPage.downloadTemplate('customers')" class="material-symbols-outlined text-sm text-on-surface-variant cursor-pointer hover:text-primary transition-colors">file_download</button>
                            </div>
                            <div class="flex items-center justify-between p-3 bg-surface-container-lowest rounded-lg border border-outline-variant/10">
                                <span class="text-xs font-semibold">Meter_Reading_Import_V2.xlsx</span>
                                <button onclick="ReportsPage.downloadTemplate('readings')" class="material-symbols-outlined text-sm text-on-surface-variant cursor-pointer hover:text-primary transition-colors">file_download</button>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <!-- System Status -->
            <div class="bg-indigo-50/50 p-6 md:p-8 rounded-2xl flex flex-col md:flex-row items-center gap-6 md:gap-8 border border-primary/5">
                <div class="flex-1 space-y-2">
                    <h4 class="font-headline font-extrabold text-xl tracking-tight text-primary">Live Data Syncing</h4>
                    <p class="text-on-surface-variant text-sm leading-relaxed">Your database is currently syncing with the regional grid nodes. Large imports (>10k rows) may take up to 2 minutes to process.</p>
                </div>
                <div class="flex gap-4">
                    <div class="text-center bg-surface-container-lowest px-6 py-4 rounded-xl shadow-sm">
                        <p class="text-[10px] font-bold text-on-surface-variant uppercase mb-1">Queue Status</p>
                        <p class="text-2xl font-black text-secondary">Idle</p>
                    </div>
                    <div class="text-center bg-surface-container-lowest px-6 py-4 rounded-xl shadow-sm">
                        <p class="text-[10px] font-bold text-on-surface-variant uppercase mb-1">Records</p>
                        <p class="text-2xl font-black text-primary">${Store.getCustomers().length}</p>
                    </div>
                </div>
            </div>
        </div>`;
    },

    init() {
        const exportBtn = document.getElementById('export-excel-btn');
        const browseBtn = document.getElementById('browse-files-btn');
        const fileInput = document.getElementById('import-file');
        const dropZone = document.getElementById('drop-zone');

        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportExcel());
        }

        if (browseBtn) {
            browseBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                fileInput.click();
            });
        }

        if (dropZone) {
            dropZone.addEventListener('click', () => fileInput.click());

            dropZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                dropZone.classList.add('drag-over');
            });
            dropZone.addEventListener('dragleave', () => {
                dropZone.classList.remove('drag-over');
            });
            dropZone.addEventListener('drop', (e) => {
                e.preventDefault();
                dropZone.classList.remove('drag-over');
                const files = e.dataTransfer.files;
                if (files.length > 0) this.importFile(files[0]);
            });
        }

        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    this.importFile(e.target.files[0]);
                }
            });
        }
    },

    exportExcel() {
        const reportType = document.getElementById('report-type').value;
        const startDate = document.getElementById('report-start').value;
        const endDate = document.getElementById('report-end').value;

        try {
            let data = [];
            let fileName = '';

            if (reportType === 'customers') {
                const customers = Store.getCustomers();
                data = customers.map(c => ({
                    'Name': c.name,
                    'Phone': c.phone,
                    'Tent No.': c.tent,
                    'Previous Reading (Unit)': c.prevReading,
                    'Created At': c.createdAt || 'N/A',
                }));
                fileName = 'Customer_Demographics';
            } else if (reportType === 'billing') {
                const bills = Store.getBills().filter(b => {
                    return b.date >= startDate && b.date <= endDate;
                });
                data = bills.map(b => ({
                    'Customer': b.customerName,
                    'Tent': b.tent,
                    'Prev Reading': b.prevReading,
                    'Curr Reading': b.currReading,
                    'Units': b.units,
                    'Rate (₹/Unit)': b.rate,
                    'Amount (₹)': b.amount,
                    'Date': b.date,
                    'Status': b.status.toUpperCase(),
                }));
                fileName = 'Billing_History';
            } else if (reportType === 'consumption') {
                const bills = Store.getBills().filter(b => b.date >= startDate && b.date <= endDate);
                data = bills.map(b => ({
                    'Customer': b.customerName,
                    'Tent': b.tent,
                    'Units Consumed': b.units,
                    'Date': b.date,
                    'Amount (₹)': b.amount,
                }));
                fileName = 'Consumption_Analytics';
            } else {
                const bills = Store.getBills();
                data = bills.map(b => ({
                    'Customer': b.customerName,
                    'Tent': b.tent,
                    'Peak Usage (Unit)': b.units,
                    'Date': b.date,
                }));
                fileName = 'Peak_Load_Analysis';
            }

            if (data.length === 0) {
                App.toast('No data found for the selected criteria', 'error');
                return;
            }

            const wb = XLSX.utils.book_new();
            const ws = XLSX.utils.json_to_sheet(data);
            XLSX.utils.book_append_sheet(wb, ws, 'Report');
            XLSX.writeFile(wb, `${fileName}_${startDate}_${endDate}.xlsx`);
            App.toast('Excel report downloaded successfully!', 'success');

            // Update recent exports UI
            const el = document.getElementById('recent-exports');
            if (el) {
                el.innerHTML = `
                    <div class="flex items-center justify-between p-4 hover:bg-surface-container transition-colors">
                        <div class="flex items-center gap-4">
                            <span class="material-symbols-outlined text-on-surface-variant">table_chart</span>
                            <div>
                                <p class="font-semibold text-sm">${fileName}.xlsx</p>
                                <p class="text-xs text-on-surface-variant">Generated just now • ${data.length} records</p>
                            </div>
                        </div>
                        <span class="material-symbols-outlined text-primary">check_circle</span>
                    </div>
                `;
            }
        } catch (err) {
            console.error(err);
            App.toast('Export failed. Please try again.', 'error');
        }
    },

    importFile(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const wb = XLSX.read(data, { type: 'array' });
                const ws = wb.Sheets[wb.SheetNames[0]];
                const rows = XLSX.utils.sheet_to_json(ws);

                if (rows.length === 0) {
                    App.toast('File is empty or incorrectly formatted', 'error');
                    return;
                }

                let imported = 0;
                rows.forEach(row => {
                    const name = row['Name'] || row['name'] || row['Customer'] || '';
                    const phone = row['Phone'] || row['phone'] || '';
                    const tent = row['Tent'] || row['tent'] || row['Tent No.'] || row['tent_no'] || '';
                    const reading = parseFloat(row['Reading'] || row['reading'] || row['Previous Reading (Unit)'] || row['Previous Reading (kWh)'] || row['prevReading'] || 0);

                    if (name && tent) {
                        Store.addCustomer({
                            name: String(name).trim(),
                            phone: String(phone).trim() || 'N/A',
                            tent: String(tent).trim().toUpperCase(),
                            prevReading: reading || 0,
                        });
                        imported++;
                    }
                });

                App.toast(`Successfully imported ${imported} customers from ${file.name}`, 'success');
                App.renderCurrentPage();
            } catch (err) {
                console.error(err);
                App.toast('Failed to parse file. Ensure it follows the template format.', 'error');
            }
        };
        reader.readAsArrayBuffer(file);
    },

    downloadTemplate(type) {
        try {
            let data, fileName;
            if (type === 'customers') {
                data = [
                    { 'Name': 'John Doe', 'Phone': '+91 98765 43210', 'Tent No.': 'A-01', 'Previous Reading (Unit)': 0 },
                    { 'Name': 'Jane Smith', 'Phone': '+91 12345 67890', 'Tent No.': 'B-02', 'Previous Reading (Unit)': 100 },
                ];
                fileName = 'Bulk_Customer_Onboarding';
            } else {
                data = [
                    { 'Tent No.': 'A-01', 'Current Reading (Unit)': 250 },
                    { 'Tent No.': 'B-02', 'Current Reading (Unit)': 340 },
                ];
                fileName = 'Meter_Reading_Import_V2';
            }
            const wb = XLSX.utils.book_new();
            const ws = XLSX.utils.json_to_sheet(data);
            XLSX.utils.book_append_sheet(wb, ws, 'Template');
            XLSX.writeFile(wb, `${fileName}.xlsx`);
            App.toast('Template downloaded!', 'success');
        } catch (err) {
            console.error(err);
            App.toast('Template download failed', 'error');
        }
    }
};
