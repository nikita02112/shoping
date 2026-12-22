/* Общий форматтер денег. Вынесен отдельно, чтобы доменные модули
   не импортировали ui ради текста сообщения. */
export function formatPrice(value) {
  return Number(value).toLocaleString("ru-RU") + " ₽";
}