const countries = [
  { name: "Россия", flag: "🇷🇺", price: 89, stock: 24, popular: true },
  { name: "Украина", flag: "🇺🇦", price: 119, stock: 16, popular: true },
  { name: "Казахстан", flag: "🇰🇿", price: 99, stock: 21, popular: true },
  { name: "Беларусь", flag: "🇧🇾", price: 79, stock: 18, popular: false },
  { name: "Польша", flag: "🇵🇱", price: 149, stock: 12, popular: true },
  { name: "Германия", flag: "🇩🇪", price: 189, stock: 9, popular: false },
  { name: "Франция", flag: "🇫🇷", price: 179, stock: 7, popular: false },
  { name: "США", flag: "🇺🇸", price: 259, stock: 31, popular: true }
];

const grid = document.getElementById("countryGrid");
const searchInput = document.getElementById("searchInput");
let activeFilter = "all";
let cart = [];

function renderCountries() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = countries.filter((country) => {
    const matchesSearch = country.name.toLowerCase().includes(query);
    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "popular" && country.popular) ||
      (activeFilter === "low" && country.price <= 100);
    return matchesSearch && matchesFilter;
  });

  grid.innerHTML = filtered.length
    ? filtered.map((country) => `
      <article class="country-card">
        <div class="flag">${country.flag}</div>
        <div class="stock"><i></i> ${country.stock} шт.</div>
        <div class="country-info">
          <h3>${country.name}</h3>
          <div class="country-meta">
            <div><small>от</small> <span class="price">${country.price} Stars</span></div>
            <button class="buy-button" data-country="${country.name}" aria-label="Купить номер для ${country.name}">
              <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            </button>
          </div>
        </div>
      </article>`).join("")
    : `<p style="grid-column:1/-1;color:#90958f;padding:30px 0">Номера не найдены</p>`;
}

function renderCart() {
  document.getElementById("cartCount").textContent = cart.length;
  const cartItems = document.getElementById("cartItems");
  if (!cart.length) {
    cartItems.innerHTML = `<p class="empty-cart">Корзина пока пуста</p>`;
  } else {
    cartItems.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <div class="flag">${item.flag}</div>
        <div><strong>${item.name}</strong><small>Номер для Telegram</small></div>
        <div><strong>${item.price} Stars</strong></div>
        <button class="remove-item" data-index="${index}" aria-label="Удалить">×</button>
      </div>`).join("");
  }
  document.getElementById("cartTotal").textContent =
    `${cart.reduce((sum, item) => sum + item.price, 0)} Stars`;
}

grid.addEventListener("click", (event) => {
  const button = event.target.closest(".buy-button");
  if (!button) return;
  const country = countries.find((item) => item.name === button.dataset.country);
  cart.push(country);
  renderCart();
  const message = `Привет! Я хочу купить 1 номер.\nСтрана: ${country.name}\nСтоимость: ${country.price} Telegram Stars`;
  window.open(`https://t.me/yearsis?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
});

searchInput.addEventListener("input", renderCountries);
document.getElementById("filters").addEventListener("click", (event) => {
  const button = event.target.closest(".filter");
  if (!button) return;
  document.querySelectorAll(".filter").forEach((item) => item.classList.remove("active"));
  button.classList.add("active");
  activeFilter = button.dataset.filter;
  renderCountries();
});

const backdrop = document.getElementById("modalBackdrop");
document.getElementById("cartButton").addEventListener("click", () => {
  backdrop.classList.add("open");
  backdrop.setAttribute("aria-hidden", "false");
});
document.getElementById("closeCart").addEventListener("click", closeCart);
backdrop.addEventListener("click", (event) => {
  if (event.target === backdrop) closeCart();
});
document.getElementById("cartItems").addEventListener("click", (event) => {
  const button = event.target.closest(".remove-item");
  if (!button) return;
  cart.splice(Number(button.dataset.index), 1);
  renderCart();
});
document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!cart.length) {
    const message = "Привет! Я хочу купить виртуальный номер для Telegram.";
    window.open(`https://t.me/yearsis?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    return;
  }

  const lines = cart.map((item) => `• ${item.name} — ${item.price} Telegram Stars`);
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const message = `Привет! Я хочу купить ${cart.length} номер(а).\n${lines.join("\n")}\nИтого: ${total} Telegram Stars`;
  window.open(`https://t.me/yearsis?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
});
function closeCart() {
  backdrop.classList.remove("open");
  backdrop.setAttribute("aria-hidden", "true");
}

document.getElementById("themeButton").addEventListener("click", () => {
  document.body.classList.toggle("night");
});

renderCountries();
renderCart();
