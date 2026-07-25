/* ===== VoltFlow Pro — Settings Page ===== */

const SettingsPage = {
    render() {
        const settings = Store.getSettings();

        return `
        <div class="page-enter max-w-4xl mx-auto">
            <!-- Editorial Header -->
            <div class="mb-10">
                <span class="text-primary font-bold tracking-widest text-[11px] uppercase mb-2 block">System Configuration</span>
                <h1 class="text-4xl font-extrabold tracking-tight text-on-surface mb-2 font-headline">Global Settings</h1>
                <p class="text-on-surface-variant max-w-lg leading-relaxed">Manage your operational parameters, API integrations, and brand identity from a central luminous ledger.</p>
            </div>

            <form id="settings-form" class="space-y-8">
                <!-- Section: Core Metering -->
                <section>
                    <div class="flex items-center gap-3 mb-6">
                        <div class="w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center text-primary">
                            <span class="material-symbols-outlined filled">bolt</span>
                        </div>
                        <h2 class="text-xl font-bold font-headline">Core Metering</h2>
                    </div>
                    <div class="bg-surface-container-lowest p-6 md:p-8 rounded-xl">
                        <div class="max-w-md">
                            <label class="block text-sm font-semibold text-on-surface-variant mb-3 tracking-wide uppercase">Default Rate per Unit (INR)</label>
                            <div class="relative">
                                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-bold">₹</span>
                                <input id="settings-rate" class="w-full bg-surface-container-low border-none rounded-xl py-4 pl-10 pr-4 text-xl font-bold focus:ring-2 focus:ring-primary text-on-surface" type="text" value="${settings.ratePerUnit || 8}" placeholder="8"/>
                            </div>
                            <p class="mt-3 text-xs text-on-surface-variant italic">This rate is applied globally unless overridden at the individual meter level.</p>
                        </div>
                    </div>
                </section>

                <!-- Section: Communications API -->
                <section>
                    <div class="flex items-center gap-3 mb-6">
                        <div class="w-10 h-10 rounded-xl bg-tertiary-fixed flex items-center justify-center text-tertiary">
                            <span class="material-symbols-outlined filled">api</span>
                        </div>
                        <h2 class="text-xl font-bold font-headline">Communications API</h2>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <!-- WhatsApp -->
                        <div class="bg-surface-container-lowest p-6 md:p-8 rounded-xl border-l-4 border-secondary">
                            <div class="flex items-center gap-2 mb-4">
                                <span class="material-symbols-outlined text-secondary text-lg">chat_bubble</span>
                                <h3 class="font-bold text-on-surface">WhatsApp API</h3>
                            </div>
                            <label class="block text-[11px] font-bold text-on-surface-variant mb-2 tracking-widest uppercase">API Secret Key</label>
                            <input id="settings-whatsapp" class="w-full bg-surface-container-low border-none rounded-lg py-3 px-4 text-sm font-mono focus:ring-2 focus:ring-secondary" type="password" value="${settings.whatsappApiKey || ''}" placeholder="Enter API key"/>
                        </div>
                        <!-- Twilio -->
                        <div class="bg-surface-container-lowest p-6 md:p-8 rounded-xl border-l-4 border-error">
                            <div class="flex items-center gap-2 mb-4">
                                <span class="material-symbols-outlined text-error text-lg">phone_iphone</span>
                                <h3 class="font-bold text-on-surface">Twilio Integration</h3>
                            </div>
                            <div class="space-y-4">
                                <div>
                                    <label class="block text-[11px] font-bold text-on-surface-variant mb-2 tracking-widest uppercase">SID</label>
                                    <input id="settings-twilio-sid" class="w-full bg-surface-container-low border-none rounded-lg py-3 px-4 text-sm font-mono focus:ring-2 focus:ring-error" type="text" value="${settings.twilioSid || ''}" placeholder="ACxxxxxxxxxxxxxxxx"/>
                                </div>
                                <div>
                                    <label class="block text-[11px] font-bold text-on-surface-variant mb-2 tracking-widest uppercase">Auth Token</label>
                                    <input id="settings-twilio-token" class="w-full bg-surface-container-low border-none rounded-lg py-3 px-4 text-sm font-mono focus:ring-2 focus:ring-error" type="password" value="${settings.twilioAuthToken || ''}" placeholder="Enter auth token"/>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Section: Company Identity -->
                <section>
                    <div class="flex items-center gap-3 mb-6">
                        <div class="w-10 h-10 rounded-xl bg-secondary-fixed flex items-center justify-center text-on-secondary-container">
                            <span class="material-symbols-outlined filled">domain</span>
                        </div>
                        <h2 class="text-xl font-bold font-headline">Company Identity</h2>
                    </div>
                    <div class="bg-surface-container-lowest p-6 md:p-8 rounded-xl">
                        <div class="flex flex-col md:flex-row gap-8 md:gap-10 items-start">
                            <div class="w-full md:w-1/3">
                                <label class="block text-[11px] font-bold text-on-surface-variant mb-4 tracking-widest uppercase">Brand Logo</label>
                                <div class="relative group cursor-pointer aspect-square rounded-2xl bg-surface-container-low border-2 border-dashed border-outline-variant flex flex-col items-center justify-center overflow-hidden hover:border-primary transition-colors" id="logo-upload-zone">
                                    ${settings.companyLogo
                                        ? `<img src="${settings.companyLogo}" alt="Company Logo" class="w-full h-full object-contain p-4"/>`
                                        : `<span class="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2">add_photo_alternate</span>
                                           <span class="text-xs text-on-surface-variant/60 font-medium">Upload Logo</span>`
                                    }
                                    <div class="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity backdrop-blur-sm">
                                        <span class="text-primary font-bold text-sm bg-white px-4 py-2 rounded-full shadow-lg">Change Logo</span>
                                    </div>
                                    <input type="file" id="logo-file" accept="image/*" class="hidden"/>
                                </div>
                            </div>
                            <div class="flex-1 w-full space-y-6">
                                <div>
                                    <label class="block text-[11px] font-bold text-on-surface-variant mb-2 tracking-widest uppercase">Company Name</label>
                                    <input id="settings-company-name" class="w-full bg-surface-container-low border-none rounded-xl py-4 px-6 text-lg font-bold focus:ring-2 focus:ring-primary text-on-surface" type="text" value="${settings.companyName || ''}"/>
                                </div>
                                <div>
                                    <label class="block text-[11px] font-bold text-on-surface-variant mb-2 tracking-widest uppercase">Business Address</label>
                                    <textarea id="settings-address" class="w-full bg-surface-container-low border-none rounded-xl py-4 px-6 text-sm focus:ring-2 focus:ring-primary text-on-surface" rows="3">${settings.companyAddress || ''}</textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Save Action -->
                <div class="flex justify-end pt-6 pb-12">
                    <button type="submit" class="bg-gradient-to-r from-primary to-primary-container text-white px-10 py-4 rounded-full font-bold text-lg shadow-[0_24px_48px_-12px_rgba(53,37,205,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center gap-3">
                        <span class="material-symbols-outlined filled">save</span>
                        Save Settings
                    </button>
                </div>
            </form>

            <!-- Danger Zone -->
            <section class="border-t border-outline-variant/20 pt-8 pb-12">
                <h3 class="text-sm font-bold uppercase tracking-widest text-error mb-4">Danger Zone</h3>
                <div class="flex flex-col sm:flex-row gap-4">
                    <button onclick="SettingsPage.resetData()" class="px-6 py-3 rounded-xl border-2 border-error/30 text-error font-bold text-sm hover:bg-error-container transition-colors">
                        Reset All Data
                    </button>
                    <button onclick="SettingsPage.exportBackup()" class="px-6 py-3 rounded-xl border-2 border-outline-variant/30 text-on-surface-variant font-bold text-sm hover:bg-surface-container-high transition-colors">
                        Export Backup (JSON)
                    </button>
                </div>
            </section>
        </div>`;
    },

    init() {
        const form = document.getElementById('settings-form');
        const logoZone = document.getElementById('logo-upload-zone');
        const logoFile = document.getElementById('logo-file');

        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSettings();
            });
        }

        if (logoZone && logoFile) {
            logoZone.addEventListener('click', () => logoFile.click());
            logoFile.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                        Store.updateSettings({ companyLogo: ev.target.result });
                        App.toast('Logo updated', 'success');
                        App.renderCurrentPage();
                    };
                    reader.readAsDataURL(e.target.files[0]);
                }
            });
        }
    },

    saveSettings() {
        const data = {
            ratePerUnit: parseFloat(document.getElementById('settings-rate').value) || 8,
            companyName: document.getElementById('settings-company-name').value.trim(),
            companyAddress: document.getElementById('settings-address').value.trim(),
            whatsappApiKey: document.getElementById('settings-whatsapp').value,
            twilioSid: document.getElementById('settings-twilio-sid').value,
            twilioAuthToken: document.getElementById('settings-twilio-token').value,
        };
        Store.updateSettings(data);
        App.toast('Settings saved successfully!', 'success');
    },

    resetData() {
        App.showModal(`
            <div class="p-8 text-center">
                <div class="w-16 h-16 bg-error-container rounded-full flex items-center justify-center mx-auto mb-4">
                    <span class="material-symbols-outlined text-error text-3xl">warning</span>
                </div>
                <h3 class="font-headline font-extrabold text-xl mb-2">Reset All Data?</h3>
                <p class="text-on-surface-variant mb-6">This will delete all customers, bills, and settings. This cannot be undone.</p>
                <div class="flex gap-3">
                    <button onclick="App.closeModal()" class="flex-1 py-3 rounded-full bg-surface-container-low text-on-surface-variant font-bold hover:bg-surface-container transition-colors">Cancel</button>
                    <button onclick="SettingsPage.confirmReset()" class="flex-1 py-3 rounded-full bg-error text-on-error font-bold hover:opacity-90 transition-all">Reset Everything</button>
                </div>
            </div>
        `);
    },

    confirmReset() {
        localStorage.removeItem(Store.KEYS.CUSTOMERS);
        localStorage.removeItem(Store.KEYS.BILLS);
        localStorage.removeItem(Store.KEYS.SETTINGS);
        Store.init();
        App.closeModal();
        App.toast('All data has been reset to defaults', 'success');
        App.renderCurrentPage();
    },

    exportBackup() {
        const backup = {
            customers: Store.getCustomers(),
            bills: Store.getBills(),
            settings: Store.getSettings(),
            exportDate: new Date().toISOString(),
        };
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `VoltFlow_Backup_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        App.toast('Backup exported successfully', 'success');
    }
};
