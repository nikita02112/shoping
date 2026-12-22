/* Счета, переводы, проценты, погашение, оплата и факт оплаты.
   Определение оплаты по PAYMENT_DEBIT / PAYMENT_CREDIT — единственная реализация. */
import {
  CREDIT_FEE_RATE, PAYMENT_METHODS, TX_TYPES, MESSAGES
} from "./constants.js";
import { parseSafePositiveInteger } from "./validators.js";
import { formatPrice } from "./format.js";
import * as store from "./store.js";

const fail = (message) => ({ ok: false, message });
const done = (message = "") => ({ ok: true, message });

/* Единственная формула разовой надбавки. */
export function calcInterest(amount) {
  return Math.round(amount * CREDIT_FEE_RATE);
}

export function getAvailableCredit() {
  const bank = store.getBank();
  return bank ? bank.creditLimit - bank.creditDebt : 0;
}

export function isOrderPaid(orderId) {
  const bank = store.getBank();
  if (!bank || !Array.isArray(bank.transactions)) return false;
  return bank.transactions.some((tx) =>
    (tx.type === TX_TYPES.PAYMENT_DEBIT || tx.type === TX_TYPES.PAYMENT_CREDIT) && tx.orderId === orderId);
}

export function ensureAccount() {
  const profile = store.getProfile();
  if (!profile) return fail(MESSAGES.NEED_LOGIN);
  if (store.getBank()) return done();
  if (store.isBankBlocked()) return fail(MESSAGES.BANK_BLOCKED);
  return store.commitBank(store.createInitialBank(profile.email));
}

function requireBank() {
  const bank = store.getBank();
  if (bank) return { bank };
  return { error: fail(store.isBankBlocked() ? MESSAGES.BANK_BLOCKED : MESSAGES.BANK_ABSENT) };
}

/* Новая версия счёта с одной добавленной операцией. */
function withTransaction(bank, type, amount, interest, orderId) {
  const transaction = {
    id: bank.transactions.length + 1,
    createdAt: new Date().toISOString(),
    type,
    amount,
    interest: interest || 0,
    orderId: orderId || null,
    debitAfter: bank.debitBalance,
    debtAfter: bank.creditDebt
  };
  return { ...bank, transactions: [transaction, ...bank.transactions] };
}

export function topUp(rawAmount) {
  const amount = parseSafePositiveInteger(rawAmount);
  if (!amount) return fail(MESSAGES.AMOUNT_POSITIVE_REQUIRED);
  const { bank, error } = requireBank();
  if (error) return error;
  const next = withTransaction({ ...bank, debitBalance: bank.debitBalance + amount }, TX_TYPES.TOP_UP, amount, 0, null);
  return store.commitBank(next);
}

export function creditToDebit(rawAmount) {
  const amount = parseSafePositiveInteger(rawAmount);
  if (!amount) return fail(MESSAGES.AMOUNT_INVALID);
  const { bank, error } = requireBank();
  if (error) return error;

  const interest = calcInterest(amount);
  if (amount + interest > getAvailableCredit()) return fail(MESSAGES.C2D_LIMIT(formatPrice(interest)));

  const next = withTransaction({
    ...bank,
    debitBalance: bank.debitBalance + amount,
    creditDebt: bank.creditDebt + amount + interest
  }, TX_TYPES.CREDIT_TO_DEBIT, amount, interest, null);
  return store.commitBank(next);
}

export function debitToCredit(rawAmount) {
  const amount = parseSafePositiveInteger(rawAmount);
  if (!amount) return fail(MESSAGES.AMOUNT_INVALID);
  const { bank, error } = requireBank();
  if (error) return error;

  if (bank.creditDebt === 0) return fail(MESSAGES.NO_DEBT);
  if (amount > bank.debitBalance) return fail(MESSAGES.REPAY_EXCEEDS_DEBIT);
  if (amount > bank.creditDebt) return fail(MESSAGES.REPAY_EXCEEDS_DEBT);

  const next = withTransaction({
    ...bank,
    debitBalance: bank.debitBalance - amount,
    creditDebt: bank.creditDebt - amount
  }, TX_TYPES.DEBIT_TO_CREDIT, amount, 0, null);
  return store.commitBank(next);
}

/* Один вызов — одна оплата: повторный клик отсекается проверкой isOrderPaid. */
export function payOrder(orderId) {
  if (!store.isLoggedIn() || !store.getProfile()) return fail(MESSAGES.NEED_LOGIN);
  const { bank, error } = requireBank();
  if (error) return error;

  const order = store.getOrderById(orderId);
  if (!order) return fail(MESSAGES.ORDER_NOT_FOUND);
  if (isOrderPaid(orderId)) return fail(MESSAGES.ALREADY_PAID);

  if (order.paymentMethod === PAYMENT_METHODS.DEBIT) {
    if (bank.debitBalance < order.total) return fail(MESSAGES.INSUFFICIENT_DEBIT);
    const next = withTransaction(
      { ...bank, debitBalance: bank.debitBalance - order.total },
      TX_TYPES.PAYMENT_DEBIT, order.total, 0, order.id
    );
    const result = store.commitBank(next);
    return result.ok ? done(MESSAGES.PAID_DEBIT) : result;
  }

  const interest = calcInterest(order.total);
  if (order.total + interest > getAvailableCredit()) return fail(MESSAGES.CREDIT_LIMIT_EXCEEDED);
  const next = withTransaction(
    { ...bank, creditDebt: bank.creditDebt + order.total + interest },
    TX_TYPES.PAYMENT_CREDIT, order.total, interest, order.id
  );
  const result = store.commitBank(next);
  return result.ok ? done(MESSAGES.PAID_CREDIT) : result;
}

export function getBankView() {
  const bank = store.getBank();
  return {
    isLoggedIn: store.isLoggedIn(),
    bank,
    availableCredit: getAvailableCredit()
  };
}