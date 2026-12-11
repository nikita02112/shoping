

const products = [
  { id: 1, name: "Ноутбук",          category: "Электроника", price: 85000, description: "14-дюймовый ноутбук для учёбы и работы." },
  { id: 2, name: "Футболка",         category: "Одежда",      price: 1500,  description: "Хлопковая футболка свободного кроя." },
  { id: 3, name: "Чайник",           category: "Дом",         price: 2800,  description: "Электрический чайник объёмом 1,7 л." },
  { id: 4, name: "Телефон",          category: "Электроника", price: 35000, description: "Смартфон с OLED-экраном и камерой 48 Мп." },
  { id: 5, name: "Куртка",           category: "Одежда",      price: 6200,  description: "Демисезонная куртка с водоотталкивающей тканью." },
  { id: 6, name: "Настольная лампа", category: "Дом",         price: 3900,  description: "Лампа с тёплым светом и регулируемой стойкой." },
  { id: 7, name: "Наушники",         category: "Электроника", price: 4500,  description: "Беспроводные наушники, до 20 часов работы." },
  { id: 8, name: "Джинсы",           category: "Одежда",      price: 3200,  description: "Прямые джинсы из плотного денима." },
  { id: 9, name: "Кружка",           category: "Дом",         price: 650,   description: "Керамическая кружка объёмом 350 мл." }
];

const catalogEl = document.querySelector("#catalog");
const countEl = document.querySelector("#count");
const btnAll = document.querySelector("#btn-all");
const btnElectronics = document.querySelector("#btn-electronics");
const btnClothes = document.querySelector("#btn-clothes");
const btnHome = document.querySelector("#btn-home");
const btnAsc = document.querySelector("#btn-asc");
const btnDesc = document.querySelector("#btn-desc");

const searchInput = document.querySelector("#search");
const priceMinInput = document.querySelector("#price-min");
const priceMaxInput = document.querySelector("#price-max");
const applyBtn = document.querySelector("#apply");
const resetBtn = document.querySelector("#reset");
const filterMessageEl = document.querySelector("#filter-message");

const detailsIdInput = document.querySelector("#details-id");
const showIdBtn = document.querySelector("#show-id");
const detailsEl = document.querySelector("#details");
const detailsMessageEl = document.querySelector("#details-message");
const addToCartBtn = document.querySelector("#add-to-cart");

const cartEl = document.querySelector("#cart");
const cartIdInput = document.querySelector("#cart-id");
const cartIncBtn = document.querySelector("#cart-inc");
const cartDecBtn = document.querySelector("#cart-dec");
const cartRemoveBtn = document.querySelector("#cart-remove");
const cartMessageEl = document.querySelector("#cart-message");
const cartPositionsEl = document.querySelector("#cart-positions");
const cartUnitsEl = document.querySelector("#cart-units");
const cartTotalEl = document.querySelector("#cart-total");
const clearCartBtn = document.querySelector("#clear-cart");
const checkoutBtn = document.querySelector("#checkout-button");
const miniCartBtn = document.querySelector("#mini-cart-button");
const backToCartBtn = document.querySelector("#back-to-cart");

const navButtons = document.querySelectorAll(".nav-button");
const authStatusEl = document.querySelector("#auth-status");
const storageMessageEl = document.querySelector("#storage-message");
const cartBadgeEl = document.querySelector("#cart-badge");
const miniPositionsEl = document.querySelector("#mini-positions");
const miniUnitsEl = document.querySelector("#mini-units");
const miniTotalEl = document.querySelector("#mini-total");

const registerForm = document.querySelector("#register-form");
const registerNameInput = document.querySelector("#register-name");
const registerEmailInput = document.querySelector("#register-email");
const registerMessageEl = document.querySelector("#register-message");
const loginForm = document.querySelector("#login-form");
const loginEmailInput = document.querySelector("#login-email");
const loginMessageEl = document.querySelector("#login-message");

const accountForms = document.querySelector("#account-forms");
const accountCard = document.querySelector("#account-card");
const profileExistsEl = document.querySelector("#profile-exists");
const accountNameEl = document.querySelector("#account-name");
const accountEmailEl = document.querySelector("#account-email");
const accountOrdersEl = document.querySelector("#account-orders");
const logoutBtn = document.querySelector("#logout-button");
const accountHistoryBtn = document.querySelector("#account-history");

