/* Допуск к административным изменениям и стадии обработки заказа.
   Факт оплаты берётся из bank (односторонняя зависимость, без цикла). */
import { STAGES, STAGE_FLOW, ORDER_FILTERS, MESSAGES } from "./constants.js";
import * as store from "./store.js";
import { isOrderPaid } from "./bank.js";

const fail = (message) => ({ ok: false, message });
const done = () => ({ ok: true, message: "" });

export function canAccess() {
  return store.isLoggedIn() && store.isAdmin();
}

export function getStage(orderId) {
  return store.getOrderStage(orderId);
}

export function setOrderFilter(filter) {
  store.setAdminOrderFilter(filter);
}

export function getOrderFilter() {
  return store.getAdminOrderFilter();
}

export function getVisibleOrders() {
  const filter = store.getAdminOrderFilter();
  const orders = store.getOrders();
  if (filter === ORDER_FILTERS.PAID) return orders.filter((o) => isOrderPaid(o.id));
  if (filter === ORDER_FILTERS.UNPAID) return orders.filter((o) => !isOrderPaid(o.id));
  return orders;
}

export function advanceStage(orderId, nextStage) {
  if (!canAccess()) return fail(MESSAGES.ADMIN_REQUIRED);
  const current = store.getOrderStage(orderId);
  if (STAGE_FLOW[current] !== nextStage) return fail(MESSAGES.STAGE_INVALID);
  if (current === STAGES.NEW && nextStage === STAGES.PROCESSING && !isOrderPaid(orderId)) {
    return fail(MESSAGES.STAGE_UNPAID);
  }
  const next = { ...store.getOrderAdmin(), [orderId]: nextStage };
  return store.commitOrderAdmin(next);
}