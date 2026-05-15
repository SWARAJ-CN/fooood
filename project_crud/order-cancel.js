function getAuthorizedKey() {
  const auth = JSON.parse(localStorage.getItem('authorized')) || null;
  return auth && auth.key ? auth.key : null;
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

function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function loadOrder() {
  const orderId = getQueryParam('id');
  const userKey = getAuthorizedKey();
  const noteEl = document.getElementById('cancel-note');
  const detailEl = document.getElementById('cancel-order-detail');
  const cancelBtn = document.getElementById('confirm-cancel');

  if (!userKey) {
    noteEl.textContent = 'Please sign in to cancel your orders.';
    cancelBtn.style.display = 'none';
    return null;
  }

  const orders = JSON.parse(localStorage.getItem('orders')) || {};
  const userOrders = orders[userKey] || [];
  const order = userOrders.find((item) => item.id === orderId);

  if (!order) {
    noteEl.textContent = 'Order not found. Please return to your orders list.';
    cancelBtn.style.display = 'none';
    detailEl.style.display = 'none';
    return null;
  }

  if (order.status === 'Cancelled') {
    noteEl.textContent = 'This order is already cancelled.';
    cancelBtn.style.display = 'none';
  }

  detailEl.innerHTML = `
    <div><strong>Order ID:</strong> ${order.id}</div>
    <div><strong>Status:</strong> ${order.status}</div>
    <div><strong>Created:</strong> ${formatDate(order.createdAt)}</div>
    <div><strong>Total:</strong> ${formatCurrency(order.total)}</div>
    <div style="margin-top:12px;"><strong>Delivery Address</strong><br>${order.address.line1}<br>${order.address.line2 ? order.address.line2 + '<br>' : ''}${order.address.city}, ${order.address.state} ${order.address.postcode}<br>${order.address.country}</div>
    <div style="margin-top:12px;"><strong>Items</strong>${order.items.map((item) => `
      <div style="margin-top:10px; padding:10px; border-radius:12px; background:#fff; border:1px solid #e2e8f0;">
        <div><strong>${item.name}</strong> x ${item.quantity}</div>
        <div style="color:#475569;">${item.quantity} x ${formatCurrency(item.price)} = ${formatCurrency(item.quantity * item.price)}</div>
      </div>
    `).join('')}</div>
  `;

  return order;
}

function cancelOrder(order) {
  const userKey = getAuthorizedKey();
  if (!userKey || !order) return;

  const orders = JSON.parse(localStorage.getItem('orders')) || {};
  const userOrders = orders[userKey] || [];
  const orderIndex = userOrders.findIndex((item) => item.id === order.id);
  if (orderIndex === -1) return;

  orders[userKey][orderIndex].status = 'Cancelled';
  localStorage.setItem('orders', JSON.stringify(orders));
  window.location.href = './orders.html';
}

const order = loadOrder();
const cancelBtn = document.getElementById('confirm-cancel');
if (cancelBtn) {
  cancelBtn.addEventListener('click', () => {
    if (!order) return;
    if (order.status === 'Cancelled') return;
    cancelOrder(order);
  });
}
