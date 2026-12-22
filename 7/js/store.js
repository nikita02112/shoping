/* Единое состояние приложения. Загрузка шести ключей, чтение и
   подтверждённые изменения: сначала запись, затем память. */
import {
  KEYS, DEFAULT_PRODUCTS, DEFAULT_CATEGORIES, INITIAL_NEXT_PRODUCT_ID,
  INITIAL_DEBIT, CREDIT_LIMIT, ALL_CATEGORIES, STAGES, ORDER_FILTERS, MESSAGES
} from "./constants.js";
import { loadKey, saveKey } from "./storage.js";
import { isPlainObject } from "./validators.js";

const state = {
  profile: null,
  isLoggedIn: false,
  isAdmin: false,
  catalog: { products: [], categories: [], nextProductId: INITIAL_NEXT_PRODUCT_ID },
  cart: [],
  orders: [],
  bank: null,
  orderAdmin: {},
  selectedCategory: ALL_CATEGORIES,
  selectedSort: null,
  appliedSearch: "",
  appliedMinPrice: null,
  appliedMaxPrice: null,
  selectedProductId: null,
  adminOrderFilter: ORDER_FILTERS.ALL
};

const blocked = { catalog: false, bank: false };
const storageErrors = [];

const ok = () => ({ ok: true, message: "" });
const fail = (message) => ({ ok: false, message });

function persist(key, value) {
  const result = saveKey(key, value);
  return result.ok ? ok() : fail(MESSAGES.WRITE_ERROR);
}

function cloneSeedProducts() {
  return DEFAULT_PRODUCTS.map((p) => ({ ...p }));
}

function validCatalog(value) {
  return isPlainObject(value) && Array.isArray(value.products) && Array.isArray(value.categories);
}

function validBank(value) {
  return isPlainObject(value)
    && Number.isFinite(value.debitBalance)
    && Number.isFinite(value.creditLimit)
    && Number.isFinite(value.creditDebt)
    && Array.isArray(value.transactions);
}

/* ---------- Загрузка (вызывается явно из main.js) ---------- */
export function loadAll() {
  storageErrors.length = 0;
  blocked.catalog = false;
  blocked.bank = false;

  const profile = loadKey(KEYS.PROFILE);
  state.profile = profile.status === "ok" && isPlainObject(profile.value) ? profile.value : null;

  const catalog = loadKey(KEYS.CATALOG);
  if (catalog.status === "missing") {
    const seeded = {
      products: cloneSeedProducts(),
      categories: [...DEFAULT_CATEGORIES],
      nextProductId: INITIAL_NEXT_PRODUCT_ID
    };
    state.catalog = seeded;
    const saved = persist(KEYS.CATALOG, seeded);
    if (!saved.ok) { blocked.catalog = true; storageErrors.push(saved.message); }
  } else if (catalog.status === "ok" && validCatalog(catalog.value)) {
    const products = catalog.value.products;
    const maxId = products.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0);
    const next = Number(catalog.value.nextProductId);
    state.catalog = {
      products,
      categories: catalog.value.categories,
      nextProductId: Number.isSafeInteger(next) && next > maxId ? next : maxId + 1
    };
  } else {
    blocked.catalog = true;
    storageErrors.push(MESSAGES.CATALOG_CORRUPT);
    state.catalog = { products: [], categories: [], nextProductId: INITIAL_NEXT_PRODUCT_ID };
  }

  const cart = loadKey(KEYS.CART);
  state.cart = cart.status === "ok" && Array.isArray(cart.value) ? cart.value : [];

  const orders = loadKey(KEYS.ORDERS);
  state.orders = orders.status === "ok" && Array.isArray(orders.value) ? orders.value : [];

  const bank = loadKey(KEYS.BANK);
  if (bank.status === "ok" && validBank(bank.value)) {
    state.bank = bank.value;
  } else if (bank.status === "missing") {
    state.bank = null;
  } else {
    blocked.bank = true;
    storageErrors.push(MESSAGES.BANK_CORRUPT);
    state.bank = null;
  }

  const orderAdmin = loadKey(KEYS.ORDER_ADMIN);
  state.orderAdmin = orderAdmin.status === "ok" && isPlainObject(orderAdmin.value) ? orderAdmin.value : {};

  state.isLoggedIn = false;
  state.isAdmin = false;

  return { errors: [...storageErrors] };
}