const checkoutForm = document.querySelector("#checkout-form");
const checkoutNameInput = document.querySelector("#checkout-name");
const checkoutAddressInput = document.querySelector("#checkout-address");
const checkoutMessageEl = document.querySelector("#checkout-message");
const checkoutItemsEl = document.querySelector("#checkout-items");
const checkoutTotalEl = document.querySelector("#checkout-total-value");

const historyEl = document.querySelector("#history");
const historyLoginEl = document.querySelector("#history-login");
const historyFlashEl = document.querySelector("#history-flash");

let selectedCategory = "Все товары";
let selectedSort = null;
let selectedProductId = null;

/* Последние корректно применённые фильтры. */
let appliedSearch = "";
let appliedMinPrice = null;
let appliedMaxPrice = null;

/* Корзина хранит только ссылки на товары и количество. */
const cart = [];

const PROFILE_KEY = "os_profile";
const CART_KEY = "os_cart";
const ORDERS_KEY = "os_orders";

let profile = null;
let isLoggedIn = false;
let orders = [];
let storageError = "";

function formatPrice(price) {
  return price.toLocaleString("ru-RU") + " ₽";
}

function findProductById(id) {
  for (let i = 0; i < products.length; i++) {
    if (products[i].id === id) {
      return products[i];
    }
  }
  return null;
}

function findCartIndex(id) {
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].productId === id) {
      return i;
    }
  }
  return -1;
}

function readId(input) {
  const raw = input.value.trim();
  if (raw === "") {
    return null;
  }
  const id = Number(raw);
  if (!Number.isFinite(id) || id <= 0 || Math.floor(id) !== id) {
    return null;
  }
  return id;
}

function setFilterMessage(text) {
  filterMessageEl.textContent = text;
}

function setDetailsMessage(text) {
  detailsMessageEl.textContent = text;
}

function setCartMessage(text) {
  cartMessageEl.textContent = text;
}

/* ---------- Сохранение в браузере ---------- */

function readStorage(key) {
  try {
    const raw = localStorage.getItem(key);

    if (raw === null) {
      return null;
    }

    return JSON.parse(raw);
  } catch (error) {
    storageError = "Не удалось прочитать сохранённые данные. Начните с пустой корзины.";
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    storageError = "Не удалось сохранить данные в браузере. Проверьте настройки хранилища.";
    return false;
  }
}

function loadProfileFromStorage() {
  const data = readStorage(PROFILE_KEY);

  if (data === null || typeof data !== "object") {
    return null;
  }

  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";

  if (name === "" || email === "") {
    return null;
  }

  return { name: name, email: email };
}

function saveProfileToStorage(newProfile) {
  return writeStorage(PROFILE_KEY, {
    name: newProfile.name,
    email: newProfile.email
  });
}

function loadCartFromStorage() {
  const data = readStorage(CART_KEY);
  const result = [];

  if (!Array.isArray(data)) {
    return result;
  }

  for (let i = 0; i < data.length; i++) {
    const position = data[i];

    if (position === null || typeof position !== "object") {
      continue;
    }

    const productId = Number(position.productId);
    const quantity = Number(position.quantity);

    if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
      continue;
    }

    if (findProductById(productId) === null) {
      continue;
    }

    result.push({ productId: productId, quantity: quantity });
  }

  return result;
}

function saveCartToStorage() {
  return writeStorage(CART_KEY, cart);
}

function saveCart() {
  if (!saveCartToStorage()) {
    showStorageError();
  }
}

function loadOrdersFromStorage() {
  const data = readStorage(ORDERS_KEY);
  const result = [];

  if (!Array.isArray(data)) {
    return result;
  }

  for (let i = 0; i < data.length; i++) {
    const order = data[i];

    if (order === null || typeof order !== "object") {
      continue;
    }

    if (typeof order.id !== "number" || typeof order.userEmail !== "string" || !Array.isArray(order.items)) {
      continue;
    }

    if (typeof order.createdAt !== "string" || typeof order.total !== "number" ||
        typeof order.paymentMethod !== "string" || typeof order.status !== "string") {
      continue;
    }

    let itemsOk = true;

    for (let j = 0; j < order.items.length; j++) {
      const item = order.items[j];

      if (item === null || typeof item !== "object" ||
          typeof item.productId !== "number" || typeof item.name !== "string" ||
          typeof item.price !== "number" || !Number.isInteger(item.quantity) ||
          item.quantity < 1) {
        itemsOk = false;
        break;
      }
    }

    if (!itemsOk) {
      continue;
    }

    result.push(order);
  }

  return result;
}

