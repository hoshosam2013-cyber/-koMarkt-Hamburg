function toggleAuthTab(tab) {
    const loginBtn = document.getElementById('loginTabBtn');
    const registerBtn = document.getElementById('registerTabBtn');
    const loginForm = document.getElementById('loginFormArea');
    const registerForm = document.getElementById('registerFormArea');
    const errorMsg = document.getElementById('loginErrorMsg');
    
    if (errorMsg) errorMsg.style.display = 'none';

    if (tab === 'register') {
        if (loginBtn) {
            loginBtn.style.borderBottom = 'none';
            loginBtn.style.color = '#888';
        }
        if (registerBtn) {
            registerBtn.style.borderBottom = '3px solid var(--primary-color)';
            registerBtn.style.color = 'var(--primary-color)';
        }
        if (loginForm) loginForm.style.display = 'none';
        if (registerForm) registerForm.style.display = 'block';
    } else {
        if (registerBtn) {
            registerBtn.style.borderBottom = 'none';
            registerBtn.style.color = '#888';
        }
        if (loginBtn) {
            loginBtn.style.borderBottom = '3px solid var(--primary-color)';
            loginBtn.style.color = 'var(--primary-color)';
        }
        if (loginForm) loginForm.style.display = 'block';
        if (registerForm) registerForm.style.display = 'none';
    }
}

function handleLoginSubmit() {
    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const errorMsg = document.getElementById('loginErrorMsg');
    
    if (!emailInput || !passwordInput) return;
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    
    if (!email || !password) {
        if (errorMsg) {
            errorMsg.innerText = "Bitte E-Mail und Passwort eingeben.";
            errorMsg.style.display = 'block';
        }
        return;
    }

    fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.message || 'Anmeldung fehlgeschlagen') });
        }
        return res.json();
    })
    .then(data => {
        sessionStorage.setItem('auth_role', data.user.role);
        sessionStorage.setItem('auth_name', data.user.name);
        sessionStorage.setItem('auth_email', data.user.email);
        
        if (data.user.role === 'admin') {
            window.location.replace('/admin');
        } else {
            document.documentElement.style.display = '';
            const overlay = document.getElementById('globalLoginOverlay');
            if (overlay) overlay.style.display = 'none';
            
            if (typeof showToast === 'function') {
                showToast(`Willkommen zurück, ${data.user.name}!`);
            }
            window.location.reload();
        }
    })
    .catch(err => {
        if (errorMsg) {
            errorMsg.innerText = err.message;
            errorMsg.style.display = 'block';
        }
    });
}

function handleRegisterSubmit() {
    const nameInput = document.getElementById('registerName');
    const emailInput = document.getElementById('registerEmail');
    const passwordInput = document.getElementById('registerPassword');
    const errorMsg = document.getElementById('loginErrorMsg');
    
    if (!nameInput || !emailInput || !passwordInput) return;
    
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    
    if (!email || !password || !name) {
        if (errorMsg) {
            errorMsg.innerText = "Bitte alle Felder ausfüllen.";
            errorMsg.style.display = 'block';
        }
        return;
    }

    if (password.length < 4) {
        if (errorMsg) {
            errorMsg.innerText = "Passwort muss mindestens 4 Zeichen lang sein.";
            errorMsg.style.display = 'block';
        }
        return;
    }

    fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.message || 'Registrierung fehlgeschlagen') });
        }
        return res.json();
    })
    .then(data => {
        sessionStorage.setItem('auth_role', data.user.role);
        sessionStorage.setItem('auth_name', data.user.name);
        sessionStorage.setItem('auth_email', data.user.email);
        
        document.documentElement.style.display = '';
        const overlay = document.getElementById('globalLoginOverlay');
        if (overlay) overlay.style.display = 'none';
        
        if (typeof showToast === 'function') {
            showToast(`Konto erstellt! Willkommen, ${data.user.name}!`);
        }
        window.location.reload();
    })
    .catch(err => {
        if (errorMsg) {
            errorMsg.innerText = err.message;
            errorMsg.style.display = 'block';
        }
    });
}
