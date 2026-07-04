let cart = JSON.parse(localStorage.getItem('ecoCart')) || [];

function saveCart() {
    localStorage.setItem('ecoCart', JSON.stringify(cart));
}

function requireAuth() {
    if (!sessionStorage.getItem('auth_role')) {
        const overlay = document.getElementById('globalLoginOverlay');
        if (overlay) {
            overlay.style.display = 'flex';
        } else {
            alert("Bitte melden Sie sich an, um einzukaufen.");
            window.location.href = "/";
        }
        return false;
    }
    return true;
}

function addToCartMulti(id, name, price, unitType, unitName, image) {
    if (!requireAuth()) return;
    const selectEl = document.getElementById(`qtySelect_${id}`) || document.getElementById('quantitySelect');
    const qty = selectEl ? parseFloat(selectEl.value) : 1;
    
    // Attempt logic
    const existing = cart.find(i => i.id === id);
    if(existing) {
        existing.quantity += qty;
    } else {
        cart.push({ id, name, price, quantity: qty, unitType, unitName, image });
    }
    saveCart();
    
    if (typeof openMiniCart === 'function') openMiniCart();
    if (typeof updateCartCount === 'function') updateCartCount();
}

function addToCart(id, name, price, image) {
    if (!requireAuth()) return;
    const existing = cart.find(i => i.id === id);
    if(existing) {
        existing.quantity++;
    } else {
        cart.push({ id, name, price, quantity: 1, image });
    }
    saveCart();
    
    if (typeof openMiniCart === 'function') openMiniCart();
    if (typeof updateCartCount === 'function') updateCartCount();
}

function updateCartCount() {
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badges = document.querySelectorAll('#cartCountBadge, #cartCountHeaderBadge');
    
    badges.forEach(badge => {
        if (!badge) return;
        if(totalCount > 0) {
            badge.innerText = totalCount;
            badge.style.display = 'flex';
            badge.style.transform = 'scale(1.1)';
            setTimeout(() => { badge.style.transform = 'scale(1)'; }, 150);
        } else {
            badge.style.display = 'none';
        }
    });

}

function renderMiniCart() {
    const list = document.getElementById('miniCartItems');
    const tot = document.getElementById('miniCartTotal');
    if(!list || !tot) return;
    list.innerHTML = '';
    let total = 0;
    cart.forEach((item, index) => {
        total += item.price * item.quantity;
        const li = document.createElement('div');
        li.className = 'mini-cart-item';
        
        let unitDisplay = item.unitName ? `<small style="color: #616161;">(&nbsp;${item.unitName}&nbsp;)</small>` : '';
        
        li.innerHTML = `
            <img src="${item.image || 'https://via.placeholder.com/60'}" class="mini-cart-item-img" alt="${item.name}">
            <div class="mini-cart-item-info">
                <div class="mini-cart-item-title">${item.name}</div>
                <div class="mini-cart-item-price">${(item.price * item.quantity).toFixed(2).replace('.', ',')} €</div>
                <div class="mini-cart-qty-controls">
                    <button class="mini-cart-qty-btn" onclick="updateMiniCartQty(${index}, -1)">-</button>
                    <span class="mini-cart-qty-val">${item.quantity}</span> ${unitDisplay}
                    <button class="mini-cart-qty-btn" onclick="updateMiniCartQty(${index}, 1)">+</button>
                </div>
            </div>
            <button class="mini-cart-remove" onclick="removeMiniCartItem(${index})" title="Entfernen">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
        `;
        list.appendChild(li);
    });
    tot.innerText = total.toFixed(2).replace('.', ',') + ' €';
    updateCartCount();
}

function updateMiniCartQty(index, change) {
    cart[index].quantity += change;
    if(cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    saveCart();
    renderMiniCart();
    
    // Also re-render full cart if on cart page
    if (typeof renderFullCart === 'function') renderFullCart();
}

function removeMiniCartItem(index) {
    cart.splice(index, 1);
    saveCart();
    renderMiniCart();
    
    // Also re-render full cart if on cart page
    if (typeof renderFullCart === 'function') renderFullCart();
}

function openMiniCart() {
    const overlay = document.getElementById('miniCartOverlay');
    const sidebar = document.getElementById('miniCartSidebar');
    if(!overlay || !sidebar) return;
    renderMiniCart();
    overlay.classList.add('active');
    sidebar.classList.add('active');
}

function closeMiniCart() {
    const overlay = document.getElementById('miniCartOverlay');
    const sidebar = document.getElementById('miniCartSidebar');
    if(!overlay || !sidebar) return;
    overlay.classList.remove('active');
    sidebar.classList.remove('active');
}

// Initialisieren nach DOM Loaded
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    
    if (document.getElementById('miniCartOverlay')) {
        renderMiniCart();
    }
});


