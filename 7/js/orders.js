/* Создание заказа со снимком данных и чтение истории.
   Не импортирует bank: статус оплаты передаёт main. */
import { PAYMENT_METHODS, MESSAGES } from "./constants.js";
import { trimString, isNameValid, isAddressValid } from "./validators.js";
import * as store from "./store.js";

const fail = (message) => ({ ok: false, message });

/* Снимок формирует main из cart.getCalculated() — расчёт не дублируется. */
export function createOrder({ recipientName, address, paymentMethod, calculated }) {
  if (!store.isLoggedIn() || !store.getProfile()) return fail(MESSAGES.NEED_LOGIN_CHECKOUT);

  const name = trimString(recipientName);
  const addr = trimString(address);
  if (!isNameValid(name)) return fail(MESSAGES.CHECKOUT_NAME_SHORT);
  if (!isAddressValid(addr)) return fail(MESSAGES.CHECKOUT_ADDR_SHORT);
  if (paymentMethod !== PAYMENT_METHODS.DEBIT && paymentMethod !== PAYMENT_METHODS.CREDIT) {
    return fail(MESSAGES.CHECKOUT_PAY_REQUIRED);
  }
  if (!calculated || calculated.items.length === 0 || calculated.hasUnavailable) {
    return fail(MESSAGES.CHECKOUT_NO_ITEMS);
  }

  const order = {
    id: store.getOrders().length + 1,
    createdAt: new Date().toISOString(),
    userEmail: store.getProfile().email,
    recipientName: name,
    address: addr,
    items: calculated.items.map((i) => ({
      productId: i.productId, name: i.name, price: i.price, quantity: i.quantity
    })),
    total: calculated.total,
    paymentMethod
  };

  const result = store.commitNewOrder(order);
  if (!result.ok) return result;
  return { ok: true, message: MESSAGES.ORDER_CREATED(order.id), order };
}

export function getUserOrders() {
  const profile = store.getProfile();
  if (!store.isLoggedIn() || !profile) return [];
  return store.getOrders()
    .filter((o) => o.userEmail === profile.email)
    .sort((a, b) => b.id - a.id);
}

export function getAllOrders() {
  return store.getOrders();
}