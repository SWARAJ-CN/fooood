import imageCompression from "https://cdn.skypack.dev/browser-image-compression";

const prevImg = document.getElementById('image-preview'); 
const upload = document.getElementById('upload'); 
const text = document.getElementById('upload-text'); 
const foodName = document.getElementById('food-name').value;
const category = document.getElementById('category').value; 
const price =  document.getElementById('price').value; 
let url = '';
upload.addEventListener('change', async () => {

    const image = upload.files[0];

    if (!image) return;

    const imageUrl = URL.createObjectURL(image);

    prevImg.style.display = 'flex';
    text.style.display = 'none';
    

    const option = {
        maxSizeMB: 0.2,
        maxWidthOrHeight:800,
        useWebWorker: true,
        fileType:"image/webp",
        initialQuality:0.6,
    }

    const compressedFile = await imageCompression(image,option)
    const base64 = await imageCompression.getDataUrlFromFile(compressedFile);
    url = base64
    prevImg.src = url;
})


const user_data = JSON.parse(localStorage.getItem('authorizedAdmin'))

if(!user_data){
    window.location.replace('./AdminLogin.html');
}


const product_name = document.getElementById('food-name');
const product_description = document.getElementById('food-description');
const product_price = document.getElementById('price');
const product_type = document.getElementById('category');
const product_stock = document.getElementById('quantity');

const navAddItem = document.getElementById('nav-add-item');
const navAllItems = document.getElementById('nav-all-items');
const navTotalOrders = document.getElementById('nav-total-orders');
const navAdminSettings = document.getElementById('nav-admin-settings');
const addItemsPanel = document.getElementById('add-items');
const allItemsPanel = document.getElementById('all-items');
const totalOrdersPanel = document.getElementById('total-orders');
const adminSettingsPanel = document.getElementById('admin-settings');
const totalItemsCount = document.getElementById('total-items-count');
const totalOrdersCount = document.getElementById('total-orders-count');
const itemsList = document.getElementById('items-list');
const ordersList = document.getElementById('orders-list');
const foodForm = document.getElementById('food-form');

const panelButtons = [navAddItem, navAllItems, navTotalOrders, navAdminSettings];
const panels = [addItemsPanel, allItemsPanel, totalOrdersPanel, adminSettingsPanel];

function switchPanel(index) {
    panelButtons.forEach((button, idx) => {
        button.classList.toggle('active', idx === index);
        panels[idx].classList.toggle('active', idx === index);
        panels[idx].classList.toggle('hidden', idx !== index);
    });
    if (index === 1) renderAllItems();
    if (index === 2) renderAllOrders();
}

navAddItem.addEventListener('click', () => switchPanel(0));
navAllItems.addEventListener('click', () => switchPanel(1));
navTotalOrders.addEventListener('click', () => switchPanel(2));
navAdminSettings.addEventListener('click', () => switchPanel(3));

function loadProducts() {
    const data = localStorage.getItem('product_data');
    return data ? JSON.parse(data) : [];
}

function loadOrdersData() {
    const rawOrders = localStorage.getItem('orders');
    if (!rawOrders) return [];
    const stored = JSON.parse(rawOrders);
    return Object.keys(stored).flatMap(userKey => {
        const userOrders = stored[userKey] || [];
        return userOrders.map(order => ({ ...order, userKey }));
    });
}

