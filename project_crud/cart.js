
const cartItemsContainer = document.getElementById('cart-items');
const cartEmpty = document.getElementById('cart-empty');
const cartContent = document.getElementById('cart-content');
const subtotalEl = document.getElementById('subtotal');
const taxEl = document.getElementById('tax');
const totalEl = document.getElementById('total');
const checkoutBtn = document.getElementById('checkout-btn');

const addressLine1 = document.getElementById('address-line1');
const addressLine2 = document.getElementById('address-line2');
const addressCity = document.getElementById('address-city');
const addressState = document.getElementById('address-state');
const addressPostcode = document.getElementById('address-postcode');
const addressCountry = document.getElementById('address-country');
const saveAddressBtn = document.getElementById('save-address-btn');
const savedAddressEl = document.getElementById('saved-address');
const paymentMethodRadios = document.querySelectorAll('input[name="payment-method"]');
const cardDetailsSection = document.getElementById('card-details');
const cardNumberInput = document.getElementById('card-number');
const cardNameInput = document.getElementById('card-name');
const cardExpiryInput = document.getElementById('card-expiry');
const cardCvvInput = document.getElementById('card-cvv');

const DELIVERY_CHARGE = 50;
const TAX_RATE = 0.18;

// Load and display cart
function loadCart() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  loadSavedAddress();

  if (cart.length === 0) {
    cartEmpty.style.display = 'block';
    cartContent.style.display = 'none';
  } else {
    cartEmpty.style.display = 'none';
    cartContent.style.display = 'grid';
    displayCartItems(cart);
    updateSummary(cart);
  }
}

function getAuthorizedKey() {
  const auth = JSON.parse(localStorage.getItem('authorized')) || null;
  return auth && auth.key ? auth.key : null;
}

function loadSavedAddress() {
  const userKey = getAuthorizedKey();
  const addresses = JSON.parse(localStorage.getItem('deliveryAddress')) || {};
  const savedAddress = userKey ? addresses[userKey] || null : null;

  if (!savedAddress) {
    savedAddressEl.style.display = 'none';
    return;
  }

  addressLine1.value = savedAddress.line1 || '';
  addressLine2.value = savedAddress.line2 || '';
  addressCity.value = savedAddress.city || '';
  addressState.value = savedAddress.state || '';
  addressPostcode.value = savedAddress.postcode || '';
  addressCountry.value = savedAddress.country || '';

  savedAddressEl.style.display = 'block';
  savedAddressEl.textContent = formatSavedAddress(savedAddress);
}

function toggleCardDetails() {
  const selectedMethod = document.querySelector('input[name="payment-method"]:checked')?.value;
  if (selectedMethod === 'card') {
    cardDetailsSection.style.display = 'grid';
  } else {
    cardDetailsSection.style.display = 'none';
  }
}

function formatSavedAddress(address) {
  const parts = [address.line1, address.line2, address.city, address.state, address.postcode, address.country];
  return parts.filter(Boolean).join(', ');
}

function saveOrder(orderData) {
  const userKey = getAuthorizedKey();
  if (!userKey) return;

  const orders = JSON.parse(localStorage.getItem('orders')) || {};
  orders[userKey] = orders[userKey] || [];
  orders[userKey].unshift(orderData);
  localStorage.setItem('orders', JSON.stringify(orders));
}

function storePendingOrder(orderData) {
  localStorage.setItem('pendingOrder', JSON.stringify(orderData));
}

function clearPendingOrder() {
  localStorage.removeItem('pendingOrder');
}

