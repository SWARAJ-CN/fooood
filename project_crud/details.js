function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function loadProductDetails() {
  const productId = getQueryParam('id');
  const products = JSON.parse(localStorage.getItem('product_data')) || [];
  const product = products.find((item) => item.id == productId);

  if (!product) {
    document.body.innerHTML = `
      <div style="padding: 64px; text-align:center; font-family: Arial, sans-serif;">
        <h1>Product not found</h1>
        <p>The item you requested could not be loaded.</p>
        <a href="./index.html" style="color:#2e7d32; font-weight:700; text-decoration:none;">Back to Home</a>
      </div>
    `;
    return;
  }

  const imageEl = document.querySelector('.product-image img');
  const titleEl = document.querySelector('.product-title');
  const skuEl = document.querySelector('.sku');
  const priceEl = document.querySelector('.price');
  const descriptionEl = document.querySelector('.description p');
  const badgeEl = document.querySelector('.badge');
  const stockEl = document.querySelector('.stock-count');

  imageEl.src = product.image;
  imageEl.alt = product.name;
  titleEl.textContent = product.name;
  skuEl.textContent = `ID: ${product.id}`;
  priceEl.textContent = `₹${product.price}`;
  descriptionEl.textContent = product.description;
  badgeEl.textContent = product.category ? product.category : 'Food';
  stockEl.textContent = product.stock ? `${product.stock} units left` : '30 units left';

  const quantityInput = document.querySelector('.quantity input');
  const quantityButtons = document.querySelectorAll('.quantity button');
  const addBtn = document.querySelector('.add-btn');

  quantityInput.value = 1;
  quantityInput.min = 1;

  quantityButtons.forEach((button) => {
    button.addEventListener('click', () => {
      let value = parseInt(quantityInput.value, 10) || 1;
      if (button.textContent.trim() === '+') {
        value += 1;
      } else {
        value = Math.max(1, value - 1);
      }
      quantityInput.value = value;
    });
  });

  addBtn.addEventListener('click', () => {
    const quantity = Math.max(1, parseInt(quantityInput.value, 10) || 1);
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingItem = cart.find((item) => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        description: product.description,
        quantity,
      });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    alert(`${quantity} x ${product.name} added to cart!`);
    quantityInput.value = 1;
  });

  loadRelatedProducts(product.id);
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  badge.textContent = total;
}

function loadRelatedProducts(currentId) {
  const relatedGrid = document.getElementById('related-grid');
  if (!relatedGrid) return;

  const products = JSON.parse(localStorage.getItem('product_data')) || [];
  relatedGrid.innerHTML = '';

  products.forEach((item) => {
    const relatedItem = document.createElement('a');
    relatedItem.href = `./details.html?id=${item.id}`;
    relatedItem.className = 'related-item';
    relatedItem.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="related-img">
      <span class="related-name">${item.name}</span>
      <span class="related-price">₹${item.price}</span>
    `;
    relatedGrid.appendChild(relatedItem);
  });
}

loadProductDetails();
updateCartBadge();