function saveOrdersToStorage(list) {
  return writeStorage(ORDERS_KEY, list);
}

function showStorageError() {
  if (storageError === "" || storageMessageEl === null) {
    return;
  }

  storageMessageEl.textContent = storageError;
  storageMessageEl.hidden = false;
}

/* ---------- Каталог: отбор, сортировка, вывод ---------- */

function getVisibleProducts() {
  const query = appliedSearch.toLowerCase();
  const result = [];

  for (let i = 0; i < products.length; i++) {
    const item = products[i];

    if (selectedCategory !== "Все товары" && item.category !== selectedCategory) {
      continue;
    }
    if (query !== "" && !item.name.toLowerCase().includes(query)) {
      continue;
    }
    if (appliedMinPrice !== null && item.price < appliedMinPrice) {
      continue;
    }
    if (appliedMaxPrice !== null && item.price > appliedMaxPrice) {
      continue;
    }

    result.push(item);
  }

  return result;
}

function renderProducts(list) {
  catalogEl.innerHTML = "";

  if (list.length === 0) {
    const empty = document.createElement("p");
    empty.className = "catalog-empty";
    empty.textContent = "Товары не найдены";
    catalogEl.appendChild(empty);
    countEl.textContent = "Найдено: 0";
    return;
  }

  for (let i = 0; i < list.length; i++) {
    const item = list[i];

    const row = document.createElement("div");
    row.className = "catalog-row";
    row.setAttribute("data-id", String(item.id));

    const main = document.createElement("div");
    main.className = "row-main";

    const name = document.createElement("span");
    name.className = "row-name";
    name.textContent = item.name;

    const id = document.createElement("span");
    id.className = "row-id";
    id.textContent = "ID " + item.id;

    main.appendChild(name);
    main.appendChild(id);

    const leader = document.createElement("span");
    leader.className = "row-leader";

    const category = document.createElement("span");
    category.className = "row-category";
    category.textContent = item.category;

    const price = document.createElement("span");
    price.className = "row-price";
    price.textContent = formatPrice(item.price);

    const more = document.createElement("button");
    more.className = "row-more";
    more.type = "button";
    more.textContent = "Подробнее";
    more.addEventListener("click", function () {
      detailsIdInput.value = String(item.id);
      showDetails(item.id);
    });

    row.appendChild(main);
    row.appendChild(leader);
    row.appendChild(category);
    row.appendChild(price);
    row.appendChild(more);
    catalogEl.appendChild(row);
  }

  countEl.textContent = "Найдено: " + list.length;
}

function updateButtonStyles() {
  const categoryMap = [
    [btnAll, "Все товары"],
    [btnElectronics, "Электроника"],
    [btnClothes, "Одежда"],
    [btnHome, "Дом"]
  ];
  for (let i = 0; i < categoryMap.length; i++) {
    categoryMap[i][0].classList.toggle("active", categoryMap[i][1] === selectedCategory);
  }
  btnAsc.classList.toggle("active", selectedSort === "asc");
  btnDesc.classList.toggle("active", selectedSort === "desc");
}

function updateCatalog() {
  const list = getVisibleProducts();

  if (selectedSort === "asc") {
    list.sort(function (a, b) { return a.price - b.price; });
  } else if (selectedSort === "desc") {
    list.sort(function (a, b) { return b.price - a.price; });
  }

  renderProducts(list);
  updateButtonStyles();
}

/* ---------- Фильтры ---------- */

function parsePriceInput(input) {
  const raw = input.value.trim();
  if (raw === "") {
    return { valid: true, value: null };
  }

  const normalized = raw.replace(/\s/g, "").replace(",", ".");
  const value = Number(normalized);

  if (!Number.isFinite(value) || value < 0) {
    return { valid: false, value: null };
  }

  return { valid: true, value: value };
}

