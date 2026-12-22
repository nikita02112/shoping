/* Точка входа: загрузка данных → обработчики один раз → отрисовка.
   Расчёты и правила живут в доменных модулях. */
import { MESSAGES, SORT, ALL_CATEGORIES } from "./constants.js";
import { parseSafePositiveInteger } from "./validators.js";
import * as store from "./store.js";
import * as catalog from "./catalog.js";
import * as cart from "./cart.js";
import * as account from "./account.js";
import * as orders from "./orders.js";
import * as bank from "./bank.js";
import * as admin from "./admin.js";
import * as analytics from "./analytics.js";
import * as ui from "./ui.js";

const $ = (s) => document.querySelector(s);

/* ---------- Обновление разделов ---------- */
function refreshCatalog() {
  const filters = store.getFilters();
  ui.renderCatalog({
    categories: store.getCategories(),
    selectedCategory: filters.category,
    products: catalog.getVisibleProducts(),
    sort: filters.sort
  });
  ui.renderMiniCart(cart.getCalculated());
}

function refreshCart() {
  const calc = cart.getCalculated();
  ui.renderCart(calc);
  ui.renderCartWarning(calc.hasUnavailable, MESSAGES.CART_ARCHIVED_NOTE);
  ui.renderMiniCart(calc);
}

function refreshBank() {
  ui.setMessage("#bank-op-feedback", "");
  ui.renderBank({ ...bank.getBankView(), interestLabel: "Надбавка 10%" });
}

function decorate(order) {
  return { order, paid: bank.isOrderPaid(order.id), stage: admin.getStage(order.id) };
}

function refreshHistory() {
  ui.renderHistory({
    isLoggedIn: store.isLoggedIn(),
    rows: orders.getUserOrders().map(decorate)
  });
}

function refreshAccount() {
  ui.renderAccount(account.getAccountView());
}

function refreshAdminProducts() {
  ui.renderAdminProducts({ products: store.getProducts(), categories: store.getCategories() });
}
function refreshAdminCategories() { ui.renderAdminCategories(catalog.getCategoryRows()); }
function refreshAdminOrders() {
  ui.setOrderFilterActive(admin.getOrderFilter());
  ui.renderAdminOrders(admin.getVisibleOrders().map(decorate));
}
function refreshAnalytics() {
  ui.renderAnalytics({ metrics: analytics.getMetrics(), top: analytics.getTopProducts() });
}

function refreshAfterCatalogChange() {
  refreshAdminProducts();
  refreshCatalog();
  refreshCart();
  refreshAnalytics();
}

function report(result) {
  if (!result.ok && result.message) ui.alertMessage(result.message);
  return result.ok;
}

/* ---------- Переходы ---------- */
function openView(viewId) {
  if (viewId === "bank" && !store.isLoggedIn()) {
    ui.alertMessage(MESSAGES.NEED_LOGIN);
    openView("account");
    return;
  }
  if (viewId === "admin" && !admin.canAccess()) {
    ui.alertMessage(MESSAGES.ADMIN_REQUIRED);
    openView("account");
    return;
  }
  ui.showView(viewId);
  if (viewId === "catalog") refreshCatalog();
  if (viewId === "cart") refreshCart();
  if (viewId === "account") refreshAccount();
  if (viewId === "bank") refreshBank();
  if (viewId === "history") refreshHistory();
  if (viewId === "admin") refreshAdminProducts();
}

/* ---------- Делегирование динамических списков ---------- */
function delegate(selector, handler) {
  const box = $(selector);
  box.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (button && box.contains(button)) handler(button.dataset);
  });
}

