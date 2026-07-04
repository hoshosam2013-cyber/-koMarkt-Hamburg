const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
}

const CUSTOMERS_FILE = path.join(dataDir, 'customers.json');
const SITEDATA_FILE = path.join(dataDir, 'siteData.json');

// --- Standard Data ---
const defaultProducts = [
    { 
        id: 1, name: "Bio-Karotten", 
        description: "Frische, knackige Bio-Karotten direkt vom Erzeuger.", 
        price: "1.99", stock: 85, available: true, 
        image: "https://th.bing.com/th?q=Organic+Carrots&w=400&h=400&c=7",
        unitType: "kg", unitName: "kg",
        origin: "Deutschland", rating: 5.0, reviewCount: 124,
        descriptionLong: "Unsere Bio-Karotten werden auf feuchtem fruchtbarem Boden angebaut. Sie sind besonders reich an Beta-Carotin und überzeugen durch ihren natürlichen, süßlichen Geschmack.",
        nutrition: "Energie: 41 kcal, Fett: 0.2g, Kohlenhydrate: 9.6g, Eiweiß: 0.9g",
        storage: "Kühl und dunkel lagern. Im Gemüsefach des Kühlschranks halten sie sich bis zu 2 Wochen.", category: "Gemüse"
    },
    { 
        id: 2, name: "Regionale Äpfel", 
        description: "Süße und saftige Äpfel frisch geerntet aus dem Alten Land.", 
        price: "2.50", stock: 60, available: true, 
        image: "https://th.bing.com/th?q=Fresh+Apples&w=400&h=400&c=7",
        unitType: "kg", unitName: "kg",
        origin: "Altes Land, Hamburg", rating: 5.0, reviewCount: 98,
        descriptionLong: "Knackige und herbsüße Äpfel aus traditionellem Anbau im Alten Land. Perfekt zum Backen oder als frischer Snack.",
        nutrition: "Energie: 52 kcal, Fett: 0.2g, Kohlenhydrate: 11.4g, Eiweiß: 0.3g",
        storage: "Kühl lagern, idealerweise im Keller oder Kühlschrank getrennt von anderem Obst.", category: "Obst"
    },
    { 
        id: 3, name: "Bio-Kartoffeln", 
        description: "Festkochende regionale Bio-Kartoffeln, ideal für Salate.", 
        price: "1.80", stock: 95, available: true, 
        image: "https://th.bing.com/th?q=Organic+Potatoes&w=400&h=400&c=7",
        unitType: "kg", unitName: "kg",
        origin: "Deutschland", rating: 5.0, reviewCount: 87,
        descriptionLong: "Gelbfleischige, festkochende Kartoffelsorte. Ausgezeichneter Eigengeschmack, sehr gut für Bratkartoffeln oder Kartoffelsalat geeignet.",
        nutrition: "Energie: 73 kcal, Fett: 0.1g, Kohlenhydrate: 15g, Eiweiß: 2g",
        storage: "Dunkel, kühl und trocken lagern. Nicht in den Kühlschrank legen.", category: "Gemüse"
    },
    { 
        id: 4, name: "Bio-Tomaten", 
        description: "Aromatische Strauchtomaten aus kontrolliert biologischem Anbau.", 
        price: "3.20", stock: 50, available: true, 
        image: "https://th.bing.com/th?q=Organic+Tomatoes&w=400&h=400&c=7",
        unitType: "kg", unitName: "kg",
        origin: "Deutschland", rating: 5.0, reviewCount: 112,
        descriptionLong: "Sonnengereifte Rispentomaten. Sie haben ein intensives, süß-säuerliches Aroma und festes Fruchtfleisch.",
        nutrition: "Energie: 18 kcal, Fett: 0.2g, Kohlenhydrate: 2.6g, Eiweiß: 1g",
        storage: "Bei Zimmertemperatur lagern, um das Aroma zu erhalten. Nicht in den Kühlschrank!", category: "Gemüse"
    },
    { 
        id: 5, name: "Bio-Gurken", 
        description: "Frische, wasserreiche Salatgurke aus regionalen Gewächshäusern.", 
        price: "2.40", stock: 70, available: true, 
        image: "https://th.bing.com/th?q=Organic+Cucumbers&w=400&h=400&c=7",
        unitType: "kg", unitName: "kg",
        origin: "Deutschland", rating: 4.0, reviewCount: 76,
        descriptionLong: "Eine klassische, ungespritzte Bio-Schlangengurke. Perfekt für frische Sommersalate oder pur als Erfrischung.",
        nutrition: "Energie: 15 kcal, Fett: 0.1g, Kohlenhydrate: 2g, Eiweiß: 0.6g",
        storage: "Nicht zu kalt lagern. Das Gemüsefach des Kühlschranks ist ideal.", category: "Gemüse"
    },
    { 
        id: 6, name: "Bio-Zwiebeln", 
        description: "Würzige Bio-Zwiebeln, unverzichtbar für jede gute Küche.", 
        price: "1.20", stock: 80, available: true, 
        image: "https://th.bing.com/th?q=Organic+Onions&w=400&h=400&c=7",
        unitType: "kg", unitName: "kg",
        origin: "Deutschland", rating: 4.0, reviewCount: 63,
        descriptionLong: "Braune Haushaltszwiebeln mit scharf-würzigem Geschmack. Ein absolutes Muss als Basis für Suppen, Saucen und Fleischgerichte.",
        nutrition: "Energie: 40 kcal, Fett: 0.2g, Kohlenhydrate: 9g, Eiweiß: 1.1g",
        storage: "Dunkel, trocken und luftig lagern.", category: "Gemüse"
    },
    { 
        id: 7, name: "Bio-Bananen", 
        description: "Süße Bio-Bananen direkt aus zertifiziertem Anbau.", 
        price: "2.80", stock: 120, available: true, 
        image: "https://th.bing.com/th?q=Organic+Bananas&w=400&h=400&c=7",
        unitType: "kg", unitName: "kg",
        origin: "Ecuador", rating: 5.0, reviewCount: 142,
        descriptionLong: "Leckere und nahrhafte Bio-Bananen, die unter fairen Bedingungen in Südamerika angebaut und geerntet wurden.",
        nutrition: "Energie: 89 kcal, Fett: 0.3g, Kohlenhydrate: 22g, Eiweiß: 1.1g",
        storage: "Zimmertemperatur. Nicht in den Kühlschrank legen, sonst werden sie braun.", category: "Obst"
    },
    { 
        id: 8, name: "Bio-Orangen", 
        description: "Saftige, sonnengereifte Bio-Orangen.", 
        price: "2.70", stock: 90, available: true, 
        image: "https://th.bing.com/th?q=Organic+Oranges&w=400&h=400&c=7",
        unitType: "kg", unitName: "kg",
        origin: "Spanien", rating: 5.0, reviewCount: 95,
        descriptionLong: "Wunderbar saftige Orangen aus kontrolliert biologischem Anbau in Spanien. Ideal für frisch gepressten Saft oder als starkes Vitamin-C-Snack.",
        nutrition: "Energie: 47 kcal, Fett: 0.1g, Kohlenhydrate: 11.7g, Eiweiß: 0.9g",
        storage: "Nach Möglichkeit an einem kühlen, trockenen Ort lagern.", category: "Obst"
    },
    { 
        id: 9, name: "Freiland-Eier", 
        description: "Frische Eier von glücklichen Hühnern aus Freilandhaltung (6 Stück).", 
        price: "3.20", stock: 40, available: true, 
        image: "https://th.bing.com/th?q=Fresh+Farm+Eggs&w=400&h=400&c=7",
        unitType: "pack", unitName: "Packung",
        origin: "Deutschland", rating: 5.0, reviewCount: 134,
        descriptionLong: "Sechs frische Eier der Güteklasse A aus kontrollierter Freilandhaltung. Unsere Hühner genießen viel Auslauf und natürliches Futter.",
        nutrition: "Energie: 155 kcal, Fett: 11g, Kohlenhydrate: 0.7g, Eiweiß: 13g (pro 100g)",
        storage: "Kühl lagern. Nach Ablauf des MHD durcherhitzen.", category: "Frischeprodukte"
    },
    { 
        id: 10, name: "Bio-Milch", 
        description: "Frische Bio-Vollmilch (1 Liter).", 
        price: "1.69", stock: 35, available: true, 
        image: "https://th.bing.com/th?q=Glass+of+fresh+milk&w=400&h=400&c=7",
        unitType: "piece", unitName: "Flasche",
        origin: "Hamburg", rating: 5.0, reviewCount: 89,
        descriptionLong: "Traditionell hergestellte Frischmilch in der umweltfreundlichen Flasche. Natürlich lecker.",
        nutrition: "Energie: 67 kcal, Fett: 3.8g, Kohlenhydrate: 4.8g, Eiweiß: 3.3g",
        storage: "Im Kühlschrank bei max. 8°C aufbewahren. Nach dem Öffnen rasch verbrauchen.", category: "Molkereiprodukte"
    },
    { 
        id: 11, name: "Bio-Honig", 
        description: "Naturreiner Bio-Blütenhonig aus der Hamburger Region (500g).", 
        price: "4.50", stock: 25, available: true, 
        image: "https://th.bing.com/th?q=Organic+Honey&w=400&h=400&c=7",
        unitType: "piece", unitName: "Glas",
        origin: "Hamburg", rating: 5.0, reviewCount: 57,
        descriptionLong: "Kalt geschleuderter Frühlingsblütenhonig mit milder, blumiger Süße. Perfekt für Tee, aufs Brot oder zum Backen.",
        nutrition: "Energie: 302 kcal, Fett: 0g, Kohlenhydrate: 75g, Eiweiß: 0.4g (pro 100g)",
        storage: "Lichtgeschützt und bei Raumtemperatur lagern. Nicht in den Kühlschrank.", category: "Naturkost"
    },
    {
        id: 12, name: "Bio-Joghurt", 
        description: "Cremiger Naturjoghurt (500g Becher).", 
        price: "1.99", stock: 40, available: true, 
        image: "https://th.bing.com/th?q=Organic+Yogurt&w=400&h=400&c=7",
        unitType: "piece", unitName: "Becher",
        origin: "Deutschland", rating: 4.0, reviewCount: 48,
        descriptionLong: "Milder Naturjoghurt aus 100% Bio-Heumilch mit naturbelassenem Fettgehalt.",
        nutrition: "Energie: 71 kcal, Fett: 3.8g, Kohlenhydrate: 4.5g, Eiweiß: 4.2g",
        storage: "Gekühlt lagern bei max. 8°C.", category: "Molkereiprodukte"
    },
    {
        id: 13, name: "Bio-Käse", 
        description: "Ausgezeichneter Bio-Käse direkt aus der Käserei (250g Stück).", 
        price: "3.99", stock: 35, available: true, 
        image: "https://th.bing.com/th?q=Organic+Cheese&w=400&h=400&c=7",
        unitType: "piece", unitName: "Stück",
        origin: "Deutschland", rating: 5.0, reviewCount: 66,
        descriptionLong: "Aromatischer, wochenlang gereifter Bio-Schnittkäse aus Kuhmilch. Herrlich nussiger Geschmack.",
        nutrition: "Energie: 360 kcal, Fett: 29g, Kohlenhydrate: 0g, Eiweiß: 25g",
        storage: "Im Kühlschrank bei 4-8 °C lagern. Vor dem Verzehr eine halbe Stunde atmen lassen.", category: "Molkereiprodukte"
    },
    { 
        id: 14, name: "Bio-Brot", 
        description: "Frisch gebackenes Bio-Vollkornbrot nach traditionellem Rezept.", 
        price: "2.99", stock: 30, available: true, 
        image: "https://th.bing.com/th?q=Organic+Bread&w=400&h=400&c=7",
        unitType: "piece", unitName: "Laib",
        origin: "Hamburg", rating: 5.0, reviewCount: 103,
        descriptionLong: "Ein saftiges, herzhaftes Roggen-Dinkel-Brot aus Natursauerteig. Es hält besonders lange frisch und sättigt hervorragend.",
        nutrition: "Energie: 210 kcal, Fett: 1.5g, Kohlenhydrate: 40g, Eiweiß: 6g",
        storage: "Am besten im Brottopf oder Römertopf bei Zimmertemperatur.", category: "Backwaren"
    },
    {
        id: 15, name: "Bio-Butter", 
        description: "Süßrahmbutter für feinsten Genuss (250g Packung).", 
        price: "2.49", stock: 50, available: true, 
        image: "https://th.bing.com/th?q=Organic+Butter&w=400&h=400&c=7",
        unitType: "piece", unitName: "Packung",
        origin: "Deutschland", rating: 4.0, reviewCount: 52,
        descriptionLong: "Streichzarte Süßrahmbutter aus frischer Bio-Sahne, perfekt z.B. für frisches Bio-Brot und zum Kochen & Backen.",
        nutrition: "Energie: 745 kcal, Fett: 82g, Kohlenhydrate: 0.6g, Eiweiß: 0.7g",
        storage: "Im Kühlschrank bei 3-8°C aufbewahren.", category: "Molkereiprodukte"
    }
];

