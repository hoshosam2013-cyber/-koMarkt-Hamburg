let currentPage = parseInt(sessionStorage.getItem('currentPage')) || 1;
let currentTotalPages = 1;

function fetchProducts(page) {
    currentPage = page;
    sessionStorage.setItem('currentPage', currentPage);
    
    const search = document.getElementById('searchInput') ? document.getElementById('searchInput').value : '';
    sessionStorage.setItem('search', search);

    const category = document.getElementById('categorySelect') ? document.getElementById('categorySelect').value : '';
    sessionStorage.setItem('category', category);

    const sort = document.getElementById('sortSelect') ? document.getElementById('sortSelect').value : '';
    sessionStorage.setItem('sort', sort);
    
    const limitSelect = document.getElementById('limitSelect');
    const limit = limitSelect ? limitSelect.value : 12;
    sessionStorage.setItem('limit', limit);

    fetch(`/api/products?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}&sort=${encodeURIComponent(sort)}`, { cache: 'no-store' })
        .then(res => res.json())
        .then(data => {
            const grid = document.getElementById('productGrid');
            grid.innerHTML = '';
            
            data.products.forEach(p => {
                const card = document.createElement('div');
                card.className = 'product-card';
                
                let availText = p.available && p.stock > 0 ? 'Verfügbar' : 'Momentan ausverkauft';
                let qtyOptions = '';
                
                if (p.unitType === 'kg') {
                    qtyOptions = `
                        <select onchange="updateCardTotal(${p.id}, ${p.price})" id="qtySelect_${p.id}" style="padding: 5px; border-radius: 4px; border: 1px solid #ccc; background: #FFF; color: #2B2B2B; font-family: 'Open Sans', sans-serif;">
                            <option value="0.25">0,25 kg</option>
                            <option value="0.5">0,5 kg</option>
                            <option value="0.75">0,75 kg</option>
                            <option value="1" selected>1 kg</option>
                            <option value="1.5">1,5 kg</option>
                            <option value="2">2 kg</option>
                        </select>
                    `;
                } else {
                    qtyOptions = `
                        <select onchange="updateCardTotal(${p.id}, ${p.price})" id="qtySelect_${p.id}" style="padding: 5px; border-radius: 4px; border: 1px solid #ccc; background: #FFF; color: #2B2B2B; font-family: 'Open Sans', sans-serif;">
                            <option value="1" selected>1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                            <option value="4">4</option>
                            <option value="5">5</option>
                        </select>
                    `;
                }

                card.innerHTML = `
                    <a href="/product/${p.id}" style="text-decoration: none; color: inherit; display: block;">
                        <div class="product-card-img-placeholder">
                            <img src="${p.image}" alt="${p.name}" loading="lazy">
                        </div>
                    </a>
                    <div class="product-card-content" style="padding: 15px; display: flex; flex-direction: column; flex-grow: 1;">
                        <a href="/product/${p.id}" style="text-decoration: none; color: inherit; display: block;">
                            <h3 style="margin-bottom: 5px; transition: color 0.2s; color: #2B2B2B;" onmouseover="this.style.color='#4A4A4A'" onmouseout="this.style.color='#2B2B2B'">${p.name}</h3>
                        </a>
                        
                        <div style="color: #FFB300; font-size: 0.9rem; margin-bottom: 5px;">
                            ★★★★★ <span style="font-size:0.75rem; color:#4A4A4A; margin-left:5px;">(${p.reviewCount || 12})</span>
                        </div>
                        <div style="font-size: 0.8rem; color: #4A4A4A; margin-bottom: 5px;">Herkunft: <strong>${p.origin || 'Deutschland'}</strong></div>
                        <div style="color: ${p.available && p.stock > 0 ? '#1B5E20' : '#D32F2F'}; font-weight: bold; margin-bottom: 10px; font-size: 0.85rem;">${availText}</div>
                        
                        <div style="background: #F8F9FA; border: 1px solid rgba(0,0,0,0.05); padding: 10px; border-radius: 8px; margin-bottom: 15px; flex-grow: 1;">
                            <div style="font-size: 0.9rem; color: #2B2B2B; margin-bottom: 8px;">Preis: <strong>${parseFloat(p.price).toFixed(2).replace('.', ',')} € / ${p.unitName || 'Einheit'}</strong></div>
                            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
                                <span style="font-size: 0.85rem; color: #4A4A4A;">Menge:</span>
                                ${qtyOptions}
                            </div>
                            <div style="font-size: 0.9rem; margin-top: 10px; border-top: 1px dashed #ccc; padding-top: 8px; display: flex; justify-content: space-between; align-items: center; color: #4A4A4A;">
                                <span>Gesamt:</span>
                                <strong style="color: #1B5E20; font-size: 1.1rem;" id="totalPrice_${p.id}">${parseFloat(p.price).toFixed(2).replace('.', ',')} €</strong>
                            </div>
                        </div>

                        <button class="btn btn-amazon" style="width: 100%; border-radius: 20px; font-weight: bold; justify-content: center; display: flex; align-items: center; gap: 8px;" onclick="addToCartMulti(${p.id}, '${p.name.replace(/'/g, "\\'")}', ${p.price}, '${p.unitType}', '${p.unitName}')" ${(!p.available || p.stock <= 0) ? 'disabled' : ''}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
                            In den Warenkorb
                        </button>
                    </div>
                `;
                grid.appendChild(card);
            });

            currentPage = data.page || 1;
            sessionStorage.setItem('currentPage', currentPage);
            currentTotalPages = data.totalPages || 1;
            document.getElementById('nextPageBtn').style.display = (currentPage < currentTotalPages) ? 'inline-block' : 'none';
            document.getElementById('prevPageBtn').style.display = (currentPage > 1) ? 'inline-block' : 'none';
            document.getElementById('pageInfo').innerText = `Seite ${currentPage} von ${currentTotalPages}`;
        });
}