function applyFilters() {
  const search = searchInput.value.trim();
  const minResult = parsePriceInput(priceMinInput);
  const maxResult = parsePriceInput(priceMaxInput);

  if (!minResult.valid || !maxResult.valid) {
    setFilterMessage("Цена должна быть неотрицательным числом.");
    return;
  }

  if (minResult.value !== null && maxResult.value !== null && minResult.value > maxResult.value) {
    setFilterMessage("Минимальная цена больше максимальной.");
    return;
  }

  appliedSearch = search;
  appliedMinPrice = minResult.value;
  appliedMaxPrice = maxResult.value;
  setFilterMessage("");
  updateCatalog();
}

function resetFilters() {
  searchInput.value = "";
  priceMinInput.value = "";
  priceMaxInput.value = "";
  appliedSearch = "";
  appliedMinPrice = null;
  appliedMaxPrice = null;
  selectedCategory = "Все товары";
  selectedSort = null;
  setFilterMessage("");
  updateCatalog();
}

/* ---------- Информация о товаре ---------- */

function appendDetailRow(label, value) {
  const row = document.createElement("div");
  row.className = "detail-row";

  const key = document.createElement("span");
  key.className = "detail-label";
  key.textContent = label;

  const text = document.createElement("strong");
  text.className = "detail-value";
  text.textContent = value;

  row.appendChild(key);
  row.appendChild(text);
  detailsEl.appendChild(row);
}

function resetDetailsView(message) {
  selectedProductId = null;
  detailsEl.textContent = "Товар не выбран";
  detailsEl.classList.add("details-empty");
  setDetailsMessage(message);
}

function renderDetails(product) {
  detailsEl.innerHTML = "";
  detailsEl.classList.remove("details-empty");

  appendDetailRow("ID", String(product.id));
  appendDetailRow("Название", product.name);
  appendDetailRow("Категория", product.category);
  appendDetailRow("Цена", formatPrice(product.price));

  if (product.description) {
    appendDetailRow("Описание", product.description);
  }
}

function showDetails(id) {
  const product = findProductById(id);

  if (!product) {
    resetDetailsView("Товар с ID " + id + " не найден.");
    return;
  }

  selectedProductId = product.id;
  renderDetails(product);
  setDetailsMessage("");
}

function handleShowId() {
  const id = readId(detailsIdInput);

  if (id === null) {
    resetDetailsView("Введите корректный ID товара.");
    return;
  }

  showDetails(id);
}

/* ---------- Корзина ---------- */

function setTotals(positions, units, total) {
  cartPositionsEl.textContent = "Позиций: " + positions;
  cartUnitsEl.textContent = "Единиц: " + units;
  cartTotalEl.textContent = "Итого: " + formatPrice(total);
}

function updateCartSummary(positions, units, total) {
  if (cartBadgeEl !== null) {
    cartBadgeEl.textContent = String(units);
  }
  if (miniPositionsEl !== null) {
    miniPositionsEl.textContent = String(positions);
  }
  if (miniUnitsEl !== null) {
    miniUnitsEl.textContent = String(units);
  }
  if (miniTotalEl !== null) {
    miniTotalEl.textContent = formatPrice(total);
  }
}

function createCartButton(label, title, handler) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.title = title;
  button.addEventListener("click", handler);
  return button;
}

