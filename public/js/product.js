function changeMainImage(thumbnail) {
    const bigImage = document.getElementById('mainProdImage');
    bigImage.src = thumbnail.src;
}

function updateDetailsTotal(price) {
    const selectEl = document.getElementById('quantitySelect');
    const totalEl = document.getElementById('detailsTotalPrice');
    if (selectEl && totalEl) {
        const qty = parseFloat(selectEl.value);
        const total = (qty * price).toFixed(2).replace('.', ',');
        totalEl.innerText = `${total} €`;
    }
}
