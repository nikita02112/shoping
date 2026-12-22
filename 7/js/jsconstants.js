/* Ключи, статусы, учебные параметры, стартовые данные и тексты сообщений. */

export const KEYS = Object.freeze({
  PROFILE: "os_profile",
  CATALOG: "os_catalog",
  CART: "os_cart",
  ORDERS: "os_orders",
  BANK: "os_bank",
  ORDER_ADMIN: "os_order_admin"
});

export const CREDIT_FEE_RATE = 0.10;
export const INITIAL_DEBIT = 10000;
export const CREDIT_LIMIT = 30000;

export const MIN_NAME_LENGTH = 2;
export const MIN_ADDRESS_LENGTH = 5;

export const ALL_CATEGORIES = "Все товары";
export const INITIAL_NEXT_PRODUCT_ID = 10;
export const DEFAULT_CATEGORIES = Object.freeze(["Электроника", "Одежда", "Дом"]);

export const DEFAULT_PRODUCTS = Object.freeze([
  Object.freeze({ id: 1, name: "Ноутбук",          category: "Электроника", price: 85000, isArchived: false }),
  Object.freeze({ id: 2, name: "Футболка",         category: "Одежда",      price: 1500,  isArchived: false }),
  Object.freeze({ id: 3, name: "Чайник",           category: "Дом",         price: 2800,  isArchived: false }),
  Object.freeze({ id: 4, name: "Телефон",          category: "Электроника", price: 35000, isArchived: false }),
  Object.freeze({ id: 5, name: "Куртка",           category: "Одежда",      price: 6200,  isArchived: false }),
  Object.freeze({ id: 6, name: "Настольная лампа", category: "Дом",         price: 3900,  isArchived: false }),
  Object.freeze({ id: 7, name: "Наушники",         category: "Электроника", price: 4500,  isArchived: false }),
  Object.freeze({ id: 8, name: "Джинсы",           category: "Одежда",      price: 3200,  isArchived: false }),
  Object.freeze({ id: 9, name: "Кружка",           category: "Дом",         price: 650,   isArchived: false })
]);

export const PAYMENT_METHODS = Object.freeze({ DEBIT: "Debit", CREDIT: "Credit" });

export const TX_TYPES = Object.freeze({
  TOP_UP: "TOP_UP",
  CREDIT_TO_DEBIT: "CREDIT_TO_DEBIT",
  DEBIT_TO_CREDIT: "DEBIT_TO_CREDIT",
  PAYMENT_DEBIT: "PAYMENT_DEBIT",
  PAYMENT_CREDIT: "PAYMENT_CREDIT"
});

export const ORDER_STATUS = Object.freeze({ CREATED: "DEMO_CREATED", PAID: "DEMO_PAID" });

export const STAGES = Object.freeze({
  NEW: "NEW", PROCESSING: "PROCESSING", SHIPPED: "SHIPPED", COMPLETED: "COMPLETED"
});
export const STAGE_FLOW = Object.freeze({
  NEW: "PROCESSING", PROCESSING: "SHIPPED", SHIPPED: "COMPLETED"
});

export const SORT = Object.freeze({ ASC: "asc", DESC: "desc" });
export const ORDER_FILTERS = Object.freeze({ ALL: "all", PAID: "paid", UNPAID: "unpaid" });
export const TOP_LIMIT = 5;

