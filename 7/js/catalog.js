/* Товары, категории, поиск, сортировка, архив и проверка ссылок перед удалением.
   Ссылки на заказы и корзину читаются из общего состояния, без импорта cart/orders. */
import { ALL_CATEGORIES, SORT, MIN_NAME_LENGTH, MESSAGES } from "./constants.js";
import {
  trimString, hasMinLength, parseSafePositiveInteger, parsePriceFilter, isDuplicateCategory
} from "./validators.js";
import * as store from "./store.js";

const fail = (message) => ({ ok: false, message });
const done = (extra = {}) => ({ ok: true, message: "", ...extra });

function requireAdmin() {
  return store.isAdmin() ? null : fail(MESSAGES.ADMIN_REQUIRED);
}

/* ---------- Фильтры и выборка ---------- */
export function getVisibleProducts() {
  const { category, sort, search, min, max } = store.getFilters();
  let list = store.getProducts().filter((p) => !p.isArchived);
  if (category !== ALL_CATEGORIES) list = list.filter((p) => p.category === category);
  if (search) {
    const query = search.toLowerCase();
    list = list.filter((p) => p.name.toLowerCase().includes(query));
  }
  if (min !== null) list = list.filter((p) => p.price >= min);
  if (max !== null) list = list.filter((p) => p.price <= max);
  if (sort === SORT.ASC) list = [...list].sort((a, b) => a.price - b.price);
  if (sort === SORT.DESC) list = [...list].sort((a, b) => b.price - a.price);
  return list;
}

export function selectCategory(category) { store.setCategory(category); }
export function selectSort(sort) { store.setSort(sort); }

export function applyFilters({ search, minRaw, maxRaw }) {
  store.setFilters({
    search: trimString(search),
    min: parsePriceFilter(minRaw),
    max: parsePriceFilter(maxRaw)
  });
}

export function resetFilters() { store.resetFilters(); }

export function selectProduct(id) {
  const product = store.getProductById(id);
  if (!product) return fail("");
  store.setSelectedProduct(product.id);
  return done({ product });
}

export function getSelectedProduct() {
  const id = store.getSelectedProductId();
  return id ? store.getProductById(id) : null;
}

/* ---------- Товары ---------- */
export function saveProduct({ id, name, category, price }) {
  const denied = requireAdmin();
  if (denied) return denied;

  const productName = trimString(name);
  if (!hasMinLength(productName, MIN_NAME_LENGTH)) return fail(MESSAGES.PRODUCT_NAME_SHORT);

  const productPrice = parseSafePositiveInteger(price);
  if (!productPrice) return fail(MESSAGES.PRODUCT_PRICE_INVALID);

  const catalog = store.getCatalog();
  if (!catalog.categories.includes(category)) return fail(MESSAGES.CATEGORY_REQUIRED);

  if (id) {
    const exists = catalog.products.some((p) => p.id === id);
    if (!exists) return fail(MESSAGES.PRODUCT_UNAVAILABLE);
    const products = catalog.products.map((p) =>
      p.id === id ? { ...p, name: productName, category, price: productPrice } : p);
    const result = store.commitCatalog({ ...catalog, products });
    return result.ok ? done({ product: products.find((p) => p.id === id) }) : result;
  }

  const newId = catalog.nextProductId;
  const product = { id: newId, name: productName, category, price: productPrice, isArchived: false };
  const result = store.commitCatalog({
    ...catalog,
    products: [...catalog.products, product],
    nextProductId: newId + 1
  });
  return result.ok ? done({ product }) : result;
}

export function setArchived(id, toArchive) {
  const denied = requireAdmin();
  if (denied) return denied;
  const catalog = store.getCatalog();
  if (!catalog.products.some((p) => p.id === id)) return fail(MESSAGES.PRODUCT_UNAVAILABLE);
  const products = catalog.products.map((p) => (p.id === id ? { ...p, isArchived: Boolean(toArchive) } : p));
  return store.commitCatalog({ ...catalog, products });
}

/* Проверка ссылок: заказы и корзина читаются из состояния. */
export function checkProductDeletion(id) {
  const inOrders = store.getOrders().some((o) => o.items && o.items.some((it) => it.productId === id));
  const inCart = store.getCart().some((it) => it.productId === id);
  return inOrders || inCart ? fail(MESSAGES.PRODUCT_IN_USE) : done();
}

export function deleteProduct(id) {
  const denied = requireAdmin();
  if (denied) return denied;
  const guard = checkProductDeletion(id);
  if (!guard.ok) return guard;
  const catalog = store.getCatalog();
  const products = catalog.products.filter((p) => p.id !== id);
  return store.commitCatalog({ ...catalog, products });
}

/* ---------- Категории ---------- */
export function getCategoryRows() {
  const products = store.getProducts();
  return store.getCategories().map((name) => ({
    name,
    count: products.filter((p) => p.category === name).length
  }));
}

export function addCategory(rawName) {
  const denied = requireAdmin();
  if (denied) return denied;
  const name = trimString(rawName);
  if (!hasMinLength(name, MIN_NAME_LENGTH)) return fail(MESSAGES.CATEGORY_NAME_SHORT);
  const catalog = store.getCatalog();
  if (isDuplicateCategory(name, catalog.categories)) return fail(MESSAGES.CATEGORY_DUPLICATE);
  return store.commitCatalog({ ...catalog, categories: [...catalog.categories, name] });
}

export function renameCategory(oldName, rawName) {
  const denied = requireAdmin();
  if (denied) return denied;
  const name = trimString(rawName);
  if (!hasMinLength(name, MIN_NAME_LENGTH)) return fail(MESSAGES.CATEGORY_NAME_SHORT);
  const catalog = store.getCatalog();
  if (isDuplicateCategory(name, catalog.categories, oldName)) return fail(MESSAGES.CATEGORY_EXISTS);

  const categories = catalog.categories.map((c) => (c === oldName ? name : c));
  const products = catalog.products.map((p) => (p.category === oldName ? { ...p, category: name } : p));
  const result = store.commitCatalog({ ...catalog, categories, products });
  if (result.ok && store.getFilters().category === oldName) store.setCategory(name);
  return result;
}

export function deleteCategory(name) {
  const denied = requireAdmin();
  if (denied) return denied;
  const catalog = store.getCatalog();
  if (catalog.products.some((p) => p.category === name)) return fail(MESSAGES.CATEGORY_NOT_EMPTY);
  const categories = catalog.categories.filter((c) => c !== name);
  const result = store.commitCatalog({ ...catalog, categories });
  if (result.ok && store.getFilters().category === name) store.setCategory(ALL_CATEGORIES);
  return result;
}