function renderCart() {
  cartEl.innerHTML = "";

  if (cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "cart-empty";
    empty.textContent = "Корзина пуста";
    cartEl.appendChild(empty);
    setTotals(0, 0, 0);
    updateCartSummary(0, 0, 0);
    return;
  }

  let units = 0;
  let total = 0;

  for (let i = 0; i < cart.length; i++) {
    const position = cart[i];
    const product = findProductById(position.productId);

    if (!product) {
      continue;
    }

    units += position.quantity;
    total += product.price * position.quantity;

    const row = document.createElement("div");
    row.className = "cart-row";
    row.setAttribute("data-id", String(product.id));

    const head = document.createElement("div");
    head.className = "cart-head";

    const name = document.createElement("span");
    name.className = "cart-name";
    name.textContent = product.name;

    const id = document.createElement("span");
    id.className = "cart-id";
    id.textContent = "ID " + product.id;

    head.appendChild(name);
    head.appendChild(id);

    const sum = document.createElement("span");
    sum.className = "cart-sum";
    sum.textContent = formatPrice(product.price * position.quantity);

    const info = document.createElement("span");
    info.className = "cart-info";
    info.textContent = formatPrice(product.price) + " × " + position.quantity;

    const actions = document.createElement("div");
    actions.className = "cart-actions";

    const decBtn = createCartButton("−", "Уменьшить количество", function () {
      changeQuantity(product.id, -1);
    });
    const incBtn = createCartButton("+", "Увеличить количество", function () {
      changeQuantity(product.id, 1);
    });
    const removeBtn = createCartButton("Удалить", "Удалить позицию", function () {
      removeFromCart(product.id);
    });

    actions.appendChild(decBtn);
    actions.appendChild(incBtn);
    actions.appendChild(removeBtn);

    row.appendChild(head);
    row.appendChild(info);
    row.appendChild(sum);
    row.appendChild(actions);
    cartEl.appendChild(row);
  }

  setTotals(cart.length, units, total);
  updateCartSummary(cart.length, units, total);
}

function addToCart(productId) {
  const product = findProductById(productId);

  if (!product) {
    setDetailsMessage("Товар с ID " + productId + " не найден.");
    return;
  }

  const index = findCartIndex(productId);

  if (index === -1) {
    cart.push({ productId: productId, quantity: 1 });
    setDetailsMessage("«" + product.name + "» добавлен в корзину.");
  } else {
    cart[index].quantity += 1;
    setDetailsMessage("Количество «" + product.name + "» увеличено до " + cart[index].quantity + ".");
  }

  saveCart();
  renderCart();
}

function changeQuantity(productId, delta) {
  const index = findCartIndex(productId);

  if (index === -1) {
    setCartMessage("Товар с ID " + productId + " отсутствует в корзине.");
    return;
  }

  cart[index].quantity += delta;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  setCartMessage("");
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  const index = findCartIndex(productId);

  if (index === -1) {
    setCartMessage("Товар с ID " + productId + " отсутствует в корзине.");
    return;
  }

  cart.splice(index, 1);
  setCartMessage("");
  saveCart();
  renderCart();
}

function clearCart() {
  cart.length = 0;
  setCartMessage("Корзина очищена.");
  saveCart();
  renderCart();
}

function handleAddToCart() {
  if (selectedProductId === null) {
    setDetailsMessage("Сначала выберите товар.");
    return;
  }

  addToCart(selectedProductId);
}

function handleCartById(action) {
  const id = readId(cartIdInput);

  if (id === null) {
    setCartMessage("Введите ID позиции из корзины.");
    return;
  }

  if (action === "inc") {
    changeQuantity(id, 1);
  } else if (action === "dec") {
    changeQuantity(id, -1);
  } else {
    removeFromCart(id);
  }
}

/* ---------- Разделы, кабинет, заказ и история ---------- */

function showView(name) {
  const views = document.querySelectorAll(".view");
  const activeName = name === "checkout" ? "cart" : name;

  for (let i = 0; i < views.length; i++) {
    views[i].hidden = views[i].id !== "view-" + name;
  }

  for (let i = 0; i < navButtons.length; i++) {
    if (navButtons[i].getAttribute("data-view") === activeName) {
      navButtons[i].classList.add("active");
    } else {
      navButtons[i].classList.remove("active");
    }
  }

  if (name === "catalog") {
    updateCatalog();
  }
  if (name === "cart") {
    renderCart();
  }
  if (name === "account") {
    drawAccount();
  }
  if (name === "history") {
    drawHistory();
  }
  if (name === "checkout") {
    drawCheckout();
  }

  window.scrollTo(0, 0);
}

function updateAuthStatus() {
  if (authStatusEl === null) {
    return;
  }

  if (isLoggedIn && profile !== null) {
    authStatusEl.textContent = profile.name;
  } else {
    authStatusEl.textContent = "Гость";
  }
}

function countProfileOrders() {
  if (profile === null) {
    return 0;
  }

  let count = 0;

  for (let i = 0; i < orders.length; i++) {
    if (orders[i].userEmail.toLowerCase() === profile.email) {
      count++;
    }
  }

  return count;
}

