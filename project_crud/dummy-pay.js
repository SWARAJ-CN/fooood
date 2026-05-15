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

function saveOrder(orderData) {
  const userKey = getAuthorizedKey();
  if (!userKey) return;

  const orders = JSON.parse(localStorage.getItem('orders')) || {};
  orders[userKey] = orders[userKey] || [];
  orders[userKey].unshift(orderData);
  localStorage.setItem('orders', JSON.stringify(orders));
}

function loadPendingOrder() {
  const raw = localStorage.getItem('pendingOrder');
  return raw ? JSON.parse(raw) : null;
}

function clearPendingOrder() {
  localStorage.removeItem('pendingOrder');
}

function showOrderDetails(order) {
  const detailsEl = document.getElementById('pay-details');
  if (!detailsEl) return;

  detailsEl.innerHTML = `
    <div><strong>Order ID:</strong> ${order.id}</div>
    <div><strong>Created:</strong> ${formatDate(order.createdAt)}</div>
    <div><strong>Amount:</strong> ${formatCurrency(order.total)}</div>
    <div><strong>Status:</strong> ${order.status}</div>
  `;
}

function completePayment(order) {
  const messageEl = document.getElementById('pay-message');
  const orderLink = document.getElementById('order-link');

  const userKey = getAuthorizedKey();
  if (!userKey) {
    messageEl.textContent = 'Please sign in again to complete payment.';
    return;
  }

  order.status = 'Paid';
  order.paymentStatus = 'Paid';
  saveOrder(order);
  localStorage.removeItem('cart');
  clearPendingOrder();

  messageEl.textContent = 'Payment successful! Your order is confirmed. Redirecting to home...';
  orderLink.style.display = 'inline-block';
}

function initPaymentPage() {
  const order = loadPendingOrder();
  const messageEl = document.getElementById('pay-message');
  const orderLink = document.getElementById('order-link');

  if (!order) {
    messageEl.textContent = 'No pending payment found. Please return to the cart and try again.';
    orderLink.href = './cart.html';
    orderLink.textContent = 'Back to Cart';
    orderLink.style.display = 'inline-block';
    return;
  }

  showOrderDetails(order);
  orderLink.style.display = 'none';
  setTimeout(() => {
    completePayment(order);
    window.location.href = './orders.html';
  }, 3000);
}

initPaymentPage();