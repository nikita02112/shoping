/* Чистые проверки значений. Без DOM, без чтения полей, без записи данных. */
import { MIN_NAME_LENGTH, MIN_ADDRESS_LENGTH } from "./constants.js";

export function trimString(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeEmail(value) {
  return trimString(value).toLowerCase();
}

export function hasMinLength(value, length) {
  return trimString(value).length >= length;
}

export function isNameValid(value) {
  return hasMinLength(value, MIN_NAME_LENGTH);
}

export function isAddressValid(value) {
  return hasMinLength(value, MIN_ADDRESS_LENGTH);
}

export function isEmailLike(value) {
  const email = normalizeEmail(value);
  return email.length > 0 && email.includes("@");
}

/* Единственная реализация разбора денежного значения / ID / количества. */
export function parseSafePositiveInteger(raw) {
  if (typeof raw !== "string") return null;
  const str = raw.trim();
  if (!/^\d+$/.test(str)) return null;
  const n = Number(str);
  if (!Number.isSafeInteger(n) || n <= 0) return null;
  return n;
}

/* Фильтр цены: пустая строка снимает границу (правило ТЗ №5). */
export function parsePriceFilter(raw) {
  const str = trimString(raw);
  return str ? Number(str) : null;
}

export function isDuplicateCategory(name, categories, excludeName = null) {
  const target = trimString(name).toLowerCase();
  const exclude = excludeName === null ? null : trimString(excludeName).toLowerCase();
  return categories.some((c) => {
    const current = c.toLowerCase();
    return current === target && current !== exclude;
  });
}

export function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}