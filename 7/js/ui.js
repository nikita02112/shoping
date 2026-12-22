/* Только отрисовка DOM, сообщения и чтение полей ввода.
   Не выполняет финансовых операций, не выдаёт ID, не пишет хранилище. */
import { ALL_CATEGORIES, ORDER_STATUS, STAGES, SORT } from "./constants.js";
import { formatPrice } from "./format.js";

const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => Array.from(document.querySelectorAll(selector));

function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

/* ---------- Диалоги и сообщения ---------- */
export const alertMessage = (text) => window.alert(text);
export const confirmAction = (text) => window.confirm(text);
export const promptValue = (text, value) => window.prompt(text, value);

export function setMessage(selector, text) {
  const el = qs(selector);
  if (el) el.textContent = text || "";
}

export function showStorageErrors(messages) {
  const el = qs("#global-storage-msg");
  if (!el) return;
  if (!messages.length) { el.hidden = true; el.textContent = ""; return; }
  el.textContent = messages.join(" ");
  el.hidden = false;
}

/* ---------- Поля ввода ---------- */
export const getValue = (selector) => { const el = qs(selector); return el ? el.value : ""; };
export const setValue = (selector, value) => { const el = qs(selector); if (el) el.value = value; };
export const resetForm = (selector) => { const el = qs(selector); if (el) el.reset(); };
export const getCheckedValue = (name) => {
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : null;
};

/* ---------- Навигация ---------- */
export function showView(viewId) {
  qsa(".view").forEach((v) => { v.hidden = true; });
  const target = qs("#view-" + viewId);
  if (target) target.hidden = false;
  qsa(".nav-button").forEach((b) => b.classList.toggle("active", b.dataset.view === viewId));
  window.scrollTo(0, 0);
}

export function setAdminTab(tabId) {
  qsa(".admin-subnav button").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabId));
  qsa(".admin-section").forEach((s) => { s.hidden = s.id !== tabId; });
}

export function setOrderFilterActive(filter) {
  qsa("#adm-tab-orders .button-group button").forEach((b) => {
    b.classList.toggle("active", b.dataset.filter === filter);
  });
}

export function setSortActive(sort) {
  qs("#sort-asc").classList.toggle("active", sort === SORT.ASC);
  qs("#sort-desc").classList.toggle("active", sort === SORT.DESC);
}

export function resetFilterInputs() {
  setValue("#catalog-search", "");
  setValue("#catalog-pmin", "");
  setValue("#catalog-pmax", "");
  setMessage("#catalog-filter-msg", "");
}

/* ---------- Каталог ---------- */
export function renderCatalog({ categories, selectedCategory, products, sort }) {
  const group = qs("#cat-button-group");
  const names = [ALL_CATEGORIES, ...categories];
  group.innerHTML = names.map((name) => `
    <button type="button" data-action="category-filter" data-category="${esc(name)}"
      class="${name === selectedCategory ? "active" : ""}">${esc(name)}</button>`).join("");

  setSortActive(sort);
  qs("#catalog-counter").textContent = "Найдено: " + products.length;
  qs("#catalog-grid").innerHTML = products.length === 0
    ? '<p class="catalog-empty">Товары не найдены</p>'
    : products.map((p) => `
      <div class="catalog-row" data-id="${p.id}">
        <div class="row-main"><span class="row-name">${esc(p.name)}</span><span class="row-id">ID ${p.id}</span></div>
        <span class="row-leader"></span>
        <span class="row-category">${esc(p.category)}</span>
        <span class="row-price">${formatPrice(p.price)}</span>
        <button type="button" class="row-more" data-action="product-details" data-id="${p.id}">Подробнее</button>
      </div>`).join("");
}

