function updateHeaderUI() {
    const role = sessionStorage.getItem('auth_role');
    const name = sessionStorage.getItem('auth_name');
    
    const profileBtn = document.getElementById('profileHeaderLink');
    const greeting = document.getElementById('userGreeting');
    const loginHeaderBtn = document.getElementById('loginHeaderBtn');
    const logoutHeaderBtn = document.getElementById('logoutHeaderBtn');
    const adminLink = document.getElementById('adminHeaderLink');
    
    if (role && name) {
        if (greeting) greeting.innerText = `Hallo, ${name.split(' ')[0]}`;
        if (profileBtn) profileBtn.style.display = 'inline-flex';
        if (logoutHeaderBtn) logoutHeaderBtn.style.display = 'inline-block';
        if (loginHeaderBtn) loginHeaderBtn.style.display = 'none';
    } else {
        if (profileBtn) profileBtn.style.display = 'none';
        if (logoutHeaderBtn) logoutHeaderBtn.style.display = 'none';
        if (loginHeaderBtn) loginHeaderBtn.style.display = 'inline-block';
    }
    
    if (role === 'admin') {
        if (adminLink) adminLink.style.display = 'inline-block';
    } else {
        if (adminLink) adminLink.style.display = 'none';
    }
}

// Automatically update on pageshow
window.addEventListener("pageshow", () => {
    updateHeaderUI();
});
