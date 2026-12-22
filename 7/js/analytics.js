/* Итоги только по снимкам оплаченных заказов.
   Пополнения, переводы и погашения продажами не считаются. */
import { TOP_LIMIT } from "./constants.js";
import * as store from "./store.js";
import { isOrderPaid } from "./bank.js";

export function getMetrics() {
  const orders = store.getOrders();
  const paidOrders = orders.filter((o) => isOrderPaid(o.id));
  const totalSales = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const avgCheck = paidOrders.length > 0 ? (totalSales / paidOrders.length).toFixed(2) : "0.00";
  const unitsSold = paidOrders.reduce(
    (sum, o) => sum + o.items.reduce((s, it) => s + it.quantity, 0), 0
  );
  const products = store.getProducts();
  return {
    totalSales,
    ordersCount: orders.length,
    paidCount: paidOrders.length,
    avgCheck,
    unitsSold,
    activeProducts: products.filter((p) => !p.isArchived).length,
    archivedProducts: products.filter((p) => p.isArchived).length
  };
}

export function getTopProducts(limit = TOP_LIMIT) {
  const paidOrders = store.getOrders().filter((o) => isOrderPaid(o.id));
  const map = {};
  paidOrders.forEach((o) => o.items.forEach((it) => {
    if (!map[it.productId]) map[it.productId] = { id: it.productId, name: it.name, qty: 0 };
    map[it.productId].qty += it.quantity;
  }));
  return Object.values(map).sort((a, b) => b.qty - a.qty || a.id - b.id).slice(0, limit);
}