/* ---------- Чтение ---------- */
export function getProfile() { return state.profile; }
export function isLoggedIn() { return state.isLoggedIn; }
export function isAdmin() { return state.isAdmin; }
export function getCatalog() { return state.catalog; }
export function getProducts() { return state.catalog.products; }
export function getCategories() { return state.catalog.categories; }
export function getCart() { return state.cart; }
export function getOrders() { return state.orders; }
export function getBank() { return state.bank; }
export function getOrderAdmin() { return state.orderAdmin; }
export function getStorageErrors() { return [...storageErrors]; }
export function isCatalogBlocked() { return blocked.catalog; }
export function isBankBlocked() { return blocked.bank; }

export function getProductById(id) {
  return state.catalog.products.find((p) => p.id === id) || null;
}
export function getOrderById(id) {
  return state.orders.find((o) => o.id === id) || null;
}
export function getOrderStage(orderId) {
  return state.orderAdmin[orderId] || STAGES.NEW;
}
export function getSelectedProductId() { return state.selectedProductId; }
export function getAdminOrderFilter() { return state.adminOrderFilter; }
export function getFilters() {
  return {
    category: state.selectedCategory,
    sort: state.selectedSort,
    search: state.appliedSearch,
    min: state.appliedMinPrice,
    max: state.appliedMaxPrice
  };
}
export function countUserOrders(email) {
  return state.orders.filter((o) => o.userEmail === email).length;
}
export function createInitialBank(email) {
  return {
    userEmail: email,
    debitBalance: INITIAL_DEBIT,
    creditLimit: CREDIT_LIMIT,
    creditDebt: 0,
    transactions: []
  };
}

/* ---------- Временное состояние сессии (не сохраняется) ---------- */
export function setLoggedIn(value) { state.isLoggedIn = Boolean(value); }
export function setAdmin(value) { state.isAdmin = Boolean(value); }
export function setCategory(category) { state.selectedCategory = category; }
export function setSort(sort) { state.selectedSort = sort; }
export function setSelectedProduct(id) { state.selectedProductId = id; }
export function setAdminOrderFilter(filter) { state.adminOrderFilter = filter; }
export function setFilters({ search, min, max }) {
  state.appliedSearch = search;
  state.appliedMinPrice = min;
  state.appliedMaxPrice = max;
}
export function resetFilters() {
  state.appliedSearch = "";
  state.appliedMinPrice = null;
  state.appliedMaxPrice = null;
  state.selectedCategory = ALL_CATEGORIES;
  state.selectedSort = null;
}

/* ---------- Подтверждённые изменения ---------- */
export function commitProfile(profile) {
  const result = persist(KEYS.PROFILE, profile);
  if (!result.ok) return result;
  state.profile = profile;
  return ok();
}

export function commitCatalog(nextCatalog) {
  if (blocked.catalog) return fail(MESSAGES.CATALOG_BLOCKED);
  const result = persist(KEYS.CATALOG, nextCatalog);
  if (!result.ok) return result;
  state.catalog = nextCatalog;
  if (!nextCatalog.categories.includes(state.selectedCategory)) {
    state.selectedCategory = ALL_CATEGORIES;
  }
  if (state.selectedProductId && !nextCatalog.products.some((p) => p.id === state.selectedProductId)) {
    state.selectedProductId = null;
  }
  return ok();
}

export function commitCart(nextCart) {
  const result = persist(KEYS.CART, nextCart);
  if (!result.ok) return result;
  state.cart = nextCart;
  return ok();
}

export function commitBank(nextBank) {
  if (blocked.bank) return fail(MESSAGES.BANK_BLOCKED);
  const result = persist(KEYS.BANK, nextBank);
  if (!result.ok) return result;
  state.bank = nextBank;
  return ok();
}

export function commitOrderAdmin(nextOrderAdmin) {
  const result = persist(KEYS.ORDER_ADMIN, nextOrderAdmin);
  if (!result.ok) return result;
  state.orderAdmin = nextOrderAdmin;
  return ok();
}

/* Заказ и очистка корзины — одна операция оформления. */
export function commitNewOrder(order) {
  const nextOrders = [...state.orders, order];
  const ordersResult = persist(KEYS.ORDERS, nextOrders);
  if (!ordersResult.ok) return ordersResult;
  state.orders = nextOrders;

  const cartResult = persist(KEYS.CART, []);
  if (!cartResult.ok) return cartResult;
  state.cart = [];
  return ok();
}