function getAuthorizedKey() {
  const auth = JSON.parse(localStorage.getItem('authorized')) || null;
  return auth && auth.key ? auth.key : null;
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  badge.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function formatCurrency(amount) {
  return `₹${amount}`;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function renderOrders(orders) {
  const ordersContainer = document.getElementById('orders-container');
  const noOrders = document.getElementById('no-orders');
  ordersContainer.innerHTML = '';

  if (!orders.length) {
    noOrders.style.display = 'block';
    return;
  }

  noOrders.style.display = 'none';

  orders.forEach((order) => {
    const card = document.createElement('div');
    card.style.background = '#fff';
    card.style.borderRadius = '16px';
    card.style.boxShadow = '0 8px 24px rgba(0,0,0,0.06)';
    card.style.padding = '24px';

    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px;">
        <div>
          <div style="font-size:1.05rem; font-weight:700; color:#1b4d3e;">Order ID: ${order.id}</div>
          <div style="color:#607d8b; margin-top:6px;">${formatDate(order.createdAt)}</div>
          <div style="color:#475569; margin-top:8px;">Payment: ${order.paymentMethod || 'Unknown'} — ${order.paymentStatus || 'Unknown'}</div>
        </div>
        <div style="font-weight:700; color:#ff6b35;">${order.status}</div>
      </div>
      <div style="margin-top:20px; display:grid; gap:12px;">
        ${order.items.map((item) => `
          <div style="display:flex; justify-content:space-between; gap:12px; align-items:center; padding:12px; background:#f8fafc; border-radius:12px;">
            <div style="flex:1; min-width:160px;">
              <div style="font-weight:700; color:#1f2937;">${item.name}</div>
              <div style="font-size:0.9rem; color:#475569;">${item.description}</div>
            </div>
            <div style="text-align:right; min-width:110px;">
              <div>${item.quantity} x ${formatCurrency(item.price)}</div>
              <div style="font-weight:700; margin-top:6px;">${formatCurrency(item.quantity * item.price)}</div>
            </div>
          </div>
        `).join('')}
      </div>
      <div style="margin-top:20px; display:grid; gap:10px;">
        <div style="display:flex; justify-content:space-between; color:#475569;"><span>Subtotal</span><span>${formatCurrency(order.subtotal)}</span></div>
        <div style="display:flex; justify-content:space-between; color:#475569;"><span>Delivery</span><span>${formatCurrency(order.delivery)}</span></div>
        <div style="display:flex; justify-content:space-between; color:#475569;"><span>Tax</span><span>${formatCurrency(order.tax)}</span></div>
        <div style="display:flex; justify-content:space-between; font-weight:700; font-size:1.05rem;"><span>Total</span><span>${formatCurrency(order.total)}</span></div>
      </div>
      <div style="margin-top:20px; background:#f1f5f2; padding:16px; border-radius:14px; color:#1f2937;">
        <div style="font-weight:700; margin-bottom:10px;">Delivery Address</div>
        <div>${order.address.line1}</div>
        ${order.address.line2 ? `<div>${order.address.line2}</div>` : ''}
        <div>${order.address.city}, ${order.address.state} ${order.address.postcode}</div>
        <div>${order.address.country}</div>
      </div>
      <div style="margin-top:20px; display:flex; gap:12px; flex-wrap:wrap; align-items:center;">
        ${order.status !== 'Cancelled' ? `
          <a href="./order-cancel.html?id=${order.id}" style="padding:12px 18px; background:#ff6b35; color:white; border-radius:12px; text-decoration:none; font-weight:700;">Cancel Order</a>
        ` : `
          <div style="padding:12px 18px; background:#ffe3e3; color:#d63031; border-radius:12px; font-weight:700;">Order Cancelled</div>
        `}
      </div>
    `;

    ordersContainer.appendChild(card);
  });
}

function initializeOrdersPage() {
  const userKey = getAuthorizedKey();
  const noOrders = document.getElementById('no-orders');

  if (!userKey) {
    noOrders.style.display = 'block';
    noOrders.textContent = 'Please sign in to view your orders.';
    return;
  }

  const allOrders = JSON.parse(localStorage.getItem('orders')) || {};
  const orders = allOrders[userKey] || [];
  renderOrders(orders);
  updateCartBadge();

  const searchInput = document.getElementById('item-search');
  if (searchInput) {
    searchInput.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      const query = event.target.value.trim();
      if (!query) return;
      window.location.href = `./menu.html?q=${encodeURIComponent(query)}`;
    });
  }
}

initializeOrdersPage();