export function renderProductCard(product) {
  const box = qs("#product-card-details");
  if (!product) {
    box.classList.add("details-empty");
    box.textContent = "Товар не выбран";
    return;
  }
  setValue("#manual-details-id", product.id);
  box.classList.remove("details-empty");
  box.innerHTML = `
    <div class="detail-row"><span class="detail-label">ID</span><strong class="detail-value">${product.id}</strong></div>
    <div class="detail-row"><span class="detail-label">Название</span><strong class="detail-value">${esc(product.name)}</strong></div>
    <div class="detail-row"><span class="detail-label">Категория</span><strong class="detail-value">${esc(product.category)}</strong></div>
    <div class="detail-row"><span class="detail-label">Цена</span><strong class="detail-value" style="color:var(--burgundy);font-family:'Playfair Display',serif;">${formatPrice(product.price)}</strong></div>`;
}

/* ---------- Корзина ---------- */
export function renderMiniCart(calc) {
  qs("#cart-badge").textContent = calc.units;
  qs("#mini-pos-cnt").textContent = calc.items.length;
  qs("#mini-unit-cnt").textContent = calc.units;
  qs("#mini-sum-val").textContent = formatPrice(calc.total);
}

export function renderCart(calc) {
  qs("#cart-container").innerHTML = calc.items.length === 0
    ? '<p class="catalog-empty">Корзина пуста</p>'
    : calc.items.map((it) => `
      <div class="cart-row ${it.isUnavailable ? "archived-row" : ""}">
        <div class="cart-head">
          <span class="cart-name">${esc(it.name)}</span>
          <span class="row-id">ID ${it.productId}</span>
          ${it.isUnavailable ? '<span class="danger-text" style="font-size:11px;">[Товар в архиве — недоступен]</span>' : ""}
        </div>
        <span class="cart-sum">${formatPrice(it.price * it.quantity)}</span>
        <div class="cart-actions">
          <span style="font-size:13px;color:var(--ink-soft);margin-right:8px;">${formatPrice(it.price)} × ${it.quantity}</span>
          <button type="button" data-action="cart-dec" data-id="${it.productId}">−</button>
          <button type="button" data-action="cart-inc" data-id="${it.productId}">+</button>
          <button type="button" data-action="cart-remove" data-id="${it.productId}">Удалить</button>
        </div>
      </div>`).join("");

  qs("#cart-pos-label").textContent = `Позиций: ${calc.items.length}`;
  qs("#cart-unit-label").textContent = `Единиц: ${calc.units}`;
  qs("#cart-total-sum").textContent = `Итого: ${formatPrice(calc.total)}`;
}

export function renderCartWarning(hasUnavailable, text) {
  setMessage("#cart-status-msg", hasUnavailable ? text : "");
}

export function renderCheckout(calc) {
  qs("#chk-items-list").innerHTML = calc.items.map((it) => `
    <div class="checkout-item">
      <span>${esc(it.name)} × ${it.quantity}</span>
      <span>${formatPrice(it.price * it.quantity)}</span>
    </div>`).join("");
  qs("#chk-total-sum").textContent = formatPrice(calc.total);
}

/* ---------- Банк ---------- */
export function renderBank({ isLoggedIn, bank, availableCredit, interestLabel }) {
  if (!isLoggedIn || !bank) {
    ["#bank-val-debit", "#bank-val-limit", "#bank-val-debt", "#bank-val-avail"]
      .forEach((s) => { qs(s).textContent = "—"; });
    qs("#bank-tx-history").innerHTML = '<p class="catalog-empty">Войдите для просмотра счетов</p>';
    return;
  }
  qs("#bank-val-debit").textContent = formatPrice(bank.debitBalance);
  qs("#bank-val-limit").textContent = formatPrice(bank.creditLimit);
  qs("#bank-val-debt").textContent = formatPrice(bank.creditDebt);
  qs("#bank-val-avail").textContent = formatPrice(availableCredit);

  const list = bank.transactions || [];
  qs("#bank-tx-history").innerHTML = list.length === 0
    ? '<p class="catalog-empty">Операций пока нет</p>'
    : list.map((t) => `
      <div class="tx-item">
        <div>
          <span class="tx-type">${esc(t.type)}</span>
          ${t.orderId ? `<span> [Заказ №${t.orderId}]</span>` : ""}
          <span style="font-size:11px;color:var(--ink-soft);"> · ${new Date(t.createdAt).toLocaleTimeString()}</span>
          ${t.interest > 0 ? `<span class="danger-text"> (${interestLabel}: ${formatPrice(t.interest)})</span>` : ""}
        </div>
        <div class="tx-amount">${formatPrice(t.amount)}</div>
      </div>`).join("");
}

