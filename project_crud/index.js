
document.getElementById('year').innerText = new Date().getFullYear(); //year for copyright

const firstLetter = document.getElementById('user-letter')

// Update cart badge
function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const cartBadge = document.getElementById('cart-badge');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartBadge.textContent = totalItems;
}

async function updateSearchPlaceholder() {
  try {
    const position = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject);
    });

    const { latitude: lat, longitude: lon } = position.coords;

    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
    );

    const data = await response.json();

    const searchKey = document.getElementById('item-search');

    if (searchKey) {
      const area =
        data.address.suburb ||
        data.address.neighbourhood ||
        data.address.road ||
        data.address.city ||
        "your area";

      const city =
        data.address.city ||
        data.address.town ||
        data.address.village ||
        "";
      const state =
        data.address.state ||
        data.address.region ||
        "";

      const country =
        data.address.country ||
        "";

      const pincode = data.address.postcode || "";

      searchKey.placeholder = `Masala dosa near ${area}`;

      return { area, city, state, country, pincode } // send data outof the function
    }

  } catch (error) {
    console.error("Error fetching location:", error.message);

    const searchKey = document.getElementById('item-search');

    if (searchKey) {
      searchKey.placeholder = "Search Masala dosa near you";
    }
  }

}

updateSearchPlaceholder();

const homeSearchInput = document.getElementById('item-search');
if (homeSearchInput) {
  homeSearchInput.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    const query = event.target.value.trim();
    if (!query) return;
    window.location.href = `./menu.html?q=${encodeURIComponent(query)}`;
  });
}

const isAuthorized = JSON.parse(localStorage.getItem('authorized'));
const user_letter = document.querySelector('.letter');
const user_name = document.querySelector('.fullNamw');
const browser = document.querySelector('.session');
const phone = document.querySelector('.phone');
const pin_code = document.querySelector('.postcode');
const user_area = document.querySelector('.area');
const user_city = document.querySelector('.city');
const user_state = document.querySelector('.state');
const user_country = document.querySelector('.country');
const blur_card = document.querySelector('.blur');
const container = document.querySelector('.card-container');

if (!isAuthorized) {  //user auth checking
  window.location.replace('./signin.html'); //for realtime unautherize response
}
const user_mail = isAuthorized.key;

const user_data = JSON.parse(localStorage.getItem('dreamUser'))

firstLetter.textContent = user_data[user_mail].username[0];

const profile_card = document.querySelector('.profile_card');

firstLetter.addEventListener('click', () => {

  if (profile_card.style.display === 'none') {
    profile_card.style.display = 'flex';
    blur_card.style.display = 'flex'
  } else {
    profile_card.style.display = 'none';
    blur_card.style.display = 'none'
  }

  user_letter.textContent = user_data[user_mail].username[0];
  user_name.textContent = user_data[user_mail].username.toUpperCase();

  const platformMap = {  // different current browser detection
    'Chrome': 'Chrome',
    'Firefox': 'Firefox',
    'Safari': 'Safari',
    'Edge': 'Edge',
    'Opera': 'Opera'
  };

  const systemInfo = user_data[user_mail].system;
  const platform = Object.keys(platformMap).find(key => systemInfo.includes(key)) || 'unknown';
  browser.textContent = platform;
  phone.textContent = user_data[user_mail].phone;

  updateSearchPlaceholder().then((locationDetails) => {
    if (locationDetails) {
      pin_code.textContent = locationDetails.pincode;
      user_area.textContent = locationDetails.area;
      user_city.textContent = locationDetails.city;
      user_state.textContent = locationDetails.state;
      user_country.textContent = locationDetails.country;
    }
  })

});

// logout section
document.getElementById('logout').addEventListener('click', () => {
  localStorage.removeItem('authorized')
  window.location.reload() // for real time logout response
}) // credentials prsss finished here  

// fetching  datas from admin side 


let allProducts = []

const items = JSON.parse(localStorage.getItem('product_data')) || []

if (items.length === 0) {
  container.innerHTML = '<p style="padding: 24px; color: #333;">No products available right now.</p>';
}

items.forEach(product => {
  allProducts.push(product)

  const product_card = `
      <div class="card" data-id="${product.id}"> <!--card start-->
        <div class="card-image">
          <img src="${product.image}" alt="${product.name}" id="food-image">
        </div>
        <div class="food-rating">
          <span id="name">${product.name}</span>
          <span class="star">⭐⭐⭐</span>
        </div>
        <span id="discription">
          ${product.description}
        </span>
        <p class="name-price">
          <span id="price">₹ ${product.price}</span>
          <button id="Add">Add</button>
        </p>
      </div> <!--card end-->
      `
  container.insertAdjacentHTML('beforeend', product_card)
});

// Card click navigation and add-to-cart functionality
container.addEventListener('click', (event) => {
  const cardElement = event.target.closest('.card');
  if (!cardElement) return;

  const itemId = cardElement.getAttribute('data-id');
  const product = allProducts.find(item => item.id == itemId);

  if (event.target && event.target.id === 'Add') {
    if (!product) {
      console.log('Product not found');
      return;
    }

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        description: product.description,
        quantity: 1
      });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    alert(`${product.name} added to cart!`);
  } else {
    window.location.href = `./details.html?id=${itemId}`;
  }
});

// Update cart badge on page load
updateCartBadge();
