// Display cart items
function displayCartItems(cart) {
  cartItemsContainer.innerHTML = '';

  cart.forEach((item) => {
    const itemTotal = item.price * item.quantity;
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="item-image">
      <div class="item-details">
        <div class="item-name">${item.name}</div>
        <div class="item-description">${item.description}</div>
        <div class="item-price">₹${item.price} x ${item.quantity} = ₹${itemTotal}</div>
      </div>
      <div class="quantity-controls">
        <button class="quantity-btn" onclick="decreaseQuantity(${item.id})">−</button>
        <div class="quantity-display">${item.quantity}</div>
        <button class="quantity-btn" onclick="increaseQuantity(${item.id})">+</button>
      </div>
      <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
    `;
    cartItemsContainer.appendChild(cartItem);
  });
}


function increaseQuantity(itemId) {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  const item = cart.find((i) => i.id === itemId);

  if (item) {
    item.quantity += 1;
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCart();
  }
}

// Update quantity - decrease
function decreaseQuantity(itemId) {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  const item = cart.find((i) => i.id === itemId);

  if (item && item.quantity > 1) {
    item.quantity -= 1;
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCart();
  } else if (item && item.quantity === 1) {
    removeFromCart(itemId);
  }
}

// Remove from cart
function removeFromCart(itemId) {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  cart = cart.filter((item) => item.id !== itemId);
  localStorage.setItem('cart', JSON.stringify(cart));
  loadCart();
}

// Update order summary
function updateSummary(cart) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax + DELIVERY_CHARGE;

  subtotalEl.textContent = `₹${subtotal}`;
  taxEl.textContent = `₹${tax}`;
  totalEl.textContent = `₹${total}`;
}

// Save address
saveAddressBtn.addEventListener('click', () => {
  const addressData = {
    line1: addressLine1.value.trim(),
    line2: addressLine2.value.trim(),
    city: addressCity.value.trim(),
    state: addressState.value.trim(),
    postcode: addressPostcode.value.trim(),
    country: addressCountry.value.trim(),
  };

  if (!addressData.line1 || !addressData.city || !addressData.state || !addressData.postcode || !addressData.country) {
    alert('Please fill in all required address fields before saving.');
    return;
  }

  const userKey = getAuthorizedKey();
  if (!userKey) {
    alert('Please sign in to save your delivery address.');
    return;
  }

  const addresses = JSON.parse(localStorage.getItem('deliveryAddress')) || {};
  addresses[userKey] = addressData;
  localStorage.setItem('deliveryAddress', JSON.stringify(addresses));

  savedAddressEl.style.display = 'block';
  savedAddressEl.textContent = formatSavedAddress(addressData);
  alert('Delivery address saved successfully for user: ' + userKey);
});

paymentMethodRadios.forEach((radio) => radio.addEventListener('change', toggleCardDetails));
if (cardDetailsSection) toggleCardDetails();

// Checkout
checkoutBtn.addEventListener('click', () => {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const userKey = getAuthorizedKey();
  const addresses = JSON.parse(localStorage.getItem('deliveryAddress')) || {};
  const savedAddress = userKey ? addresses[userKey] || null : null;
  const paymentMethod = document.querySelector('input[name="payment-method"]:checked')?.value || 'cod';

  if (cart.length === 0) {
    alert('Your cart is empty. Please add some items first.');
    return;
  }

  if (!userKey) {
    alert('Please sign in to save and use your delivery address.');
    return;
  }

  if (!savedAddress) {
    alert('Please add a delivery address before checkout.');
    return;
  }

  if (paymentMethod === 'card') {
    const cardNumber = cardNumberInput.value.replace(/\s+/g, '');
    const cardName = cardNameInput.value.trim();
    const cardExpiry = cardExpiryInput.value.trim();
    const cardCvv = cardCvvInput.value.trim();

    if (cardNumber.length < 12 || !/^[0-9]+$/.test(cardNumber)) {
      alert('Please enter a valid card number.');
      return;
    }
    if (!cardName) {
      alert('Please enter the name on card.');
      return;
    }
    // if (!/^(0[1-9]|1[0-2])\/(\d{2})$/.test(cardExpiry)) {
    //   alert('Please enter a valid expiry date in MM/YY format.');
    //   return;
    // }
    if (cardCvv.length < 3 || cardCvv.length > 4 || !/^[0-9]+$/.test(cardCvv)) {
      alert('Please enter a valid CVV.');
      return;
    }
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax + DELIVERY_CHARGE;
  const orderData = {
    id: `ORD-${Date.now()}`,
    createdAt: new Date().toISOString(),
    items: cart,
    address: savedAddress,
    subtotal,
    tax,
    delivery: DELIVERY_CHARGE,
    total,
    paymentMethod: paymentMethod === 'card' ? 'Card' : 'Cash on Delivery',
    paymentStatus: paymentMethod === 'card' ? 'Pending Payment' : 'Pending COD',
  };

  if (paymentMethod === 'card') {
    orderData.cardInfo = {
      last4: cardNumberInput.value.slice(-4),
      expiry: cardExpiryInput.value.trim(),
      name: cardNameInput.value.trim(),
    };
    storePendingOrder(orderData);
    window.location.href = './dummy-pay.html';
  } else {
    orderData.status = 'Pending';
    saveOrder(orderData);
    localStorage.removeItem('cart');
    loadCart();
    updateCartBadge();
    alert(`Order placed successfully with Cash on Delivery!\nOrder ID: ${orderData.id}\nTotal: ₹${orderData.total}`);
  }
});

loadCart();
