function updateCMS() {
    const slogan = document.getElementById('cmsSlogan').value;
    const desc = document.getElementById('cmsDesc').value;
    fetch('/api/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slogan, description: desc })
    }).then(() => alert('Texte wurden erfolgreich aktualisiert!'));
}

let currentEditingImages = [];

function renderEditingImages() {
    const container = document.getElementById('imagePreviewContainer');
    container.innerHTML = '';
    
    if (currentEditingImages.length === 0) {
        document.getElementById('pImages').value = '';
        return;
    }

    document.getElementById('pImages').value = JSON.stringify(currentEditingImages);

    currentEditingImages.forEach((imgUrl, idx) => {
        const wrapper = document.createElement('div');
        wrapper.style.position = 'relative';
        wrapper.style.width = '80px';
        wrapper.style.height = '80px';
        wrapper.style.borderRadius = '8px';
        wrapper.style.border = '1px solid #ccc';
        wrapper.style.overflow = 'hidden';

        const img = document.createElement('img');
        img.src = imgUrl;
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';

        const btn = document.createElement('button');
        btn.innerHTML = '&times;';
        btn.title = 'Bild löschen';
        btn.style.position = 'absolute';
        btn.style.top = '2px';
        btn.style.right = '2px';
        btn.style.background = 'rgba(255,0,0,0.8)';
        btn.style.color = 'white';
        btn.style.border = 'none';
        btn.style.borderRadius = '50%';
        btn.style.width = '20px';
        btn.style.height = '20px';
        btn.style.fontSize = '12px';
        btn.style.cursor = 'pointer';
        btn.style.display = 'flex';
        btn.style.alignItems = 'center';
        btn.style.justifyContent = 'center';
        btn.style.padding = '0';
        
        btn.onclick = (e) => {
            e.preventDefault();
            currentEditingImages.splice(idx, 1);
            renderEditingImages();
        };

        wrapper.appendChild(img);
        wrapper.appendChild(btn);
        container.appendChild(wrapper);
    });
}

function startEdit(id, name, desc, price, stock, available, mainImage, extraImages) {
    document.getElementById('formTitle').innerText = `Produkt #${id} bearbeiten`;
    document.getElementById('pId').value = id;
    document.getElementById('pName').value = name;
    document.getElementById('pDesc').value = desc;
    document.getElementById('pPrice').value = price;
    document.getElementById('pStock').value = stock;
    document.getElementById('pAvail').checked = available === true || available === 'true';
    
    currentEditingImages = [];
    if (mainImage) currentEditingImages.push(mainImage);
    if (extraImages) {
        const arr = extraImages.split(',').filter(Boolean);
        currentEditingImages.push(...arr);
    }
    renderEditingImages();

    document.getElementById('cancelEditBtn').style.display = 'block';
    document.getElementById('deleteProductBtn').style.display = 'block';
    document.getElementById('productFormSection').scrollIntoView({ behavior: 'smooth' });
}

function cancelEdit() {
    document.getElementById('formTitle').innerText = 'Neues Produkt anlegen';
    document.getElementById('pId').value = '';
    document.getElementById('pName').value = '';
    document.getElementById('pDesc').value = '';
    document.getElementById('pPrice').value = '';
    document.getElementById('pStock').value = '';
    document.getElementById('pImageFile').value = '';
    document.getElementById('pAvail').checked = true;
    document.getElementById('cancelEditBtn').style.display = 'none';
    document.getElementById('deleteProductBtn').style.display = 'none';
    currentEditingImages = [];
    renderEditingImages();
}

function deleteProduct() {
    const id = document.getElementById('pId').value;
    if (!id) return;
    deleteProductById(id);
}

function deleteProductById(id) {
    fetch(`/api/products/${id}`, {
        method: 'DELETE'
    }).then(res => res.json())
    .then(data => {
        if (data.success) {
            // alert('Produkt gelöscht!'); // remove alert as well just in case
            location.reload();
        } else {
            console.error('Fehler beim Löschen des Produkts: ', data.message);
            // alert('Fehler beim Löschen des Produkts: ' + (data.message || 'Unbekannter Fehler'));
        }
    }).catch(err => {
        console.error('Fehler beim Löschen:', err);
    });
}