function drawAccount() {
  if (accountForms === null || accountCard === null) {
    return;
  }

  if (isLoggedIn && profile !== null) {
    accountForms.hidden = true;
    accountCard.hidden = false;
    profileExistsEl.hidden = true;

    accountNameEl.textContent = profile.name;
    accountEmailEl.textContent = profile.email;

    const count = countProfileOrders();

    if (count === 0) {
      accountOrdersEl.textContent = "У вас пока нет заказов";
    } else {
      accountOrdersEl.textContent = "Оформленных заказов: " + count;
    }
  } else {
    accountForms.hidden = false;
    accountCard.hidden = true;
    profileExistsEl.hidden = profile === null;

    if (profile !== null) {
      profileExistsEl.textContent = "Профиль уже создан (" + profile.email + "). Войдите — повторная регистрация его не перезапишет.";
    }
  }

  updateAuthStatus();
}

function logout() {
  isLoggedIn = false;
  registerMessageEl.textContent = "";
  loginMessageEl.textContent = "";
  checkoutMessageEl.textContent = "";
  drawAccount();
  drawHistory();
  showView("account");
}

function formatOrderDate(value) {
  const date = new Date(value);

  if (isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function makeOrderCard(order) {
  const card = document.createElement("article");
  card.className = "order-card";

  const head = document.createElement("div");
  head.className = "order-head";

  const number = document.createElement("strong");
  number.className = "order-number";
  number.textContent = "Заказ №" + order.id;

  const status = document.createElement("span");
  status.className = "order-status";
  status.textContent = String(order.status);

  head.appendChild(number);
  head.appendChild(status);
  card.appendChild(head);

  const meta = document.createElement("p");
  meta.className = "order-meta";
  meta.textContent = formatOrderDate(order.createdAt) + " · Оплата: " + order.paymentMethod;
  card.appendChild(meta);

  const items = document.createElement("div");
  items.className = "order-items";

  for (let i = 0; i < order.items.length; i++) {
    const item = order.items[i];
    const row = document.createElement("div");
    row.className = "order-item";

    const name = document.createElement("span");
    name.className = "order-item-name";
    name.textContent = item.name + " × " + item.quantity;

    const sum = document.createElement("span");
    sum.className = "order-item-sum";
    sum.textContent = formatPrice(item.price * item.quantity);

    row.appendChild(name);
    row.appendChild(sum);
    items.appendChild(row);
  }

  card.appendChild(items);

  const total = document.createElement("p");
  total.className = "order-total";
  total.textContent = "Итого: " + formatPrice(order.total);
  card.appendChild(total);

  return card;
}

function drawHistory() {
  if (historyEl === null || historyLoginEl === null) {
    return;
  }

  if (!isLoggedIn || profile === null) {
    historyEl.textContent = "";
    historyLoginEl.hidden = false;
    historyFlashEl.hidden = true;
    historyFlashEl.textContent = "";
    return;
  }

  historyLoginEl.hidden = true;
  historyEl.textContent = "";

  const ownOrders = [];

  for (let i = 0; i < orders.length; i++) {
    if (orders[i].userEmail.toLowerCase() === profile.email) {
      ownOrders.push(orders[i]);
    }
  }

  ownOrders.sort(function (a, b) {
    return b.id - a.id;
  });

  if (ownOrders.length === 0) {
    const empty = document.createElement("p");
    empty.className = "cart-empty";
    empty.textContent = "У вас пока нет заказов";
    historyEl.appendChild(empty);
    return;
  }

  for (let i = 0; i < ownOrders.length; i++) {
    historyEl.appendChild(makeOrderCard(ownOrders[i]));
  }
}

function drawCheckout() {
  if (checkoutItemsEl === null || checkoutTotalEl === null) {
    return;
  }

  checkoutItemsEl.innerHTML = "";

  let total = 0;

  if (cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "cart-empty";
    empty.textContent = "Корзина пуста";
    checkoutItemsEl.appendChild(empty);
    checkoutTotalEl.textContent = formatPrice(0);
    return;
  }

  for (let i = 0; i < cart.length; i++) {
    const position = cart[i];
    const product = findProductById(position.productId);

    if (!product) {
      continue;
    }

    const sum = product.price * position.quantity;
    total += sum;

    const row = document.createElement("div");
    row.className = "checkout-item";

    const name = document.createElement("span");
    name.className = "checkout-item-name";
    name.textContent = product.name + " × " + position.quantity;

    const price = document.createElement("span");
    price.className = "checkout-item-sum";
    price.textContent = formatPrice(sum);

    row.appendChild(name);
    row.appendChild(price);
    checkoutItemsEl.appendChild(row);
  }

  checkoutTotalEl.textContent = formatPrice(total);
}

function nextOrderId() {
  let max = 0;

  for (let i = 0; i < orders.length; i++) {
    if (orders[i].id > max) {
      max = orders[i].id;
    }
  }

  return max + 1;
}

function openCheckout() {
  if (cart.length === 0) {
    setCartMessage("Добавьте товары в корзину.");
    showView("cart");
    return;
  }

  if (!isLoggedIn || profile === null) {
    setCartMessage("Сначала войдите в личный кабинет — оформление доступно после учебного входа.");
    showView("cart");
    return;
  }

  setCartMessage("");
  checkoutMessageEl.textContent = "";
  checkoutForm.reset();
  checkoutNameInput.value = profile.name;
  checkoutAddressInput.value = "";
  drawCheckout();
  showView("checkout");
}

function handleCheckoutSubmit(event) {
  event.preventDefault();

  if (!isLoggedIn || profile === null) {
    checkoutMessageEl.textContent = "Сначала войдите в личный кабинет.";
    return;
  }

  if (cart.length === 0) {
    checkoutMessageEl.textContent = "Добавьте товары в корзину.";
    return;
  }

  const name = checkoutNameInput.value.trim();
  const address = checkoutAddressInput.value.trim();
  const payment = document.querySelector('input[name="payment"]:checked');

  if (name.length < 2) {
    checkoutMessageEl.textContent = "Имя получателя: минимум 2 символа.";
    return;
  }

  if (address.length < 5) {
    checkoutMessageEl.textContent = "Адрес доставки: минимум 5 символов.";
    return;
  }

  if (payment === null) {
    checkoutMessageEl.textContent = "Выберите способ оплаты: Debit или Credit.";
    return;
  }

  const snapshot = [];
  let total = 0;

  for (let i = 0; i < cart.length; i++) {
    const position = cart[i];
    const product = findProductById(position.productId);

    if (!product) {
      checkoutMessageEl.textContent = "Товар с ID " + position.productId + " не найден в каталоге.";
      return;
    }

    if (!Number.isInteger(position.quantity) || position.quantity < 1) {
      checkoutMessageEl.textContent = "Количество товара должно быть целым положительным числом.";
      return;
    }

    snapshot.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: position.quantity
    });

    total += product.price * position.quantity;
  }

  if (snapshot.length === 0) {
    checkoutMessageEl.textContent = "Корзина пуста.";
    return;
  }

  const order = {
    id: nextOrderId(),
    createdAt: new Date().toISOString(),
    userEmail: profile.email,
    items: snapshot,
    total: total,
    paymentMethod: payment.value,
    status: "DEMO_CREATED"
  };

  const nextOrders = [];

  for (let i = 0; i < orders.length; i++) {
    nextOrders.push(orders[i]);
  }

  nextOrders.push(order);

  if (!saveOrdersToStorage(nextOrders)) {
    showStorageError();
    checkoutMessageEl.textContent = "Не удалось сохранить заказ. Корзина не очищена, попробуйте ещё раз.";
    return;
  }

  orders = nextOrders;

  const cartSnapshot = [];

  for (let i = 0; i < cart.length; i++) {
    cartSnapshot.push(cart[i]);
  }

  cart.length = 0;
  const cartSaved = saveCartToStorage();

  if (!cartSaved) {
    for (let i = 0; i < cartSnapshot.length; i++) {
      cart.push(cartSnapshot[i]);
    }
    showStorageError();
  }

  renderCart();
  drawCheckout();
  drawAccount();
  drawHistory();
  showView("history");

  historyFlashEl.hidden = false;

  if (cartSaved) {
    historyFlashEl.textContent = "Заказ №" + order.id + " · " + formatPrice(order.total) +
      " · DEMO_CREATED. Учебный заказ создан. Оплата не выполнялась.";
  } else {
    historyFlashEl.textContent = "Заказ №" + order.id + " создан, но корзину не удалось очистить. Очистите её вручную.";
  }

  checkoutForm.reset();
  checkoutMessageEl.textContent = "";
}

