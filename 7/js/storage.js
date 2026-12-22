/* Единственное место непосредственных обращений к localStorage.
   Не импортирует store, ui и доменные операции. */
import { KEYS } from "./constants.js";

export { KEYS };

/* Отсутствующий ключ и повреждённый JSON различаются явно. */
export function loadKey(key) {
  let raw;
  try {
    raw = localStorage.getItem(key);
  } catch (error) {
    return { status: "error", value: null, error };
  }
  if (raw === null) return { status: "missing", value: null, error: null };
  try {
    return { status: "ok", value: JSON.parse(raw), error: null };
  } catch (error) {
    return { status: "error", value: null, error };
  }
}

export function saveKey(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return { ok: true, error: null };
  } catch (error) {
    return { ok: false, error };
  }
}