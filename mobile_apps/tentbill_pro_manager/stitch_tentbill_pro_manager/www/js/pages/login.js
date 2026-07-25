/* ===== VoltFlow Pro — Login + Signup Page ===== */

const LoginPage = {
    isSignup: false,

    render() {
        const remembered = Store.getRemember();
        const emailVal = (!this.isSignup && remembered) ? remembered.email : '';
        const checkedAttr = (!this.isSignup && remembered) ? 'checked' : '';

        const loginForm = `
            <div id="login-error" class="hidden mb-4 p-4 bg-error-container text-on-error-container rounded-xl text-sm font-medium flex items-center gap-2">
                <span class="material-symbols-outlined text-lg">error</span>
                <span>Invalid email or password. Try admin@voltflow.com / admin123</span>
            </div>
            <form id="login-form" class="space-y-6">
                <div class="space-y-2">
                    <label class="block font-label text-sm font-semibold text-on-surface-variant uppercase tracking-wider" for="login-email">Email Address</label>
                    <div class="relative group">
                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <span class="material-symbols-outlined text-outline group-focus-within:text-primary">mail</span>
                        </div>
                        <input class="block w-full pl-12 pr-4 py-4 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all text-on-surface placeholder:text-outline/50" id="login-email" name="email" placeholder="name@company.com" required type="email" value="${emailVal}"/>
                    </div>
                </div>
                <div class="space-y-2">
                    <div class="flex justify-between items-center">
                        <label class="block font-label text-sm font-semibold text-on-surface-variant uppercase tracking-wider" for="login-password">Password</label>
                        <a class="text-primary font-semibold text-sm hover:underline cursor-pointer" onclick="App.toast('Reset link sent to your email','info')">Forgot Password?</a>
                    </div>
                    <div class="relative group">
                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <span class="material-symbols-outlined text-outline group-focus-within:text-primary">lock</span>
                        </div>
                        <input class="block w-full pl-12 pr-12 py-4 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all text-on-surface placeholder:text-outline/50" id="login-password" name="password" placeholder="••••••••" required type="password"/>
                        <div class="absolute inset-y-0 right-0 pr-4 flex items-center">
                            <button class="text-outline hover:text-on-surface transition-colors" type="button" id="toggle-password">
                                <span class="material-symbols-outlined">visibility</span>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="flex items-center">
                    <input class="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary bg-surface-container-low" id="remember" name="remember" type="checkbox" ${checkedAttr}/>
                    <label class="ml-3 text-sm font-medium text-on-surface-variant" for="remember">Remember this device</label>
                </div>
                <button class="w-full bg-gradient-to-r from-primary to-primary-container text-on-primary py-4 rounded-full font-headline font-bold text-lg editorial-shadow hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group" type="submit">
                    Login
                    <span class="material-symbols-outlined transition-transform group-hover:translate-x-1">arrow_forward</span>
                </button>
            </form>
            <div class="relative my-10">
                <div aria-hidden="true" class="absolute inset-0 flex items-center">
                    <div class="w-full border-t border-outline-variant opacity-30"></div>
                </div>
                <div class="relative flex justify-center text-sm font-label uppercase tracking-widest">
                    <span class="bg-surface px-4 text-on-surface-variant">Enterprise Sign In</span>
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <button onclick="App.toast('SSO login not configured yet','info')" class="flex items-center justify-center gap-3 py-3 border-none bg-surface-container-low hover:bg-surface-container-high rounded-xl transition-colors font-semibold text-on-surface">
                    <span class="material-symbols-outlined text-on-surface-variant">hub</span> SSO
                </button>
                <button onclick="App.toast('Passkey not configured yet','info')" class="flex items-center justify-center gap-3 py-3 border-none bg-surface-container-low hover:bg-surface-container-high rounded-xl transition-colors font-semibold text-on-surface">
                    <span class="material-symbols-outlined text-on-surface-variant">key</span> Passkey
                </button>
            </div>
            <footer class="mt-auto pt-12 text-center">
                <p class="text-on-surface-variant text-sm font-medium">
                    Don't have an account? <a class="text-secondary font-bold hover:underline ml-1 cursor-pointer" onclick="LoginPage.toggleSignup()">Create Account</a>
                </p>
            </footer>`;

        const signupForm = `
            <div id="signup-error" class="hidden mb-4 p-4 bg-error-container text-on-error-container rounded-xl text-sm font-medium flex items-center gap-2">
                <span class="material-symbols-outlined text-lg">error</span>
                <span id="signup-error-msg">Something went wrong</span>
            </div>
            <form id="signup-form" class="space-y-5">
                <div class="space-y-2">
                    <label class="block font-label text-sm font-semibold text-on-surface-variant uppercase tracking-wider" for="signup-name">Full Name</label>
                    <div class="relative group">
                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <span class="material-symbols-outlined text-outline group-focus-within:text-primary">person</span>
                        </div>
                        <input class="block w-full pl-12 pr-4 py-4 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all text-on-surface placeholder:text-outline/50" id="signup-name" placeholder="Your full name" required type="text"/>
                    </div>
                </div>
                <div class="space-y-2">
                    <label class="block font-label text-sm font-semibold text-on-surface-variant uppercase tracking-wider" for="signup-email">Email Address</label>
                    <div class="relative group">
                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <span class="material-symbols-outlined text-outline group-focus-within:text-primary">mail</span>
                        </div>
                        <input class="block w-full pl-12 pr-4 py-4 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all text-on-surface placeholder:text-outline/50" id="signup-email" placeholder="name@company.com" required type="email"/>
                    </div>
                </div>
                <div class="space-y-2">
                    <label class="block font-label text-sm font-semibold text-on-surface-variant uppercase tracking-wider" for="signup-phone">Phone Number</label>
                    <div class="relative group">
                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <span class="material-symbols-outlined text-outline group-focus-within:text-primary">phone</span>
                        </div>
                        <input class="block w-full pl-12 pr-4 py-4 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all text-on-surface placeholder:text-outline/50" id="signup-phone" placeholder="+91 98765 43210" type="tel"/>
                    </div>
                </div>
                <div class="space-y-2">
                    <label class="block font-label text-sm font-semibold text-on-surface-variant uppercase tracking-wider" for="signup-password">Password</label>
                    <div class="relative group">
                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <span class="material-symbols-outlined text-outline group-focus-within:text-primary">lock</span>
                        </div>
                        <input class="block w-full pl-12 pr-12 py-4 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all text-on-surface placeholder:text-outline/50" id="signup-password" placeholder="Min 6 characters" required type="password" minlength="6"/>
                        <div class="absolute inset-y-0 right-0 pr-4 flex items-center">
                            <button class="text-outline hover:text-on-surface transition-colors" type="button" id="toggle-signup-password">
                                <span class="material-symbols-outlined">visibility</span>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="space-y-2">
                    <label class="block font-label text-sm font-semibold text-on-surface-variant uppercase tracking-wider" for="signup-confirm">Confirm Password</label>
                    <div class="relative group">
                        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <span class="material-symbols-outlined text-outline group-focus-within:text-primary">lock</span>
                        </div>
                        <input class="block w-full pl-12 pr-4 py-4 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all text-on-surface placeholder:text-outline/50" id="signup-confirm" placeholder="Re-enter password" required type="password" minlength="6"/>
                    </div>
                </div>
                <button class="w-full bg-gradient-to-r from-secondary to-secondary-container text-on-secondary py-4 rounded-full font-headline font-bold text-lg editorial-shadow hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group" type="submit">
                    Create Account
                    <span class="material-symbols-outlined transition-transform group-hover:translate-x-1">arrow_forward</span>
                </button>
            </form>
            <footer class="mt-auto pt-8 text-center">
                <p class="text-on-surface-variant text-sm font-medium">
                    Already have an account? <a class="text-primary font-bold hover:underline ml-1 cursor-pointer" onclick="LoginPage.toggleSignup()">Login</a>
                </p>
            </footer>`;

        return `
        <div class="min-h-screen flex flex-col md:flex-row overflow-hidden">
            <!-- Left Narrative Column (Hero) -->
            <section class="hidden md:flex md:w-1/2 lg:w-3/5 bg-primary relative items-center justify-center p-12 overflow-hidden">
                <div class="absolute inset-0 z-0 opacity-40 mix-blend-overlay">
                    <img class="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA7JwCffPOUbdIHBcags5rF8lBJE4DvvfrbSFgRdr69BlYk4Gts_oLZYt8GB-fHVy9FyghBtTH1egUwjF329Gqr65HUSooq3vhCtX8g_-gJ6117bn2uiJ0Mvd4813bY3wqK-iNZg_2EmmAQT1fIGiceFvw8BCViYujj5ugG_3M9l5K5Gh9CE3Da1vsZjhpvW77I02JPx23oGjppY3swOa3ALQyCh7RGF9VIG0Q0WddJ0gDbgEFaWw0C-CHVRKrRbLNto4-PerlAfsc" alt="Abstract energy visualization"/>
                </div>
                <div class="relative z-10 glass-panel p-8 rounded-xl editorial-shadow max-w-md">
                    <div class="flex items-center gap-4 mb-6">
                        <div class="w-12 h-12 rounded-full bg-secondary-fixed flex items-center justify-center">
                            <span class="material-symbols-outlined text-on-secondary-fixed filled">bolt</span>
                        </div>
                        <div>
                            <p class="font-label text-xs uppercase tracking-widest text-on-surface-variant">Live System Status</p>
                            <p class="font-headline text-lg font-bold text-on-surface">Efficiency Optimized</p>
                        </div>
                    </div>
                    <div class="space-y-4">
                        <div class="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                            <div class="h-full bg-secondary w-3/4 rounded-full"></div>
                        </div>
                        <div class="flex justify-between items-end">
                            <span class="font-label text-sm text-on-surface-variant">Current Flow Rate</span>
                            <span class="font-headline text-2xl font-extrabold text-primary">84.2 kW</span>
                        </div>
                    </div>
                </div>
                <div class="absolute bottom-12 left-12 z-10">
                    <h1 class="font-headline text-4xl lg:text-6xl font-extrabold text-on-primary tracking-tighter leading-none mb-4">VoltFlow Pro</h1>
                    <p class="text-primary-fixed text-lg max-w-xs font-medium">The Luminous Ledger for next-generation energy management.</p>
                </div>
            </section>

            <!-- Right Form Column -->
            <main class="w-full md:w-1/2 lg:w-2/5 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20 bg-surface relative min-h-screen overflow-y-auto">
                <div class="md:hidden flex items-center gap-2 mb-8">
                    <div class="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                        <span class="material-symbols-outlined text-white filled">electric_bolt</span>
                    </div>
                    <span class="font-headline font-extrabold text-2xl tracking-tighter text-primary">VoltFlow Pro</span>
                </div>
                <header class="mb-8">
                    <h2 class="font-headline text-3xl font-extrabold text-on-surface tracking-tight mb-2">${this.isSignup ? 'Create Account' : 'Tent Electricity Manager'}</h2>
                    <p class="text-on-surface-variant text-base">${this.isSignup ? 'Sign up to start managing your tent electricity.' : 'Access your real-time consumption dashboard.'}</p>
                </header>
                ${this.isSignup ? signupForm : loginForm}
            </main>
        </div>`;
    },

    init() {
        if (this.isSignup) {
            this.initSignup();
        } else {
            this.initLogin();
        }
    },

    initLogin() {
        const form = document.getElementById('login-form');
        const togglePw = document.getElementById('toggle-password');
        const pwInput = document.getElementById('login-password');
        const errorBox = document.getElementById('login-error');

        if (togglePw) {
            togglePw.addEventListener('click', () => {
                const isPassword = pwInput.type === 'password';
                pwInput.type = isPassword ? 'text' : 'password';
                togglePw.querySelector('.material-symbols-outlined').textContent = isPassword ? 'visibility_off' : 'visibility';
            });
        }

        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = document.getElementById('login-email').value.trim();
                const password = pwInput.value;
                const remember = document.getElementById('remember').checked;

                if (Store.login(email, password)) {
                    if (remember) Store.setRemember(email);
                    else Store.clearRemember();
                    errorBox.classList.add('hidden');
                    window.location.hash = '#/dashboard';
                    App.showApp();
                } else {
                    errorBox.classList.remove('hidden');
                    pwInput.value = '';
                    pwInput.focus();
                }
            });
        }
    },

    initSignup() {
        const form = document.getElementById('signup-form');
        const togglePw = document.getElementById('toggle-signup-password');
        const pwInput = document.getElementById('signup-password');
        const errorBox = document.getElementById('signup-error');
        const errorMsg = document.getElementById('signup-error-msg');

        if (togglePw) {
            togglePw.addEventListener('click', () => {
                const isPassword = pwInput.type === 'password';
                pwInput.type = isPassword ? 'text' : 'password';
                togglePw.querySelector('.material-symbols-outlined').textContent = isPassword ? 'visibility_off' : 'visibility';
            });
        }

        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = document.getElementById('signup-name').value.trim();
                const email = document.getElementById('signup-email').value.trim();
                const phone = document.getElementById('signup-phone').value.trim();
                const password = pwInput.value;
                const confirm = document.getElementById('signup-confirm').value;

                if (password !== confirm) {
                    errorMsg.textContent = 'Passwords do not match';
                    errorBox.classList.remove('hidden');
                    return;
                }
                if (password.length < 6) {
                    errorMsg.textContent = 'Password must be at least 6 characters';
                    errorBox.classList.remove('hidden');
                    return;
                }

                const result = Store.signup(name, email, password, phone);
                if (result.success) {
                    errorBox.classList.add('hidden');
                    App.toast('Account created successfully! Welcome!', 'success');
                    window.location.hash = '#/dashboard';
                    App.showApp();
                } else {
                    errorMsg.textContent = result.error || 'Signup failed';
                    errorBox.classList.remove('hidden');
                }
            });
        }
    },

    toggleSignup() {
        this.isSignup = !this.isSignup;
        const loginPage = document.getElementById('login-page');
        loginPage.innerHTML = this.render();
        this.init();
    }
};
