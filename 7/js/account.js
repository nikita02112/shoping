/* Учебная регистрация, вход, выход и временное состояние доступа. */
import { MESSAGES } from "./constants.js";
import { trimString, normalizeEmail, isNameValid, isEmailLike } from "./validators.js";
import * as store from "./store.js";

const fail = (message) => ({ ok: false, message });
const done = () => ({ ok: true, message: "" });

export function register({ name, email }) {
  const userName = trimString(name);
  const userEmail = normalizeEmail(email);
  if (!isNameValid(userName)) return fail(MESSAGES.REG_NAME_SHORT);
  if (!isEmailLike(userEmail)) return fail(MESSAGES.REG_EMAIL_INVALID);

  const result = store.commitProfile({ name: userName, email: userEmail });
  if (!result.ok) return result;
  store.setLoggedIn(true);
  return done();
}

export function login(rawEmail) {
  const email = normalizeEmail(rawEmail);
  const profile = store.getProfile();
  if (!profile || profile.email !== email) return fail(MESSAGES.LOGIN_NOT_FOUND);
  store.setLoggedIn(true);
  return done();
}

export function logout() {
  store.setLoggedIn(false);
  store.setAdmin(false);
  return done();
}

export function toggleAdmin() {
  const next = !store.isAdmin();
  store.setAdmin(next);
  return { ok: true, isAdmin: next, message: next ? MESSAGES.ADMIN_ON : "" };
}

export function getAccountView() {
  const profile = store.getProfile();
  const loggedIn = store.isLoggedIn();
  return {
    isLoggedIn: loggedIn,
    isAdmin: store.isAdmin(),
    profile,
    ordersCount: loggedIn && profile ? store.countUserOrders(profile.email) : 0
  };
}