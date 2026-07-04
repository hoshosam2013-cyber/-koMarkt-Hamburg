/**
 * Projektname: BioLaden Shop - ÖkoMarkt Hamburg
 * Auftragnehmer: Mahran Eddin Alghunim, Sebastian Esterlein
 */

const express = require('express');
const path = require('path');
const db = require('./dataStore');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = 3000;

const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- UPLOAD ROUTE ---
app.post('/api/upload', upload.array('images', 10), (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ success: false, message: 'Kein Bild hochgeladen.' });
    }
    const imageUrls = req.files.map(file => `/uploads/${file.filename}`);
    res.json({ success: true, imageUrls });
});

// --- API AUTH ROUTES ---

// Registrierung eines neuen Benutzers
app.post('/api/auth/register', (req, res) => {
    const { email, password, name } = req.body;
    if (!email || !password) {
        return res.status(400).json({ success: false, message: "E-Mail und Passwort sind erforderlich." });
    }
    const result = db.registerUser(email, password, name || "");
    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});

// Anmeldung
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ success: false, message: "E-Mail und Passwort sind erforderlich." });
    }
    const result = db.loginUser(email, password);
    if (result.success) {
        res.json(result);
    } else {
        res.status(400).json(result);
    }
});


// --- API PRODUCTS ROUTES ---

// Holt alle Produkte mit Suche und Paginierung
app.get('/api/products', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    let { search, limit, page, category, sort } = req.query;
    
    let allProducts = db.getProducts();
    let anzuzeigendeProdukte = [...allProducts];
    
    // Suchfilter anwenden
    if (search && search !== "undefined" && search !== "null" && search.trim() !== "") {
        anzuzeigendeProdukte = anzuzeigendeProdukte.filter(p => 
            p.name.toLowerCase().includes(search.toLowerCase())
        );
    }

    // Kategorie Filter anwenden
    if (category && category !== "undefined" && category !== "null" && category.trim() !== "") {
        anzuzeigendeProdukte = anzuzeigendeProdukte.filter(p => 
            p.category && p.category.toLowerCase() === category.toLowerCase()
        );
    }

    // Sortierung anwenden
    if (sort === 'price_asc') {
        anzuzeigendeProdukte.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
    } else if (sort === 'price_desc') {
        anzuzeigendeProdukte.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
    } else if (sort === 'name_asc') {
        anzuzeigendeProdukte.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === 'name_desc') {
        anzuzeigendeProdukte.sort((a, b) => b.name.localeCompare(a.name));
    }
    
    // Paginierung berechnen
    let perPage = parseInt(limit);
    if (isNaN(perPage) || perPage <= 0) perPage = 9;
    
    let currentPage = parseInt(page);
    if (isNaN(currentPage) || currentPage <= 0) currentPage = 1;
    
    let start = (currentPage - 1) * perPage;
    if (start >= anzuzeigendeProdukte.length) {
        currentPage = 1;
        start = 0;
    }
    
    const paginated = anzuzeigendeProdukte.slice(start, start + perPage);

    res.json({
        products: paginated,
        total: anzuzeigendeProdukte.length,
        page: currentPage,
        limit: perPage,
        totalPages: Math.ceil(anzuzeigendeProdukte.length / perPage) || 1
    });
});

// Erstellt ein neues Produkt (Admin)
app.post('/api/products', (req, res) => {
    const { name, description, price, stock, available, extraImages, image } = req.body;
    let imagesArr = [];
    if (extraImages) {
        imagesArr = extraImages.split(',').map(s => s.trim()).filter(s => s);
    }
    const newProduct = db.addProduct({
        name,
        description,
        price,
        stock,
        available: available === 'true' || available === true,
        extraImages: imagesArr,
        image
    });
    res.json(newProduct);
});

// Aktualisiert ein Produkt (Admin)
app.put('/api/products/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { name, description, price, stock, available, extraImages, image } = req.body;
    let imagesArr = [];
    if (extraImages) {
        imagesArr = extraImages.split(',').map(s => s.trim()).filter(s => s);
    }
    const result = db.updateProduct(id, {
        name,
        description,
        price,
        stock,
        available: available === 'true' || available === true,
        extraImages: imagesArr,
        image
    });
    if (result.success) {
        res.json({ success: true, product: result.product });
    } else {
        res.status(404).json({ success: false, message: 'Produkt nicht gefunden' });
    }
});

app.delete('/api/products/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const result = db.deleteProduct(id);
    if (result.success) {
        res.json({ success: true });
    } else {
        res.status(404).json({ success: false, message: 'Produkt nicht gefunden' });
    }
});

