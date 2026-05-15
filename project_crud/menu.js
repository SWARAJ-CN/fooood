function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function formatSavedAddress(address) {
  const parts = [address.line1, address.line2, address.city, address.state, address.postcode, address.country];
  return parts.filter(Boolean).join(', ');
}

function updateCartBadge() {
  const cartBadge = document.getElementById('cart-badge');
  if (!cartBadge) return;
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartBadge.textContent = totalItems;
}

function buildCategoryOptions(products) {
  const categories = products
    .map((product) => product.category || 'Uncategorized')
    .filter((value, index, self) => self.indexOf(value) === index)
    .sort();

  const categorySelect = document.getElementById('category-filter');
  categorySelect.innerHTML = '<option value="all">All categories</option>';
  categories.forEach((category) => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
  });
}

function renderProducts(products) {
  const menuProducts = document.getElementById('menu-products');
  const noResults = document.getElementById('no-results');
  menuProducts.innerHTML = '';

  if (!products.length) {
    noResults.style.display = 'block';
    return;
  }

  noResults.style.display = 'none';

  products.forEach((product) => {
    const card = document.createElement('div');
    card.className = 'menu-card';
    card.innerHTML = `
      <div class="menu-card-image">
        <img src="${product.image}" alt="${product.name}">
        <span class="category-badge">${product.category || 'Food'}</span>
      </div>
      <div class="menu-card-content">
        <h3>${product.name}</h3>
        <p class="menu-card-desc">${product.description}</p>
        <div class="menu-card-footer">
          <span class="menu-card-price">₹${product.price}</span>
          <button class="menu-card-btn" data-id="${product.id}">Add to Cart</button>
        </div>
      </div>
    `;

    card.addEventListener('click', (event) => {
      if (event.target.closest('.menu-card-btn')) {
        const productId = event.target.closest('.menu-card-btn').getAttribute('data-id');
        addToCart(productId, 1);
      } else {
        window.location.href = `./details.html?id=${product.id}`;
      }
    });

    menuProducts.appendChild(card);
  });
}

function addToCart(productId, quantity) {
  const products = JSON.parse(localStorage.getItem('product_data')) || [];
  const product = products.find((item) => item.id == productId);
  if (!product) return;

  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.quantity += quantity;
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
}

function filterProducts() {
  const term = document.getElementById('filter-search').value.trim().toLowerCase();
  const category = document.getElementById('category-filter').value;
  const priceFilter = document.getElementById('price-filter').value;

  const products = JSON.parse(localStorage.getItem('product_data')) || [];
  let filtered = products;

  if (term) {
    filtered = filtered.filter((product) => {
      return (
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        String(product.price).includes(term) ||
        (product.category || '').toLowerCase().includes(term)
      );
    });
  }

  if (category && category !== 'all') {
    filtered = filtered.filter((product) => (product.category || 'Uncategorized') === category);
  }

  if (priceFilter !== 'all') {
    filtered = filtered.filter((product) => {
      const price = Number(product.price) || 0;
      if (priceFilter === 'under-200') return price < 200;
      if (priceFilter === '200-500') return price >= 200 && price <= 500;
      if (priceFilter === '500-1000') return price >= 500 && price <= 1000;
      if (priceFilter === 'above-1000') return price > 1000;
      return true;
    });
  }

  renderProducts(filtered);
}

function applyInitialFilters() {
  const query = getQueryParam('q');
  const category = getQueryParam('category');
  const price = getQueryParam('price');

  const filterSearch = document.getElementById('filter-search');
  const categoryFilter = document.getElementById('category-filter');
  const priceFilter = document.getElementById('price-filter');

  if (query) {
    filterSearch.value = query;
  }
  if (category && categoryFilter.querySelector(`option[value="${category}"]`)) {
    categoryFilter.value = category;
  }
  if (price && priceFilter.querySelector(`option[value="${price}"]`)) {
    priceFilter.value = price;
  }
}

function initializeMenuPage() {
  const products = JSON.parse(localStorage.getItem('product_data')) || [];
  buildCategoryOptions(products);
  applyInitialFilters();
  filterProducts();

  const filterSearch = document.getElementById('filter-search');
  const categoryFilter = document.getElementById('category-filter');
  const priceFilter = document.getElementById('price-filter');
  const clearFilters = document.getElementById('clear-filters');
  const navSearch = document.getElementById('item-search');

  filterSearch.addEventListener('input', filterProducts);
  categoryFilter.addEventListener('change', filterProducts);
  priceFilter.addEventListener('change', filterProducts);

  clearFilters.addEventListener('click', () => {
    filterSearch.value = '';
    categoryFilter.value = 'all';
    priceFilter.value = 'all';
    filterProducts();
  });

  if (navSearch) {
    navSearch.value = filterSearch.value;
    navSearch.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      filterSearch.value = event.target.value.trim();
      filterProducts();
    });
  }

  updateCartBadge();
}

initializeMenuPage();