function renderAllItems() {
    const products = loadProducts();
    totalItemsCount.textContent = products.length;
    if (!products.length) {
        itemsList.innerHTML = '<p>No uploaded items yet.</p>';
        return;
    }
    itemsList.innerHTML = products.map(product => {
        return `
            <div class="item-card">
                <img src="${product.image || 'https://via.placeholder.com/120'}" alt="${product.name}">
                <div class="item-details">
                    <h3>${product.name}</h3>
                    <p>${product.description}</p>
                    <p><strong>Category:</strong> ${product.category}</p>
                    <p><strong>Price:</strong> $${parseFloat(product.price).toFixed(2)}</p>
                    <p><strong>Stock:</strong> ${product.stock}</p>
                    <p><strong>Uploaded by:</strong> ${product.userKey || 'unknown'}</p>
                    <div class="item-actions">
                        <button class="edit-item-button" data-product-id="${product.id}">Edit</button>
                        <button class="delete-item-button" data-product-id="${product.id}">Delete</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    attachItemActions();
}

let editingProductId = null;

function attachItemActions() {
    const editButtons = document.querySelectorAll('.edit-item-button');
    const deleteButtons = document.querySelectorAll('.delete-item-button');

    editButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.productId;
            startEditProduct(id);
        });
    });

    deleteButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.productId;
            if (!confirm('Delete this product? This cannot be undone.')) return;
            deleteProduct(id);
        });
    });
}

function startEditProduct(id) {
    const products = loadProducts();
    const prod = products.find(p => String(p.id) === String(id));
    if (!prod) return alert('Product not found');
    editingProductId = prod.id;
    // populate form
    product_name.value = prod.name;
    product_description.value = prod.description;
    product_price.value = prod.price;
    product_type.value = prod.category;
    product_stock.value = prod.stock;
    if (prod.image) {
        prevImg.style.display = 'flex';
        prevImg.src = prod.image;
        text.style.display = 'none';
        url = prod.image;
    }
    // switch to add item panel
    switchPanel(0);
}

function deleteProduct(id) {
    let products = loadProducts();
    products = products.filter(p => String(p.id) !== String(id));
    localStorage.setItem('product_data', JSON.stringify(products));
    renderAllItems();
    alert('Product deleted');
}

function saveOrders(orders) {
    localStorage.setItem('orders', JSON.stringify(orders));
}

function renderAllOrders() {
    const orders = loadOrdersData();
    totalOrdersCount.textContent = orders.length;
    if (!orders.length) {
        ordersList.innerHTML = '<p>No orders found.</p>';
        return;
    }
    ordersList.innerHTML = orders.map((order, index) => {
        const products = order.items || order.products || [];
        const itemsHtml = products.map(item => `<li>${item.name} x ${item.quantity || item.qty || item.quantity}</li>`).join('');
        return `
            <div class="order-card">
                <div class="order-meta">
                    <h3>Order #${order.id || index + 1}</h3>
                    <p><strong>User:</strong> ${order.userKey}</p>
                    <p><strong>Status:</strong> ${order.status || 'Pending'}</p>
                    <p><strong>Payment:</strong> ${order.paymentMethod || order.paymentType || 'N/A'} (${order.paymentStatus || 'N/A'})</p>
                    <p><strong>Total:</strong> $${parseFloat(order.total || 0).toFixed(2)}</p>
                    <p><strong>Address:</strong> ${formatAddress(order.address)}</p>
                    <p><strong>Items:</strong></p>
                    <ul>${itemsHtml}</ul>
                </div>
                <div class="order-actions">
                    <select data-order-id="${order.id}" class="order-status-select">
                        <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="Paid" ${order.status === 'Paid' ? 'selected' : ''}>Paid</option>
                        <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                        <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                    </select>
                    <button type="button" data-order-id="${order.id}" class="update-order-button">Update Status</button>
                </div>
            </div>
        `;
    }).join('');
    attachOrderActions();
}

function attachOrderActions() {
    const buttons = document.querySelectorAll('.update-order-button');
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const orderId = button.dataset.orderId;
            const select = document.querySelector(`.order-status-select[data-order-id="${orderId}"]`);
            if (!select) return;
            const newStatus = select.value;
            const allOrders = JSON.parse(localStorage.getItem('orders') || '{}');
            let updated = false;
            Object.keys(allOrders).forEach(userKey => {
                allOrders[userKey] = allOrders[userKey].map(order => {
                    if (String(order.id) === String(orderId)) {
                        updated = true;
                        return { ...order, status: newStatus };
                    }
                    return order;
                });
            });
            if (updated) {
                localStorage.setItem('orders', JSON.stringify(allOrders));
                renderAllOrders();
            }
        });
    });
}

function formatAddress(address) {
    if (!address) return 'No address';
    if (typeof address === 'string') return address;
    try {
        const parts = [address.line1, address.line2, address.city, address.state, address.postcode, address.country];
        return parts.filter(Boolean).join(', ');
    } catch (e) {
        return String(address);
    }
}

if (!user_data) {
    window.location.replace('./AdminLogin.html');
}

foodForm.addEventListener('submit', event => {
    event.preventDefault();
    const data = localStorage.getItem('product_data');
    const product_data = data ? JSON.parse(data) : [];
    try {
        if (editingProductId) {
            // replace existing product
            const idx = product_data.findIndex(p => String(p.id) === String(editingProductId));
            if (idx === -1) {
                alert('Original product not found. Publishing as new item.');
            } else {
                product_data[idx] = {
                    ...product_data[idx],
                    name: product_name.value,
                    description: product_description.value,
                    price: product_price.value,
                    category: product_type.value,
                    stock: product_stock.value,
                    image: url || product_data[idx].image,
                };
                localStorage.setItem('product_data', JSON.stringify(product_data));
                alert('Product updated successfully.');
                editingProductId = null;
                foodForm.reset();
                prevImg.style.display = 'none';
                text.style.display = 'block';
                url = '';
                renderAllItems();
                return;
            }
        }

        const newProduct = {
            id: Date.now(),
            userKey: user_data.key,
            name: product_name.value,
            description: product_description.value,
            price: product_price.value,
            category: product_type.value,
            stock: product_stock.value,
            image: url,
        };
        product_data.push(newProduct);
        localStorage.setItem('product_data', JSON.stringify(product_data));
        alert('Item published successfully.');
        foodForm.reset();
        prevImg.style.display = 'none';
        text.style.display = 'block';
        url = '';
        renderAllItems();
    } catch (error) {
        console.log(error);
        alert('Unable to publish item. Check console for details.');
    }
});

// Initialize default panel and data counts.
renderAllItems();
renderAllOrders();