const defaultDeliveryWindows = [
    { id: 1, window: "Vormittag (08:00 - 12:00)", active: true },
    { id: 2, window: "Nachmittag (13:00 - 17:00)", active: true }
];

const defaultCmsContent = {
    slogan: "Die Natur auf ihren Tab",
    description: "Entdecken Sie handverlesene Bio Produkte direkt von regionalen Erzeugern aus Hamburg und der Umgebung."
};

// --- Helper Functions ---
function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

function loadCustomers() {
    try {
        if (!fs.existsSync(CUSTOMERS_FILE)) {
            const initialUsers = [
                {
                    email: "admin@oekomarkt.de",
                    passwordHash: hashPassword("123"),
                    name: "Admin",
                    role: "admin",
                    orders: [],
                    createdAt: new Date().toISOString()
                }
            ];
            fs.writeFileSync(CUSTOMERS_FILE, JSON.stringify(initialUsers, null, 2), 'utf-8');
            return initialUsers;
        }
        return JSON.parse(fs.readFileSync(CUSTOMERS_FILE, 'utf-8'));
    } catch(err) {
        console.error("Error loading customers:", err);
        return [];
    }
}

function saveCustomers(data) {
    try {
        fs.writeFileSync(CUSTOMERS_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch(err) {
        console.error("Error saving customers:", err);
    }
}

function loadSiteData() {
    try {
        if (!fs.existsSync(SITEDATA_FILE)) {
            const initialData = {
                products: defaultProducts,
                deliveryWindows: defaultDeliveryWindows,
                cmsContent: defaultCmsContent
            };
            fs.writeFileSync(SITEDATA_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
            return initialData;
        }
        return JSON.parse(fs.readFileSync(SITEDATA_FILE, 'utf-8'));
    } catch(err) {
        console.error("Error loading site data:", err);
        return {
            products: defaultProducts,
            deliveryWindows: defaultDeliveryWindows,
            cmsContent: defaultCmsContent
        };
    }
}

function saveSiteData(data) {
    try {
        fs.writeFileSync(SITEDATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch(err) {
        console.error("Error saving site data:", err);
    }
}

// --- Exports block ---
module.exports = {
    // 1. Users & Orders (Nested in Customers JSON)
    registerUser(email, password, name) {
        const customers = loadCustomers();
        const normalizedEmail = email.toLowerCase().trim();
        
        const existing = customers.find(u => u.email === normalizedEmail);
        if (existing) {
            return { success: false, message: "Diese E-Mail ist bereits registriert!" };
        }

        const newUser = {
            email: normalizedEmail,
            name: name.trim() || normalizedEmail.split('@')[0],
            passwordHash: hashPassword(password),
            role: "customer",
            orders: [], // Nested orders per customer as requested
            createdAt: new Date().toISOString()
        };

        customers.push(newUser);
        saveCustomers(customers);
        return { success: true, user: { email: newUser.email, name: newUser.name, role: newUser.role } };
    },

    loginUser(email, password) {
        const customers = loadCustomers();
        const normalizedEmail = email.toLowerCase().trim();

        if (normalizedEmail === 'admin' && password === '123') {
            return { success: true, user: { email: "admin@oekomarkt.de", name: "Admin", role: "admin" } };
        }

        const user = customers.find(u => u.email === normalizedEmail);
        if (!user || user.passwordHash !== hashPassword(password)) {
            return { success: false, message: "E-Mail oder Passwort falsch!" };
        }

        return { success: true, user: { email: user.email, name: user.name, role: user.role } };
    },

    getOrders() {
        // Flatten all orders from all customers for Admin view
        const customers = loadCustomers();
        let allOrders = [];
        customers.forEach(c => {
            if (c.orders) {
                // Ensure order contains userEmail
                c.orders.forEach(o => allOrders.push({ ...o, userEmail: c.email }));
            }
        });
        return allOrders.sort((a,b) => new Date(b.date) - new Date(a.date));
    },

    getOrdersForUser(email) {
        const normalizedEmail = email.toLowerCase().trim();
        const customers = loadCustomers();
        const customer = customers.find(u => u.email === normalizedEmail);
        return customer && customer.orders ? customer.orders : [];
    },

    createOrder(orderData, userEmail) {
        const customers = loadCustomers();
        const items = orderData.items || [];
        const total = items.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);

        const emailToFind = userEmail ? userEmail.toLowerCase().trim() : 'guest';
        
        let customer = customers.find(u => u.email === emailToFind);
        if(!customer) {
            // Create guest entry if none exists
            customer = {
                email: emailToFind,
                name: 'Guest',
                role: 'guest',
                orders: [],
                createdAt: new Date().toISOString()
            };
            customers.push(customer);
        }

        if (!customer.orders) customer.orders = [];
        
        const newOrderId = Date.now(); // Unique ID
        
        const newOrder = {
            id: newOrderId,
            items,
            paymentMethod: orderData.paymentMethod,
            notes: orderData.notes || '',
            deliveryWindow: orderData.deliveryWindow || 'Standard',
            total: total.toFixed(2),
            status: 'in_bearbeitung',
            date: new Date().toISOString()
        };

        customer.orders.push(newOrder);

        // Update Stock in siteData
        const siteData = loadSiteData();
        items.forEach(cartItem => {
            const p = siteData.products.find(p => p.id === cartItem.id);
            if (p) {
                p.stock = Math.max(0, p.stock - cartItem.quantity);
            }
        });
        saveSiteData(siteData);
        saveCustomers(customers);

        return { ...newOrder, userEmail: emailToFind };
    },

    updateOrderStatus(id, status) {
        const customers = loadCustomers();
        let foundOrder = null;

        for (let c of customers) {
            if (c.orders) {
                const order = c.orders.find(o => o.id === id);
                if (order) {
                    order.status = status;
                    foundOrder = order;
                    break;
                }
            }
        }
        
        if (foundOrder) {
            saveCustomers(customers);
            return { success: true, order: foundOrder };
        }
        return { success: false };
    },

    // 2. Site Data Operations (Products, CMS, Delivery)
    getProducts() {
        return loadSiteData().products;
    },

    saveProducts(updatedProducts) {
        const data = loadSiteData();
        data.products = updatedProducts;
        saveSiteData(data);
    },

    addProduct(productData) {
        const data = loadSiteData();
        const newProduct = {
            id: data.products.length > 0 ? Math.max(...data.products.map(p => p.id)) + 1 : 1,
            name: productData.name,
            description: productData.description || "",
            price: parseFloat(productData.price || 0).toFixed(2),
            stock: parseInt(productData.stock || 0),
            available: productData.available === true,
            extraImages: productData.extraImages || [],
            image: productData.image || `https://th.bing.com/th?q=${encodeURIComponent(productData.name)}&w=400&h=400&c=7`
        };
        data.products.push(newProduct);
        saveSiteData(data);
        return newProduct;
    },

    updateProduct(id, productData) {
        const data = loadSiteData();
        const product = data.products.find(p => p.id === id);
        if (product) {
            if (productData.name !== undefined) product.name = productData.name;
            if (productData.description !== undefined) product.description = productData.description;
            if (productData.price !== undefined) product.price = parseFloat(productData.price).toFixed(2);
            if (productData.stock !== undefined) product.stock = parseInt(productData.stock);
            if (productData.available !== undefined) product.available = productData.available === true;
            if (productData.extraImages !== undefined) product.extraImages = productData.extraImages;
            if (productData.image !== undefined) product.image = productData.image;
            saveSiteData(data);
            return { success: true, product };
        }
        return { success: false };
    },

    deleteProduct(id) {
        const data = loadSiteData();
        const index = data.products.findIndex(p => p.id === id);
        if (index !== -1) {
            data.products.splice(index, 1);
            saveSiteData(data);
            return { success: true };
        }
        return { success: false };
    },

    getCmsContent() {
        return loadSiteData().cmsContent;
    },

    saveCmsContent(cmsContent) {
        const data = loadSiteData();
        data.cmsContent = cmsContent;
        saveSiteData(data);
    },

    getDeliveryWindows() {
        return loadSiteData().deliveryWindows;
    },

    saveDeliveryWindows(updatedWindows) {
        const data = loadSiteData();
        data.deliveryWindows = updatedWindows;
        saveSiteData(data);
    }
};