export const MESSAGES = Object.freeze({
  CATALOG_CORRUPT: "Ошибка чтения os_catalog: структура повреждена. Стартовые товары НЕ подменяют сохранённые данные.",
  BANK_CORRUPT: "Ошибка чтения os_bank: банковские данные повреждены. Стартовые деньги НЕ выдаются повторно.",
  WRITE_ERROR: "Не удалось сохранить данные в localStorage. Изменение отменено.",
  CATALOG_BLOCKED: "Каталог повреждён: изменения заблокированы до восстановления данных.",
  BANK_BLOCKED: "Банковские данные повреждены: операции заблокированы, стартовые деньги не выданы.",
  BANK_ABSENT: "Счёт не найден. Выполните вход заново.",

  NEED_LOGIN: "Сначала выполните учебный вход!",
  NEED_LOGIN_CHECKOUT: "Для оформления заказа выполните учебный вход в кабинет!",
  ADMIN_REQUIRED: "Доступ запрещён. Включите режим администратора в кабинете!",
  ADMIN_ON: "Режим администратора включен!",

  REG_NAME_SHORT: "Имя должно содержать не менее 2 символов.",
  REG_EMAIL_INVALID: "Введите корректный адрес email.",
  LOGIN_NOT_FOUND: "Профиль с таким email не найден.",

  PRODUCT_UNAVAILABLE: "Товар недоступен!",
  PRODUCT_NOT_SELECTED: "Сначала выберите товар!",
  ADDED_TO_CART: (name) => `«${name}» добавлен в корзину.`,
  CART_ITEM_ID: "Введите ID позиции из корзины",
  CART_EMPTY: "Корзина пуста!",
  CART_HAS_ARCHIVED: "В корзине есть архивные товары! Удалите их перед подтверждением.",
  CART_ARCHIVED_NOTE: "В корзине есть архивные позиции! Удалите их перед покупкой.",
  CHECKOUT_NO_ITEMS: "Невозможно оформить: в корзине нет доступных позиций.",
  CHECKOUT_NAME_SHORT: "Имя получателя: не менее 2 символов!",
  CHECKOUT_ADDR_SHORT: "Адрес доставки: не менее 5 символов!",
  CHECKOUT_PAY_REQUIRED: "Выберите способ оплаты (Debit или Credit)!",
  ORDER_CREATED: (id) => `Учебный заказ №${id} успешно создан (DEMO_CREATED)!`,

  ORDER_NOT_FOUND: "Заказ не найден",
  ALREADY_PAID: "Заказ уже оплачен!",
  INSUFFICIENT_DEBIT: "Недостаточно средств на Debit!",
  CREDIT_LIMIT_EXCEEDED: "Превышен доступный кредитный лимит с учётом 10%!",
  PAID_DEBIT: "Учебная оплата выполнена (Debit)!",
  PAID_CREDIT: "Учебная оплата выполнена (Credit)!",

  AMOUNT_POSITIVE_REQUIRED: "Введите положительное целое число!",
  AMOUNT_INVALID: "Введите корректную сумму!",
  NO_DEBT: "У вас нет задолженности!",
  REPAY_EXCEEDS_DEBIT: "Недостаточно средств на Debit!",
  REPAY_EXCEEDS_DEBT: "Сумма превышает текущий долг!",
  C2D_LIMIT: (interest) => `Отказ: вместе с 10% комиссией (${interest}) долг превысит лимит!`,

  PRODUCT_NAME_SHORT: "Название должно быть не менее 2 символов!",
  PRODUCT_PRICE_INVALID: "Цена должна быть положительным целым числом!",
  CATEGORY_REQUIRED: "Сначала создайте хотя бы одну категорию!",
  PRODUCT_IN_USE: "Отказ: товар задействован в заказах или корзине! Используйте Архив.",
  PRODUCT_DELETE_CONFIRM: (id) => `Удалить товар ID ${id} окончательно?`,
  CATEGORY_NAME_SHORT: "Минимум 2 символа!",
  CATEGORY_DUPLICATE: "Дублирование категории отклонено!",
  CATEGORY_EXISTS: "Такая категория уже существует!",
  CATEGORY_NOT_EMPTY: "Отказ: категория содержит товары (включая архивные)!",
  CATEGORY_RENAME_PROMPT: "Введите новое название категории:",
  STAGE_UNPAID: "Отказ: заказ не оплачен! Переход в обработку запрещён.",
  STAGE_INVALID: "Отказ: недопустимый переход стадии."
});