/* ---------- События ---------- */

btnAll.addEventListener("click", function () {
  selectedCategory = "Все товары";
  setFilterMessage("");
  updateCatalog();
});
btnElectronics.addEventListener("click", function () {
  selectedCategory = "Электроника";
  setFilterMessage("");
  updateCatalog();
});
btnClothes.addEventListener("click", function () {
  selectedCategory = "Одежда";
  setFilterMessage("");
  updateCatalog();
});
btnHome.addEventListener("click", function () {
  selectedCategory = "Дом";
  setFilterMessage("");
  updateCatalog();
});

btnAsc.addEventListener("click", function () {
  selectedSort = "asc";
  updateCatalog();
});
btnDesc.addEventListener("click", function () {
  selectedSort = "desc";
  updateCatalog();
});

applyBtn.addEventListener("click", applyFilters);
resetBtn.addEventListener("click", resetFilters);

searchInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    applyFilters();
  }
});
priceMinInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    applyFilters();
  }
});
priceMaxInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    applyFilters();
  }
});

showIdBtn.addEventListener("click", handleShowId);
detailsIdInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    handleShowId();
  }
});
addToCartBtn.addEventListener("click", handleAddToCart);

cartIncBtn.addEventListener("click", function () { handleCartById("inc"); });
cartDecBtn.addEventListener("click", function () { handleCartById("dec"); });
cartRemoveBtn.addEventListener("click", function () { handleCartById("remove"); });
clearCartBtn.addEventListener("click", clearCart);

registerForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = registerNameInput.value.trim();
  const email = registerEmailInput.value.trim().toLowerCase();

  if (profile !== null) {
    registerMessageEl.textContent = "Профиль уже создан. Войдите с сохранённым email — повторная регистрация его не перезапишет.";
    return;
  }

  if (name.length < 2) {
    registerMessageEl.textContent = "Имя должно содержать не менее двух символов.";
    return;
  }

  if (email === "") {
    registerMessageEl.textContent = "Введите email.";
    return;
  }

  if (!registerEmailInput.checkValidity()) {
    registerMessageEl.textContent = "Введите корректный email, например alexey.student.demo@gmail.com.";
    return;
  }

  const newProfile = { name: name, email: email };

  if (!saveProfileToStorage(newProfile)) {
    showStorageError();
    registerMessageEl.textContent = "Не удалось сохранить профиль в браузере.";
    return;
  }

  profile = newProfile;
  isLoggedIn = true;
  registerForm.reset();
  registerMessageEl.textContent = "";
  loginMessageEl.textContent = "";
  drawAccount();
  drawHistory();
  showView("account");
});

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const email = loginEmailInput.value.trim().toLowerCase();

  if (email === "") {
    loginMessageEl.textContent = "Введите email.";
    return;
  }

  if (profile === null) {
    loginMessageEl.textContent = "Профиль не найден. Сначала зарегистрируйтесь.";
    return;
  }

  if (email !== profile.email) {
    loginMessageEl.textContent = "Профиль не найден.";
    return;
  }

  isLoggedIn = true;
  loginForm.reset();
  loginMessageEl.textContent = "";
  registerMessageEl.textContent = "";
  drawAccount();
  drawHistory();
  showView("account");
});

checkoutForm.addEventListener("submit", handleCheckoutSubmit);

checkoutBtn.addEventListener("click", openCheckout);
backToCartBtn.addEventListener("click", function () {
  showView("cart");
});
accountHistoryBtn.addEventListener("click", function () {
  showView("history");
});
logoutBtn.addEventListener("click", logout);
miniCartBtn.addEventListener("click", function () {
  showView("cart");
});

for (let i = 0; i < navButtons.length; i++) {
  navButtons[i].addEventListener("click", function () {
    showView(this.getAttribute("data-view"));
  });
}

const savedCart = loadCartFromStorage();

for (let i = 0; i < savedCart.length; i++) {
  cart.push(savedCart[i]);
}

profile = loadProfileFromStorage();
orders = loadOrdersFromStorage();

updateCatalog();
renderCart();
drawAccount();
drawHistory();
showView("catalog");
showStorageError();