/* ---------- История заказов ---------- */
export function renderHistory({ isLoggedIn, rows }) {
  const noAuth = qs("#hist-no-auth");
  const box = qs("#hist-orders-container");
  if (!isLoggedIn) { noAuth.hidden = false; box.innerHTML = ""; return; }
  noAuth.hidden = true;
  box.innerHTML = rows.length === 0
    ? '<p class="catalog-empty">У вас пока нет заказов</p>'
    : rows.map(({ order: o, paid, stage }) => `
      <article class="order-card">
        <div class="order-head">
          <strong class="order-number">Заказ №${o.id}</strong>
          <span class="order-status" style="border-color:${paid ? "var(--green)" : "var(--burgundy)"};color:${paid ? "var(--green)" : "var(--burgundy)"}">${paid ? ORDER_STATUS.PAID : ORDER_STATUS.CREATED} · ${esc(stage)}</span>
        </div>
        <p class="order-meta">${new Date(o.createdAt).toLocaleString()} · Способ: ${esc(o.paymentMethod)}</p>
        ${o.recipientName ? `<p class="order-meta">Получатель: ${esc(o.recipientName)} · Адрес: ${esc(o.address)}</p>` : ""}
        <div>${o.items.map((it) => `<div class="order-item"><span>${esc(it.name)} × ${it.quantity}</span><span class="row-price">${formatPrice(it.price * it.quantity)}</span></div>`).join("")}</div>
        <p class="order-total">Итого: ${formatPrice(o.total)}</p>
        ${!paid ? `<button type="button" class="order-pay-btn primary" data-action="order-pay" data-id="${o.id}">Оплатить через ${esc(o.paymentMethod)}</button>` : ""}
      </article>`).join("");
}

/* ---------- Кабинет ---------- */
export function renderAccount({ isLoggedIn, isAdmin, profile, ordersCount }) {
  qs("#account-auth-forms").hidden = isLoggedIn;
  qs("#account-dashboard").hidden = !isLoggedIn;
  qs("#auth-status").textContent = isLoggedIn && profile ? profile.name : "Гость";
  if (isLoggedIn && profile) {
    qs("#acc-disp-name").textContent = profile.name;
    qs("#acc-disp-email").textContent = profile.email;
    qs("#acc-disp-orders").textContent = `Оформлено заказов: ${ordersCount}`;
    qs("#acc-btn-admin-toggle").textContent = isAdmin ? "Выключить админ-режим" : "Режим администратора";
  }
  qs("#admin-main-nav").hidden = !isAdmin;
}

/* ---------- Админка ---------- */
export function renderAdminProducts({ products, categories }) {
  qs("#adm-table-products tbody").innerHTML = products.map((p) => `
    <tr class="${p.isArchived ? "archived-row" : ""}">
      <td>${p.id}</td><td>${esc(p.name)}</td><td>${esc(p.category)}</td><td>${formatPrice(p.price)}</td>
      <td>${p.isArchived ? '<strong class="danger-text">В архиве</strong>' : "Активен"}</td>
      <td>
        <button type="button" data-action="product-edit" data-id="${p.id}">Правка</button>
        ${p.isArchived
          ? `<button type="button" data-action="product-restore" data-id="${p.id}">Восстановить</button>`
          : `<button type="button" data-action="product-archive" data-id="${p.id}">В архив</button>`}
        <button type="button" data-action="product-delete" data-id="${p.id}">Удалить</button>
      </td>
    </tr>`).join("");
  qs("#adm-select-pcat").innerHTML = categories
    .map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
}

