const STEPS = ['Bestellung erhalten', 'Wird vorbereitet', 'Unterwegs', 'In Zustellung', 'Zugestellt'];
        
function getStepIndex(status) {
    if(!status) return 0;
    if(status === 'abgeschlossen') return 4;
    const idx = STEPS.indexOf(status);
    return idx === -1 ? 0 : idx;
}

document.addEventListener('DOMContentLoaded', () => {
    const email = sessionStorage.getItem('auth_email');
    const name = sessionStorage.getItem('auth_name');
    
    if (!email || !name) {
        alert("Bitte melden Sie sich an.");
        window.location.replace('/');
        return;
    } else {
        const sidebarName = document.getElementById('sidebarUserName');
        const sidebarEmail = document.getElementById('sidebarUserEmail');
        const profileName = document.getElementById('profileNameInput');
        const profileEmail = document.getElementById('profileEmailInput');
        if(sidebarName) sidebarName.innerText = name;
        if(sidebarEmail) sidebarEmail.innerText = email;
        if(profileName) profileName.value = name;
        if(profileEmail) profileEmail.value = email;
    }

    fetchOrders(email);
});

function switchTab(tabId, btn) {
    // Update buttons
    document.querySelectorAll('.profile-nav-btn').forEach(b => b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    
    // Update sections
    document.querySelectorAll('.profile-section').forEach(s => s.classList.remove('active'));
    const targetSection = document.getElementById(tabId);
    if(targetSection) targetSection.classList.add('active');
}

function fetchOrders(email) {
    fetch('/api/orders?userEmail=' + encodeURIComponent(email))
    .then(res => res.json())
    .then(orders => {
        const laufend = orders.filter(o => {
            const status = o.status || 'Bestellung erhalten';
            return !['Zugestellt', 'Storniert', 'Rückerstattet', 'abgeschlossen'].includes(status);
        });
        const historie = orders.filter(o => {
            const status = o.status || 'Bestellung erhalten';
            return ['Zugestellt', 'Storniert', 'Rückerstattet', 'abgeschlossen'].includes(status);
        });

        renderLaufend(laufend);
        renderHistorie(historie);
    });
}

function renderLaufend(orders) {
    const container = document.getElementById('laufendeBestellungenContainer');
    if (!container) return;
    if(orders.length === 0) {
        container.innerHTML = '<p style="color: #666; padding: 20px; background: #F8F9FA; border-radius: 12px; text-align: center;">Sie haben derzeit keine laufenden Bestellungen.</p>';
        return;
    }

    let html = '';
    orders.sort((a,b) => new Date(b.date) - new Date(a.date)).forEach(o => {
        const status = o.status || 'Bestellung erhalten';
        const stepIdx = getStepIndex(status);

        // Build Items list
        const itemsListHtml = o.items.map(i => `
            <div class="order-item-row">
                <div class="order-item-img">
                    <img src="https://picsum.photos/seed/${i.id}/150/150" alt="${i.name}" style="width:100%; height:100%; object-fit:cover; border-radius: 8px;">
                </div>
                <div class="order-item-details">
                    <div class="order-item-name">${i.name}</div>
                    <div class="order-item-meta">
                        <span>Menge: ${i.quantity}</span>
                    </div>
                </div>
            </div>
        `).join('');

        const progressWidth = stepIdx * 25; // 0%, 25%, 50%, 75%, 100%

        html += `
        <div class="order-card">
            <div class="order-header">
                <div class="order-header-item">
                    <span class="order-header-label">Bestellnummer</span>
                    <span class="order-header-val">#${o.id}</span>
                </div>
                <div class="order-header-item">
                    <span class="order-header-label">Datum</span>
                    <span class="order-header-val">${new Date(o.date).toLocaleDateString('de-DE')}</span>
                </div>
                <div class="order-header-item">
                    <span class="order-header-label">Summe</span>
                    <span class="order-header-val order-total-val">${o.total} €</span>
                </div>
                <div class="order-header-item" style="margin-left: auto; text-align: right;">
                    <span class="order-header-label">Lieferzeitpunkt</span>
                    <span class="order-header-val" style="color: var(--primary-color);">${o.deliveryWindow}</span>
                </div>
            </div>
            
            <div class="order-body">
                <!-- Tracking Timeline -->
                <div class="tracking-container">
                    <div class="tracking-status-text">${status}</div>
                    <div class="tracking-status-sub">Ihr Paket befindet sich derzeit auf dem Weg zu Ihnen.</div>
                    
                    <div class="timeline">
                        <div class="timeline-progress" style="width: ${progressWidth}%;"></div>
                        
                        <div class="timeline-step ${stepIdx >= 0 ? 'completed' : ''} ${stepIdx === 0 ? 'current' : ''}">
                            <div class="timeline-icon">📦</div>
                            <div class="timeline-label">Bestellung<br>erhalten</div>
                        </div>
                        <div class="timeline-step ${stepIdx >= 1 ? 'completed' : ''} ${stepIdx === 1 ? 'current' : ''}">
                            <div class="timeline-icon">👨‍🍳</div>
                            <div class="timeline-label">Wird<br>vorbereitet</div>
                        </div>
                        <div class="timeline-step ${stepIdx >= 2 ? 'completed' : ''} ${stepIdx === 2 ? 'current' : ''}">
                            <div class="timeline-icon">🚚</div>
                            <div class="timeline-label">Unterwegs</div>
                        </div>
                        <div class="timeline-step ${stepIdx >= 3 ? 'completed' : ''} ${stepIdx === 3 ? 'current' : ''}">
                            <div class="timeline-icon">📍</div>
                            <div class="timeline-label">In<br>Zustellung</div>
                        </div>
                        <div class="timeline-step ${stepIdx >= 4 ? 'completed' : ''} ${stepIdx === 4 ? 'current' : ''}">
                            <div class="timeline-icon">✅</div>
                            <div class="timeline-label">Zugestellt</div>
                        </div>
                    </div>
                </div>

                <h4 style="margin: 0 0 16px 0; color: #4A4A4A;">Enthaltene Artikel:</h4>
                <div class="order-items-list">
                    ${itemsListHtml}
                </div>
            </div>
        </div>
        `;
    });
    container.innerHTML = html;
}

function renderHistorie(orders) {
    const container = document.getElementById('historieBestellungenContainer');
    if (!container) return;
    if(orders.length === 0) {
        container.innerHTML = '<p style="color: #666; padding: 20px; background: #F8F9FA; border-radius: 12px; text-align: center;">Keine vergangenen Bestellungen gefunden.</p>';
        return;
    }

    let html = '';
    orders.sort((a,b) => new Date(b.date) - new Date(a.date)).forEach(o => {
        let status = o.status || 'abgeschlossen';
        if(status === 'abgeschlossen') status = 'Zugestellt';

        let badgeClass = 'success';
        if(status === 'Storniert') badgeClass = 'error';
        else if(status === 'Rückerstattet') badgeClass = 'warning';

        const totalItems = o.items.reduce((sum, i) => sum + i.quantity, 0);

        const itemsListHtml = o.items.map(i => `
            <div class="order-item-row" style="background: #FFF; border: 1px solid rgba(0,0,0,0.05);">
                <div class="order-item-img">
                    <img src="https://picsum.photos/seed/${i.id}/150/150" alt="${i.name}" style="width:100%; height:100%; object-fit:cover; border-radius: 8px;">
                </div>
                <div class="order-item-details">
                    <div class="order-item-name">${i.name}</div>
                    <div class="order-item-meta">
                        <span>Art.-Nr: ${i.id}</span>
                    </div>
                </div>
                <div style="text-align: right; margin-right: 15px;">
                    <div class="order-item-price">${(parseFloat(i.price)).toFixed(2).replace('.',',')} €</div>
                    <div style="font-size: 0.8rem; color: #666;">Menge: ${i.quantity}</div>
                </div>
                <div style="text-align: right;">
                    <div class="order-item-price" style="color: #2B2B2B;">${(i.price * i.quantity).toFixed(2).replace('.',',')} €</div>
                    <div style="font-size: 0.8rem; color: #666;">Gesamt</div>
                </div>
            </div>
        `).join('');

        html += `
        <div class="order-card">
            <div class="order-header">
                <div class="order-header-item">
                    <span class="order-header-label">Bestellnummer</span>
                    <span class="order-header-val">#${o.id}</span>
                </div>
                <div class="order-header-item">
                    <span class="order-header-label">Datum</span>
                    <span class="order-header-val">${new Date(o.date).toLocaleDateString('de-DE')}</span>
                </div>
                <div class="order-header-item">
                    <span class="order-header-label">Status</span>
                    <div class="status-badge ${badgeClass}">${status}</div>
                </div>
                <div class="order-header-item">
                    <span class="order-header-label">Summe</span>
                    <span class="order-header-val order-total-val">${o.total} €</span>
                </div>
                <div class="order-header-item" style="margin-left: auto;">
                    <button class="btn-outline" onclick="toggleDetails(${o.id})">Details anzeigen</button>
                </div>
            </div>
            
            <div class="order-body" id="details-${o.id}" style="display: none; background: #F8F9FA;">
                <div style="display: flex; flex-wrap: wrap; gap: 40px; margin-bottom: 24px;">
                    <div>
                        <strong style="display:block; margin-bottom: 4px;">Lieferadresse</strong>
                        <span style="color: #666; font-size: 0.9rem;">Musterstraße 123<br>20095 Hamburg</span>
                    </div>
                    <div>
                        <strong style="display:block; margin-bottom: 4px;">Zahlungsmethode</strong>
                        <span style="color: #666; font-size: 0.9rem;">${o.paymentMethod === 'bar' ? 'Barzahlung bei Lieferung' : 'Kreditkarte/Bank'}</span>
                    </div>
                    <div>
                        <strong style="display:block; margin-bottom: 4px;">Produkte</strong>
                        <span style="color: #666; font-size: 0.9rem;">${totalItems} Artikel</span>
                    </div>
                </div>

                <div class="order-items-list">
                    ${itemsListHtml}
                </div>
                
                <div style="margin-top: 24px; text-align: right;">
                    <button class="btn-solid" onclick="reorder(${o.id})">Erneut bestellen</button>
                </div>
            </div>
        </div>
        `;
    });
    container.innerHTML = html;
}

function toggleDetails(id) {
    const el = document.getElementById(`details-${id}`);
    if(el.style.display === 'none') {
        el.style.display = 'block';
    } else {
        el.style.display = 'none';
    }
}

function showMockSuccess(msg) {
    if(typeof showToast === 'function') showToast(msg);
    else alert(msg);
}

function reorder(orderId) {
    const email = sessionStorage.getItem('auth_email') || 'guest';
    fetch('/api/orders?userEmail=' + encodeURIComponent(email))
    .then(res => res.json())
    .then(orders => {
        const order = orders.find(o => o.id === orderId);
        if (order && order.items) {
            order.items.forEach(item => {
                const existing = cart.find(i => i.id === item.id);
                if(existing) {
                    existing.quantity += item.quantity;
                } else {
                    cart.push({ id: item.id, name: item.name, price: item.price, quantity: item.quantity, image: item.image, unitType: item.unitType, unitName: item.unitName });
                }
            });
            saveCart();
            if(typeof showToast === 'function') showToast('Produkte wurden in den Warenkorb gelegt.');
            setTimeout(() => {
                window.location.href = '/cart';
            }, 1000);
        }
    });
}