function nextPage() {
    if(currentPage < currentTotalPages) {
        fetchProducts(currentPage + 1);
    }
}

function prevPage() {
    if(currentPage > 1) {
        fetchProducts(currentPage - 1);
    }
}

function updateCardTotal(id, price) {
    const selectEl = document.getElementById(`qtySelect_${id}`);
    const totalEl = document.getElementById(`totalPrice_${id}`);
    if (selectEl && totalEl) {
        const qty = parseFloat(selectEl.value);
        const total = (qty * price).toFixed(2).replace('.', ',');
        totalEl.innerText = `${total} €`;
    }
}

// Init
window.addEventListener("pageshow", () => {
    const role = sessionStorage.getItem('auth_role');

    if (role === 'admin') {
        window.location.replace('/admin');
    } else {
        document.documentElement.style.display = '';
        const overlay = document.getElementById('globalLoginOverlay');
        if (overlay) {
            overlay.style.display = 'none';
        }

        const savedSearch = sessionStorage.getItem('search');
        if (savedSearch && savedSearch !== 'undefined' && savedSearch !== 'null') {
            if (document.getElementById('searchInput')) document.getElementById('searchInput').value = savedSearch;
        }
        const savedCategory = sessionStorage.getItem('category');
        if (savedCategory && savedCategory !== 'undefined' && savedCategory !== 'null') {
            if (document.getElementById('categorySelect')) document.getElementById('categorySelect').value = savedCategory;
        }
        const savedSort = sessionStorage.getItem('sort');
        if (savedSort && savedSort !== 'undefined' && savedSort !== 'null') {
            if (document.getElementById('sortSelect')) document.getElementById('sortSelect').value = savedSort;
        }
        const savedLimit = sessionStorage.getItem('limit');
        if (savedLimit && savedLimit !== 'undefined' && savedLimit !== 'null') {
            if (document.getElementById('limitSelect')) document.getElementById('limitSelect').value = savedLimit;
        }
        // Parse currentPage again just in case it was modified in another tab/page
        currentPage = parseInt(sessionStorage.getItem('currentPage')) || 1;
        fetchProducts(currentPage);
        if (typeof renderMiniCart === 'function') renderMiniCart();
    }
});