// Massen-Update von Produkten (Admin Bulk-Edit)
app.post('/api/products/bulk', (req, res) => {
    const { updates } = req.body;
    if (Array.isArray(updates)) {
        let allProducts = db.getProducts();
        updates.forEach(update => {
            const product = allProducts.find(p => p.id === parseInt(update.id));
            if (product) {
                if (update.name !== undefined) product.name = update.name;
                if (update.price !== undefined) product.price = parseFloat(update.price).toFixed(2);
                if (update.stock !== undefined) product.stock = parseInt(update.stock);
                if (update.available !== undefined) product.available = update.available === 'true' || update.available === true;
            }
        });
        db.saveProducts(allProducts);
    }
    res.json({ success: true });
});


// --- API ORDERS ROUTES ---

// Holt alle Bestellungen (Admin, oder gefiltert nach Benutzer für Amazon-style Order-History)
app.get('/api/orders', (req, res) => {
    const { userEmail } = req.query;
    if (userEmail && userEmail !== 'undefined' && userEmail !== 'null' && userEmail !== 'admin@oekomarkt.de') {
        const orders = db.getOrdersForUser(userEmail);
        return res.json(orders);
    }
    const allOrders = db.getOrders();
    res.json(allOrders);
});

// Erstellt eine neue Bestellung
app.post('/api/orders', (req, res) => {
    const { items, paymentMethod, notes, deliveryWindow, userEmail } = req.body;
    if (!items || items.length === 0) {
        return res.status(400).json({ success: false, message: "Korb ist leer." });
    }
    
    try {
        const newOrder = db.createOrder({
            items,
            paymentMethod,
            notes,
            deliveryWindow
        }, userEmail || 'guest');
        res.json({ success: true, order: newOrder });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Aktualisiert den Bestellungsstatus (Admin)
app.put('/api/orders/:id/status', (req, res) => {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const result = db.updateOrderStatus(id, status);
    if (result.success) {
        res.json({ success: true, order: result.order });
    } else {
        res.status(404).json({ success: false, message: 'Bestellung nicht gefunden' });
    }
});


// --- API CMS ROUTES ---

app.post('/api/cms', (req, res) => {
    const { slogan, description } = req.body;
    const currentCMS = db.getCmsContent();
    if (slogan !== undefined) currentCMS.slogan = slogan;
    if (description !== undefined) currentCMS.description = description;
    db.saveCmsContent(currentCMS);
    res.json(currentCMS);
});


// --- FRONTEND ROUTES (EJS) ---

app.get('/', (req, res) => {
    const cmsContent = db.getCmsContent();
    const deliveryWindows = db.getDeliveryWindows();
    res.render('index', { cmsContent, deliveryWindows });
});

app.get('/product/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const products = db.getProducts();
    const product = products.find(p => p.id === id);
    if (!product) return res.status(404).send('Produkt nicht gefunden');
    const cmsContent = db.getCmsContent();
    res.render('product', { product, cmsContent });
});

app.get('/cart', (req, res) => {
    const cmsContent = db.getCmsContent();
    const deliveryWindows = db.getDeliveryWindows();
    res.render('cart', { cmsContent, deliveryWindows });
});

app.get('/profile', (req, res) => {
    res.render('profile');
});

app.get('/admin', (req, res) => {
    const products = db.getProducts();
    const orders = db.getOrders();
    const deliveryWindows = db.getDeliveryWindows();
    const cmsContent = db.getCmsContent();
    res.render('admin', { products, orders, deliveryWindows, cmsContent });
});

app.post('/admin/order/:id/complete', (req, res) => {
    const id = parseInt(req.params.id);
    db.updateOrderStatus(id, 'abgeschlossen');
    res.redirect('/admin');
});

app.post('/admin/delivery-windows', (req, res) => {
    const windowsData = req.body.windows;
    if (windowsData) {
        const currentWindows = db.getDeliveryWindows();
        const windowsArray = Array.isArray(windowsData) ? windowsData : Object.values(windowsData);
        windowsArray.forEach(wData => {
            const id = parseInt(wData.id);
            const w = currentWindows.find(d => d.id === id);
            if (w) {
                if (wData.window !== undefined) w.window = wData.window;
                if (wData.active !== undefined) w.active = wData.active === 'true';
            }
        });
        db.saveDeliveryWindows(currentWindows);
    }
    res.redirect('/admin');
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server läuft auf Port ${PORT}`);
});