export function fillProductForm(product) {
  setValue("#adm-input-pid", product.id);
  setValue("#adm-input-pname", product.name);
  setValue("#adm-select-pcat", product.category);
  setValue("#adm-input-pprice", product.price);
  qs("#adm-prod-title").textContent = `Редактирование товара ID ${product.id}`;
}

export function resetProductForm() {
  resetForm("#adm-form-prod");
  setValue("#adm-input-pid", "");
  qs("#adm-prod-title").textContent = "Новый товар / Редактирование";
  setMessage("#adm-prod-err", "");
}

export function renderAdminCategories(rows) {
  qs("#adm-cats-wrapper").innerHTML = rows.length === 0
    ? '<p class="catalog-empty">Категорий нет</p>'
    : rows.map(({ name, count }) => `
      <div class="cat-row">
        <span><strong>${esc(name)}</strong> (товаров: ${count})</span>
        <div>
          <button type="button" data-action="category-rename" data-category="${esc(name)}">Переименовать</button>
          <button type="button" data-action="category-delete" data-category="${esc(name)}">Удалить</button>
        </div>
      </div>`).join("");
}

export function renderAdminOrders(rows) {
  const box = qs("#adm-orders-container");
  if (rows.length === 0) { box.innerHTML = '<p class="catalog-empty">Заказов не найдено</p>'; return; }
  box.innerHTML = `
    <table class="data-table">
      <thead><tr><th>№</th><th>Клиент</th><th>Сумма</th><th>Статус оплаты</th><th>Стадия</th><th>Действие</th></tr></thead>
      <tbody>${rows.map(({ order: o, paid, stage }) => `
        <tr>
          <td>Заказ №${o.id}</td><td>${esc(o.userEmail)}</td><td>${formatPrice(o.total)}</td>
          <td><span class="${paid ? "success-text" : "danger-text"}"><strong>${paid ? ORDER_STATUS.PAID : ORDER_STATUS.CREATED}</strong></span></td>
          <td><strong>${esc(stage)}</strong></td>
          <td>
            ${stage === STAGES.NEW ? `<button type="button" data-action="stage-advance" data-id="${o.id}" data-stage="${STAGES.PROCESSING}">В обработку</button>` : ""}
            ${stage === STAGES.PROCESSING ? `<button type="button" data-action="stage-advance" data-id="${o.id}" data-stage="${STAGES.SHIPPED}">Отправить</button>` : ""}
            ${stage === STAGES.SHIPPED ? `<button type="button" data-action="stage-advance" data-id="${o.id}" data-stage="${STAGES.COMPLETED}">Завершить</button>` : ""}
            ${stage === STAGES.COMPLETED ? "<span>Завершён ✓</span>" : ""}
          </td>
        </tr>`).join("")}</tbody>
    </table>`;
}

export function renderAnalytics({ metrics, top }) {
  qs("#adm-analytics-grid").innerHTML = `
    <div class="metric-box"><div class="metric-label">Сумма продаж</div><div class="metric-val">${formatPrice(metrics.totalSales)}</div></div>
    <div class="metric-box"><div class="metric-label">Всего заказов</div><div class="metric-val">${metrics.ordersCount}</div></div>
    <div class="metric-box"><div class="metric-label">Оплачено заказов</div><div class="metric-val">${metrics.paidCount}</div></div>
    <div class="metric-box"><div class="metric-label">Средний чек</div><div class="metric-val">${metrics.avgCheck} ₽</div></div>
    <div class="metric-box"><div class="metric-label">Продано единиц</div><div class="metric-val">${metrics.unitsSold} шт.</div></div>
    <div class="metric-box"><div class="metric-label">Товаров (Актив / Архив)</div><div class="metric-val">${metrics.activeProducts} / ${metrics.archivedProducts}</div></div>`;

  qs("#adm-top5-list").innerHTML = top.length === 0
    ? "<p class='catalog-empty'>Продаж пока нет</p>"
    : top.map((it) => `<li>ID ${it.id} — <strong>«${esc(it.name)}»</strong>: <strong>${it.qty} шт.</strong></li>`).join("");
}