/* ---------- Обработчики (подключаются один раз) ---------- */
function bindEvents() {
  document.querySelectorAll(".nav-button").forEach((button) => {
    button.addEventListener("click", () => openView(button.dataset.view));
  });

  /* Каталог */
  delegate("#cat-button-group", (data) => {
    if (data.action !== "category-filter") return;
    catalog.selectCategory(data.category);
    refreshCatalog();
  });

  delegate("#catalog-grid", (data) => {
    if (data.action !== "product-details") return;
    const result = catalog.selectProduct(Number(data.id));
    if (result.ok) {
      ui.renderProductCard(result.product);
      ui.setMessage("#product-card-msg", "");
    }
  });

  $("#sort-asc").addEventListener("click", () => { catalog.selectSort(SORT.ASC); refreshCatalog(); });
  $("#sort-desc").addEventListener("click", () => { catalog.selectSort(SORT.DESC); refreshCatalog(); });

  $("#catalog-apply-btn").addEventListener("click", () => {
    catalog.applyFilters({
      search: ui.getValue("#catalog-search"),
      minRaw: ui.getValue("#catalog-pmin"),
      maxRaw: ui.getValue("#catalog-pmax")
    });
    refreshCatalog();
  });

  $("#catalog-reset-btn").addEventListener("click", () => {
    catalog.resetFilters();
    ui.resetFilterInputs();
    refreshCatalog();
  });

  $("#manual-details-btn").addEventListener("click", () => {
    const id = parseSafePositiveInteger(ui.getValue("#manual-details-id"));
    if (!id) return;
    const result = catalog.selectProduct(id);
    if (result.ok) {
      ui.renderProductCard(result.product);
      ui.setMessage("#product-card-msg", "");
    }
  });

  $("#add-selected-to-cart").addEventListener("click", () => {
    const product = catalog.getSelectedProduct();
    if (!product) { ui.setMessage("#product-card-msg", MESSAGES.PRODUCT_NOT_SELECTED); return; }
    const result = cart.addProduct(product.id);
    ui.setMessage("#product-card-msg", result.message);
    if (result.ok) refreshCart();
  });

  $("#go-to-cart-btn").addEventListener("click", () => openView("cart"));

  /* Корзина */
  delegate("#cart-container", (data) => {
    const id = Number(data.id);
    let result = null;
    if (data.action === "cart-inc") result = cart.changeQuantity(id, 1);
    if (data.action === "cart-dec") result = cart.changeQuantity(id, -1);
    if (data.action === "cart-remove") result = cart.removeLine(id);
    if (result && report(result)) refreshCart();
  });

  const cartIdAction = (delta) => {
    const id = parseSafePositiveInteger(ui.getValue("#cart-item-id"));
    if (!id) { ui.alertMessage(MESSAGES.CART_ITEM_ID); return; }
    const result = delta === null ? cart.removeLine(id) : cart.changeQuantity(id, delta);
    if (report(result)) refreshCart();
  };
  $("#btn-cart-inc").addEventListener("click", () => cartIdAction(1));
  $("#btn-cart-dec").addEventListener("click", () => cartIdAction(-1));
  $("#btn-cart-del").addEventListener("click", () => cartIdAction(null));

  $("#cart-clear-btn").addEventListener("click", () => {
    if (report(cart.clear())) refreshCart();
  });

  $("#cart-checkout-btn").addEventListener("click", () => {
    if (!store.isLoggedIn()) {
      ui.alertMessage(MESSAGES.NEED_LOGIN_CHECKOUT);
      openView("account");
      return;
    }
    const calc = cart.getCalculated();
    if (calc.items.length === 0) { ui.alertMessage(MESSAGES.CART_EMPTY); return; }
    if (calc.hasUnavailable) { ui.alertMessage(MESSAGES.CART_HAS_ARCHIVED); return; }
    ui.renderCheckout(calc);
    openView("checkout");
  });

  /* Checkout */
  $("#chk-back-btn").addEventListener("click", () => openView("cart"));

  $("#chk-submit-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const result = orders.createOrder({
      recipientName: ui.getValue("#chk-input-name"),
      address: ui.getValue("#chk-input-addr"),
      paymentMethod: ui.getCheckedValue("chk-pay-opt"),
      calculated: cart.getCalculated()
    });
    if (!result.ok) { ui.setMessage("#chk-error-feedback", result.message); return; }
    ui.setMessage("#chk-error-feedback", "");
    ui.resetForm("#chk-submit-form");
    ui.renderMiniCart(cart.getCalculated());
    ui.alertMessage(result.message);
    openView("history");
  });

  /* История и оплата */
  delegate("#hist-orders-container", (data) => {
    if (data.action !== "order-pay") return;
    const result = bank.payOrder(Number(data.id));
    ui.alertMessage(result.message);
    if (!result.ok) return;
    refreshHistory();
    refreshBank();
    if (admin.canAccess()) { refreshAdminOrders(); refreshAnalytics(); }
  });

  /* Банк */
  $("#bank-form-topup").addEventListener("submit", (event) => {
    event.preventDefault();
    const result = bank.topUp(ui.getValue("#bank-input-topup"));
    if (!report(result)) return;
    ui.setValue("#bank-input-topup", "");
    refreshBank();
  });

  $("#bank-form-c2d").addEventListener("submit", (event) => {
    event.preventDefault();
    const result = bank.creditToDebit(ui.getValue("#bank-input-c2d"));
    if (!report(result)) return;
    ui.setValue("#bank-input-c2d", "");
    refreshBank();
  });

  $("#bank-form-d2c").addEventListener("submit", (event) => {
    event.preventDefault();
    const result = bank.debitToCredit(ui.getValue("#bank-input-d2c"));
    if (!report(result)) return;
    ui.setValue("#bank-input-d2c", "");
    refreshBank();
  });

  /* Кабинет */
  $("#reg-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const result = account.register({
      name: ui.getValue("#reg-name"),
      email: ui.getValue("#reg-email")
    });
    if (!result.ok) { ui.setMessage("#reg-error-msg", result.message); return; }
    ui.setMessage("#reg-error-msg", "");
    bank.ensureAccount();
    refreshAccount();
  });

  $("#log-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const result = account.login(ui.getValue("#log-email"));
    if (!result.ok) { ui.setMessage("#log-error-msg", result.message); return; }
    ui.setMessage("#log-error-msg", "");
    bank.ensureAccount();
    refreshAccount();
  });

  $("#acc-btn-logout").addEventListener("click", () => {
    account.logout();
    refreshAccount();
    openView("account");
  });

  $("#acc-btn-admin-toggle").addEventListener("click", () => {
    const result = account.toggleAdmin();
    refreshAccount();
    if (result.isAdmin) {
      ui.alertMessage(result.message);
      openView("admin");
    }
  });

  $("#acc-btn-bank").addEventListener("click", () => openView("bank"));
  $("#acc-btn-orders").addEventListener("click", () => openView("history"));

  /* Админка: вкладки */
  const tabs = [
    ["#adm-btn-tab-prods", "adm-tab-prods", refreshAdminProducts],
    ["#adm-btn-tab-cats", "adm-tab-cats", refreshAdminCategories],
    ["#adm-btn-tab-orders", "adm-tab-orders", refreshAdminOrders],
    ["#adm-btn-tab-stats", "adm-tab-stats", refreshAnalytics]
  ];
  tabs.forEach(([selector, tabId, render]) => {
    $(selector).addEventListener("click", () => { ui.setAdminTab(tabId); render(); });
  });

  document.querySelectorAll("#adm-tab-orders .button-group button").forEach((button) => {
    button.addEventListener("click", () => {
      admin.setOrderFilter(button.dataset.filter);
      refreshAdminOrders();
    });
  });

  /* Админка: товары */
  $("#adm-form-prod").addEventListener("submit", (event) => {
    event.preventDefault();
    const idRaw = ui.getValue("#adm-input-pid");
    const result = catalog.saveProduct({
      id: idRaw ? Number(idRaw) : null,
      name: ui.getValue("#adm-input-pname"),
      category: ui.getValue("#adm-select-pcat"),
      price: ui.getValue("#adm-input-pprice")
    });
    if (!result.ok) { ui.setMessage("#adm-prod-err", result.message); return; }
    ui.setMessage("#adm-prod-err", "");
    ui.resetProductForm();
    refreshAfterCatalogChange();
  });

  $("#adm-prod-reset-btn").addEventListener("click", () => ui.resetProductForm());

  delegate("#adm-table-products tbody", (data) => {
    const id = Number(data.id);
    if (data.action === "product-edit") {
      const product = store.getProductById(id);
      if (product) ui.fillProductForm(product);
      return;
    }
    if (data.action === "product-archive" || data.action === "product-restore") {
      if (report(catalog.setArchived(id, data.action === "product-archive"))) refreshAfterCatalogChange();
      return;
    }
    if (data.action === "product-delete") {
      const guard = catalog.checkProductDeletion(id);
      if (!guard.ok) { ui.alertMessage(guard.message); return; }
      if (!ui.confirmAction(MESSAGES.PRODUCT_DELETE_CONFIRM(id))) return;
      if (report(catalog.deleteProduct(id))) {
        refreshAfterCatalogChange();
        ui.renderProductCard(catalog.getSelectedProduct());
      }
    }
  });

  /* Админка: категории */
  $("#adm-form-add-cat").addEventListener("submit", (event) => {
    event.preventDefault();
    const result = catalog.addCategory(ui.getValue("#adm-input-new-cat"));
    if (!report(result)) return;
    ui.resetForm("#adm-form-add-cat");
    refreshAdminCategories();
    refreshAdminProducts();
    refreshCatalog();
  });

  delegate("#adm-cats-wrapper", (data) => {
    const name = data.category;
    if (data.action === "category-rename") {
      const value = ui.promptValue(MESSAGES.CATEGORY_RENAME_PROMPT, name);
      if (!value) return;
      if (!report(catalog.renameCategory(name, value))) return;
      refreshAdminCategories();
      refreshAdminProducts();
      refreshCatalog();
      return;
    }
    if (data.action === "category-delete") {
      if (!report(catalog.deleteCategory(name))) return;
      refreshAdminCategories();
      refreshAdminProducts();
      refreshCatalog();
    }
  });

  /* Админка: стадии */
  delegate("#adm-orders-container", (data) => {
    if (data.action !== "stage-advance") return;
    if (!report(admin.advanceStage(Number(data.id), data.stage))) return;
    refreshAdminOrders();
    refreshHistory();
  });
}

/* ---------- Запуск ---------- */
function start() {
  const { errors } = store.loadAll();
  ui.showStorageErrors(errors);
  bindEvents();
  refreshAccount();
  refreshCatalog();
  refreshCart();
  ui.renderProductCard(null);
  openView("catalog");
}

start();