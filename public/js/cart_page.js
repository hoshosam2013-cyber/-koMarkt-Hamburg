const shippingCost = 4.90; // Example shipping

function selectPayment(method) {
    document.querySelectorAll('.payment-card').forEach(c => c.classList.remove('selected'));
    document.getElementById(`pay-${method}`).classList.add('selected');
    document.getElementById('selectedPaymentMethod').value = method;
}

function getImageUrl(productId) {
    return `https://picsum.photos/seed/${productId}/200/200`;
}

function renderFullCart() {
    const container = document.getElementById('fullCartItems');
    if (!container) return; // safeguard if not on cart page
    if (cart.length === 0) {
        container.innerHTML = '<p style="color: #4A4A4A;">Ihr Warenkorb ist leider leer.</p> <a href="/" style="color: #1B5E20; font-weight: bold; display: inline-block; margin-top: 10px;">Jetzt einkaufen</a>';
        updateSummary();
        return;
    }

    let html = '';
    cart.forEach(item => {
        const unitStr = item.unitType === 'kg' ? 'kg' : (item.unitName || 'Stk');
        const priceStr = parseFloat(item.price).toFixed(2).replace('.', ',');
        const totalStr = (item.price * item.quantity).toFixed(2).replace('.', ',');
        
        html += `
            <div class="cart-item-row" style="flex-wrap: wrap;">
                <img src="${getImageUrl(item.id)}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details" style="flex-grow: 1;">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price" style="font-size: 0.9rem; color: #666;">${item.unitType === 'kg' ? item.quantity.toFixed(2).replace('.', ',') : item.quantity} × ${priceStr} € / ${unitStr}</div>
                    <div style="font-weight: bold; font-size: 1.1rem; color: var(--primary-color); margin-top: 5px;">Gesamt: ${totalStr} €</div>
                </div>
                <div class="qty-controls" style="margin-right: 15px;">
                    <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                    <span class="qty-value" style="width: 50px; text-align: center;">${item.unitType === 'kg' ? item.quantity.toFixed(2).replace('.', ',') : item.quantity} ${unitStr}</span>
                    <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                </div>
                <button class="remove-btn" onclick="removeItem(${item.id})">
                   <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
            </div>
        `;
    });
    container.innerHTML = html;
    updateSummary();
}

function updateQty(id, change) {
    const item = cart.find(i => i.id === id);
    if (item) {
        if (item.unitType === 'kg') {
            item.quantity += (change * 0.25);
        } else {
            item.quantity += change;
        }
        
        if (item.quantity <= 0) {
            cart.splice(cart.indexOf(item), 1);
        }
        saveCart();
        renderFullCart();
    }
}

function removeItem(id) {
    const index = cart.findIndex(i => i.id === id);
    if (index > -1) {
        cart.splice(index, 1);
    }
    saveCart();
    renderFullCart();
}

function updateSummary() {
    let subtotal = 0;
    cart.forEach(i => subtotal += (i.price * i.quantity));
    
    document.getElementById('summarySubtotal').innerText = subtotal.toFixed(2).replace('.', ',') + ' €';
    
    let total = 0;
    if (cart.length > 0) {
        document.getElementById('summaryShipping').innerText = shippingCost.toFixed(2).replace('.', ',') + ' €';
        total = subtotal + shippingCost;
    } else {
        document.getElementById('summaryShipping').innerText = '0,00 €';
    }
    
    document.getElementById('summaryTotal').innerText = total.toFixed(2).replace('.', ',') + ' €';
}

        async function submitCheckout() {
            if (cart.length === 0) {
                if(typeof showToast === 'function') showToast("Ihr Warenkorb ist leer.");
                else alert("Ihr Warenkorb ist leer.");
                return;
            }

            const paymentMethod = document.getElementById('selectedPaymentMethod').value;
            const notes = document.getElementById('checkoutOrderNotes').value;
            const deliveryWindow = document.getElementById('checkoutDeliveryWindow').value;
            const userEmail = sessionStorage.getItem('auth_email') || 'guest';

            const firstName = document.getElementById('firstName').value;
            const lastName = document.getElementById('lastName').value;

            if(!firstName || !lastName) {
                 if(typeof showToast === 'function') showToast("Bitte geben Sie Vor- und Nachname ein.");
                 else alert("Bitte geben Sie Vor- und Nachname ein.");
                 return;
            }

            try {
                const res = await fetch('/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        items: cart, 
                        paymentMethod, 
                        notes: `Lieferung an: ${firstName} ${lastName}\n` + notes, 
                        deliveryWindow, 
                        userEmail 
                    })
                });
                
                const data = await res.json();
                if(data.success) {
                    cart = [];
                    saveCart();
                    alert("Vielen Dank für Ihre Bestellung! Wir werden sie schnellstmöglich bearbeiten.");
                    window.location.href = '/';
                } else {
                    if(typeof showToast === 'function') showToast("Fehler bei der Bestellung: " + data.message);
                    else alert("Fehler bei der Bestellung: " + data.message);
                }
            } catch (err) {
                console.error(err);
                if(typeof showToast === 'function') showToast("Es gab ein Problem. Bitte versuchen Sie es später.");
                else alert("Es gab ein Problem. Bitte versuchen Sie es später.");
            }
        }

        document.addEventListener('DOMContentLoaded', () => {
            renderFullCart();
            // Profile Header Link visibility
            const role = sessionStorage.getItem('auth_role');
            
            if (!role) {
                alert("Bitte melden Sie sich an, um einzukaufen.");
                window.location.replace('/');
            }
        });