async function saveProduct() {
    const id = document.getElementById('pId').value;
    const name = document.getElementById('pName').value;
    const desc = document.getElementById('pDesc').value;
    const price = document.getElementById('pPrice').value;
    const stock = document.getElementById('pStock').value;
    const avail = document.getElementById('pAvail').checked;
    
    if(!name || !price || !stock) return alert('Bitte alle Informationsfelder für das Produkt ausfüllen.');

    const fileInput = document.getElementById('pImageFile');
    let newImageUrls = [];

    if (fileInput.files.length > 0) {
        if (fileInput.files.length + currentEditingImages.length > 10) {
            return alert('Maximal 10 Bilder insgesamt erlaubt.');
        }
        const formData = new FormData();
        for (let i = 0; i < fileInput.files.length; i++) {
            formData.append('images', fileInput.files[i]);
        }
        
        try {
            const uploadRes = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });
            const uploadData = await uploadRes.json();
            if (uploadData.success) {
                newImageUrls = uploadData.imageUrls;
            } else {
                alert('Fehler beim Hochladen der Bilder: ' + uploadData.message);
                return;
            }
        } catch (e) {
            alert('Fehler beim Hochladen der Bilder.');
            return;
        }
    }

    const allImagesFinal = [...currentEditingImages, ...newImageUrls];
    const payload = { name, description: desc, price, stock, available: avail };
    
    if (allImagesFinal.length > 0) {
        payload.image = allImagesFinal[0];
        if (allImagesFinal.length > 1) {
            payload.extraImages = allImagesFinal.slice(1).join(',');
        } else {
            payload.extraImages = '';
        }
    } else {
        payload.image = '';
        payload.extraImages = '';
    }

    if (id) {
        // Update
        fetch(`/api/products/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        }).then(() => {
            alert('Produkt erfolgreich aktualisiert!');
            location.reload();
        });
    } else {
        // Create
        fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        }).then(() => {
            alert('Produkt erfolgreich in den Katalog aufgenommen!');
            location.reload();
        });
    }
}

let isEditingAll = false;

function toggleMasterEdit() {
    isEditingAll = !isEditingAll;
    const table = document.getElementById('inventoryTable');
    const displayVals = table.querySelectorAll('.display-val');
    const editVals = table.querySelectorAll('.edit-val');
    const editIcon = document.getElementById('masterEditIcon');
    const saveIcon = document.getElementById('masterSaveIcon');
    const editText = document.getElementById('masterEditText');
    
    if (isEditingAll) {
        // Switch to edit mode
        displayVals.forEach(el => el.style.display = 'none');
        editVals.forEach(el => el.style.display = 'inline-block');
        editIcon.style.display = 'none';
        saveIcon.style.display = 'inline-block';
        editText.innerText = 'Speichern';
    } else {
        // Save and switch to view mode
        const updates = [];
        table.querySelectorAll('.product-row').forEach(row => {
            updates.push({
                id: row.dataset.id,
                name: row.querySelector('input[name="name"]').value,
                price: row.querySelector('input[name="price"]').value,
                stock: row.querySelector('input[name="stock"]').value,
                available: row.querySelector('input[name="available"]').checked
            });
        });
        
        fetch('/api/products/bulk', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ updates })
        }).then(() => {
            alert('Alle Änderungen wurden gespeichert!');
            location.reload();
        });
    }
}

function filterOrders() {
    const filter = document.getElementById('orderFilter').value;
    sessionStorage.setItem('orderFilter', filter);
    const rows = document.querySelectorAll('.order-row');
    let visibleCount = 0;
    // map new statuses to in_bearbeitung / abgeschlossen
    rows.forEach(row => {
        const status = row.dataset.status || 'Bestellung erhalten';
        const isAbgeschlossen = ['Zugestellt', 'Storniert', 'Rückerstattet', 'abgeschlossen'].includes(status);
        let filterMatches = false;
        if (filter === 'alle') filterMatches = true;
        else if (filter === 'abgeschlossen' && isAbgeschlossen) filterMatches = true;
        else if (filter === 'in_bearbeitung' && !isAbgeschlossen) filterMatches = true;

        if (filterMatches) {
            row.style.display = '';
            visibleCount++;
        } else {
            row.style.display = 'none';
        }
    });
    const emptyRow = document.getElementById('emptyOrdersRow');
    if (emptyRow && visibleCount > 0) {
         emptyRow.style.display = 'none';
    }
}

function updateOrderStatus(orderId, newStatus) {
    fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
    }).then(res => res.json())
    .then(data => {
        if(data.success) {
            // Update dataset and styling locally
            const row = document.getElementById(`order-row-${orderId}`);
            if(row) {
                row.dataset.status = newStatus;
                if(['Zugestellt', 'Storniert', 'Rückerstattet', 'abgeschlossen'].includes(newStatus)) {
                   row.style.backgroundColor = 'var(--primary-alpha-20)';
                } else {
                   row.style.backgroundColor = '';
                }
                filterOrders();
            }
        } else {
            alert('Fehler beim Aktualisieren: ' + data.message);
        }
    });
}


document.addEventListener("DOMContentLoaded", () => {
    const savedFilter = sessionStorage.getItem('orderFilter');
    if (savedFilter !== null && document.getElementById('orderFilter')) {
        document.getElementById('orderFilter').value = savedFilter;
        filterOrders();
    }
});
