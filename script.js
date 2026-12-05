const baseCountries = [
  { name: "Украина", flag: "🇺🇦", price: 350, stock: 16, popular: true },
  { name: "Казахстан", flag: "🇰🇿", price: 200, stock: 21, popular: true },
  { name: "Молдова", flag: "🇲🇩", price: 200, stock: 14, popular: false },
  { name: "Грузия", flag: "🇬🇪", price: 170, stock: 11, popular: false },
  { name: "США", flag: "🇺🇸", price: 45, stock: 31, popular: true },
  { name: "Великобритания", flag: "🇬🇧", price: 100, stock: 13, popular: true },
  { name: "Австрия", flag: "🇦🇹", price: 150, stock: 9, popular: false },
  { name: "Португалия", flag: "🇵🇹", price: 130, stock: 10, popular: false },
  { name: "Эстония", flag: "🇪🇪", price: 200, stock: 8, popular: false },
  { name: "Индия", flag: "🇮🇳", price: 40, stock: 28, popular: true },
  { name: "Индонезия", flag: "🇮🇩", price: 75, stock: 19, popular: true },
  { name: "Филиппины", flag: "🇵🇭", price: 60, stock: 17, popular: false },
  { name: "Таиланд", flag: "🇹🇭", price: 100, stock: 15, popular: false },
  { name: "Бангладеш", flag: "🇧🇩", price: 60, stock: 22, popular: false },
  { name: "Аргентина", flag: "🇦🇷", price: 120, stock: 12, popular: false },
  { name: "Колумбия", flag: "🇨🇴", price: 30, stock: 20, popular: true }
];

const overrides = JSON.parse(localStorage.getItem("ghostNumberOverrides") || "{}");
const customCountries = JSON.parse(localStorage.getItem("ghostNumberCustom") || "[]");
let countries = baseCountries.map((country) => ({
  ...country,
  price: Number(overrides[country.name] ?? country.price)
}));
customCountries.forEach((country) => {
  if (!countries.some((item) => item.name === country.name)) {
    countries.push({
      ...country,
      price: Number(overrides[country.name] ?? country.price),
      stock: 10,
      popular: false
    });
  }
});

const grid = document.getElementById("countryGrid");
const searchInput = document.getElementById("searchInput");
let activeFilter = "all";
let cart = [];

function renderCountries() {
  const query = searchInput.value.trim().toLowerCase();
  let filtered = countries.filter((country) => {
    const matchesSearch = country.name.toLowerCase().includes(query);
    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "popular" && country.popular) ||
      (activeFilter === "low" && country.price <= 100);
    return matchesSearch && matchesFilter;
  });
  const sortValue = document.getElementById("sortSelect").value;
  if (sortValue === "cheap") filtered = [...filtered].sort((a, b) => a.price - b.price);
  if (sortValue === "expensive") filtered = [...filtered].sort((a, b) => b.price - a.price);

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
  cart = [country];
  renderCart();
  backdrop.classList.add("open");
  backdrop.setAttribute("aria-hidden", "false");
});

searchInput.addEventListener("input", renderCountries);
document.getElementById("sortSelect").addEventListener("change", renderCountries);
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
    window.open(`https://t.me/ghostmeneger?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    return;
  }

  const lines = cart.map((item) => `• ${item.name} — ${item.price} Telegram Stars`);
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const message = `Привет! Я хочу купить ${cart.length} номер(а).\n${lines.join("\n")}\nИтого: ${total} Telegram Stars`;
  window.open(`https://t.me/ghostmeneger?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
});
function closeCart() {
  backdrop.classList.remove("open");
  backdrop.setAttribute("aria-hidden", "true");
}

document.getElementById("themeButton").addEventListener("click", () => {
  document.body.classList.toggle("night");
});

const adminBackdrop = document.getElementById("adminBackdrop");
const adminContent = document.getElementById("adminContent");

function openAdmin() {
  adminBackdrop.classList.add("open");
  adminBackdrop.setAttribute("aria-hidden", "false");
}
function closeAdmin() {
  adminBackdrop.classList.remove("open");
  adminBackdrop.setAttribute("aria-hidden", "true");
}
document.getElementById("openAdmin").addEventListener("click", openAdmin);
document.getElementById("closeAdmin").addEventListener("click", closeAdmin);
adminBackdrop.addEventListener("click", (event) => {
  if (event.target === adminBackdrop) closeAdmin();
});
document.getElementById("adminLogin").addEventListener("submit", (event) => {
  event.preventDefault();
  const password = document.getElementById("adminPassword").value;
  if (password !== "270530") {
    document.getElementById("adminError").textContent = "Неверный пароль";
    return;
  }
  document.getElementById("adminError").textContent = "";
  event.currentTarget.hidden = true;
  adminContent.hidden = false;
  renderAdminCountries();
});
document.getElementById("adminAddCountry").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("countryName").value.trim();
  const flag = document.getElementById("countryFlag").value.trim() || "🌍";
  const price = Number(document.getElementById("countryPrice").value);
  if (!name || price < 1) return;

  const savedCustom = JSON.parse(localStorage.getItem("ghostNumberCustom") || "[]");
  const index = savedCustom.findIndex((item) => item.name === name);
  if (index >= 0) savedCustom[index] = { name, flag, price };
  else savedCustom.push({ name, flag, price });
  localStorage.setItem("ghostNumberCustom", JSON.stringify(savedCustom));

  if (!countries.some((item) => item.name === name)) {
    countries.push({ name, flag, price, stock: 10, popular: false });
  } else {
    countries = countries.map((item) => item.name === name ? { ...item, flag, price } : item);
  }
  const savedOverrides = JSON.parse(localStorage.getItem("ghostNumberOverrides") || "{}");
  savedOverrides[name] = price;
  localStorage.setItem("ghostNumberOverrides", JSON.stringify(savedOverrides));
  event.currentTarget.reset();
  renderCountries();
  renderAdminCountries();
});

function renderAdminCountries() {
  const list = document.getElementById("adminCountryList");
  list.innerHTML = countries.map((country) => `
    <div class="admin-country">
      <span class="admin-country-name">${country.flag} ${country.name}</span>
      <input type="number" min="1" value="${country.price}" data-admin-price="${country.name}" aria-label="Цена ${country.name}" />
      <button type="button" data-save-country="${country.name}">Сохранить</button>
    </div>`).join("");
}
document.getElementById("adminCountryList").addEventListener("click", (event) => {
  const button = event.target.closest("[data-save-country]");
  if (!button) return;
  const name = button.dataset.saveCountry;
  const input = document.querySelector(`[data-admin-price="${CSS.escape(name)}"]`);
  const price = Number(input.value);
  if (price < 1) return;
  const savedOverrides = JSON.parse(localStorage.getItem("ghostNumberOverrides") || "{}");
  savedOverrides[name] = price;
  localStorage.setItem("ghostNumberOverrides", JSON.stringify(savedOverrides));
  countries = countries.map((item) => item.name === name ? { ...item, price } : item);
  renderCountries();
});

renderCountries();
renderCart();
