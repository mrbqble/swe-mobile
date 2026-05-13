const translations = {
  // Auth
  welcome: { ru: 'Добро пожаловать', kz: 'Қош келдіңіз' },
  login: { ru: 'Войти', kz: 'Кіру' },
  register: { ru: 'Зарегистрироваться', kz: 'Тіркелу' },
  phone: { ru: 'Номер телефона', kz: 'Телефон нөмірі' },
  getCode: { ru: 'Получить код', kz: 'Код алу' },
  enterCode: { ru: 'Введите код', kz: 'Кодты енгізіңіз' },
  resendCode: { ru: 'Отправить снова', kz: 'Қайта жіберу' },
  password: { ru: 'Пароль', kz: 'Құпия сөз' },
  next: { ru: 'Далее', kz: 'Келесі' },
  // Home
  greeting: { ru: 'Привет', kz: 'Сәлем' },
  yourRefCode: { ru: 'Ваш реферальный код', kz: 'Сіздің реферал кодыңыз' },
  copy: { ru: 'Скопировать', kz: 'Көшіру' },
  share: { ru: 'Поделиться', kz: 'Бөлісу' },
  recentOrders: { ru: 'Последние заказы', kz: 'Соңғы тапсырыстар' },
  noOrders: { ru: 'Заказов ещё нет', kz: 'Тапсырыстар әлі жоқ' },
  // Catalog
  catalog: { ru: 'Каталог', kz: 'Каталог' },
  addToCart: { ru: 'В корзину', kz: 'Себетке' },
  outOfStock: { ru: 'Нет в наличии', kz: 'Қорда жоқ' },
  inStock: { ru: 'В наличии', kz: 'Қорда бар' },
  // Cart
  cart: { ru: 'Корзина', kz: 'Себет' },
  cartEmpty: { ru: 'Корзина пуста', kz: 'Себет бос' },
  checkout: { ru: 'Оформить заказ', kz: 'Тапсырыс беру' },
  reserveExpires: { ru: 'Резерв истекает через', kz: 'Брон мерзімі аяқталады' },
  // Profile
  profile: { ru: 'Профиль', kz: 'Профиль' },
  logout: { ru: 'Выйти', kz: 'Шығу' },
  // Help
  help: { ru: 'Помощь', kz: 'Көмек' },
  contactSupport: { ru: 'Написать в WhatsApp', kz: 'WhatsApp-қа жазу' },
  // Tabs
  home: { ru: 'Главная', kz: 'Басты' },
  // Common
  save: { ru: 'Сохранить', kz: 'Сақтау' },
  cancel: { ru: 'Отмена', kz: 'Болдырмау' },
  error: { ru: 'Ошибка', kz: 'Қате' },
  success: { ru: 'Успешно', kz: 'Сәтті' },
} as const

type TranslationKey = keyof typeof translations

export function t(key: TranslationKey, language: 'ru' | 'kz'): string {
  return translations[key]?.[language] ?? translations[key]?.ru ?? key
}
