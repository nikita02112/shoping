/* Корзина: позиции, количество и предварительная сумма по текущему каталогу. */
import { MESSAGES } from "./constants.js";
import * as store from "./store.js";

const fail = (message) => ({ ok: false, message });
const done = (extra = {}) => ({ ok: true, message: "", ...extra });

/* Единственная реализация пересчёта корзины. */
export function getCalculated() {
  let units = 0;
  let total = 0;
  let hasUnavailable = false;
  const items = [];

  for (const line of store.getCart()) {
    const product = store.getProductById(line.productId);
    if (!product || product.isArchived) {
      hasUnavailable = true;
      items.push({
        productId: line.productId,
        name: product ? product.name : "Товар снят с продажи",
        price: product ? product.price : 0,
        quantity: line.quantity,
        isUnavailable: true
      });
    } else {
      units += line.quantity;
      total += product.price * line.quantity;
      items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: line.quantity,
        isUnavailable: false
      });
    }
  }
  return { items, units, total, hasUnavailable };
}

export function addProduct(id) {
  const product = store.getProductById(id);
  if (!product || product.isArchived) return fail(MESSAGES.PRODUCT_UNAVAILABLE);
  const cart = store.getCart();
  const line = cart.find((x) => x.productId === id);
  const next = line
    ? cart.map((x) => (x.productId === id ? { ...x, quantity: x.quantity + 1 } : x))
    : [...cart, { productId: id, quantity: 1 }];
  const result = store.commitCart(next);
  return result.ok ? done({ message: MESSAGES.ADDED_TO_CART(product.name) }) : result;
}

export function changeQuantity(id, delta) {
  const cart = store.getCart();
  const line = cart.find((x) => x.productId === id);
  if (!line) return done();
  const quantity = line.quantity + delta;
  const next = quantity <= 0
    ? cart.filter((x) => x.productId !== id)
    : cart.map((x) => (x.productId === id ? { ...x, quantity } : x));
  return store.commitCart(next);
}

export function removeLine(id) {
  const cart = store.getCart();
  if (!cart.some((x) => x.productId === id)) return done();
  return store.commitCart(cart.filter((x) => x.productId !== id));
}

export function clear() {
  return store.commitCart([]);
}