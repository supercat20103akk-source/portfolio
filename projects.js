/**
 * Реестр проектов портфолио AFANOV.
 *
 * Как добавить готовую работу:
 * 1. Заполните объект ниже или добавьте новый в массив `window.PORTFOLIO_PROJECTS`.
 * 2. Укажите `status: 'live'` и реальную ссылку в `url` (например, 'https://example.com').
 * 3. При желании добавьте путь к изображению превью в `image` (например, './assets/project-1.jpg').
 * 4. Проекты с `featured: true` выводятся в крупной витрине «Избранные работы»,
 *    а остальные (`featured: false`) — в интерактивном индекс-списке ниже.
 *
 * Поля объекта:
 * - id            {string}   Уникальный индекс карточки ('01', '02', ...)
 * - slug          {string}   Латинский идентификатор
 * - title         {string}   Название проекта
 * - category      {string}   Категория для фильтра ('Лендинг', 'Веб-сайт', 'Промо', ...)
 * - categorySlug  {string}   Ключ фильтра ('landing', 'website', 'promo', ...)
 * - year          {string}   Год запуска
 * - dateLabel     {string}   Мета-строка для правой колонки карточки
 * - badge         {string}   Короткий бейдж (например, 'СКОРО В ПОРТФОЛИО' или 'КЕЙС · 01')
 * - description   {string}   Краткое описание задачи и решения
 * - tags          {string[]} 2–4 коротких тега технологий или результата
 * - url           {string}   Ссылка на готовый сайт (пустая строка — откроется окно с анонсом и контактами)
 * - image         {string}   Путь к скриншоту/обложке (пустая строка — процедурная графическая карточка)
 * - featured      {boolean}  true — крупная карточка в витрине, false — строка в индекс-списке
 * - status        {string}   'live' | 'slot'
 * - accentGradient {string}  Опциональный градиент для обложки при отсутствии картинки
 */
window.PORTFOLIO_PROJECTS = [
  {
    id: '01',
    slug: 'kinetix-cloud',
    title: 'Kinetix — Биллинг и API для IT-продуктов',
    category: 'IT-продукт',
    categorySlug: 'saas',
    year: '2026',
    dateLabel: 'КЕЙС · 01',
    badge: 'КОНЦЕПТ · IT / SAAS',
    description:
      'Интерактивный сайт IT-платформы монетизации и учёта AI-токенов в духе Polar.sh: живой Canvas-график, поток событий, симулятор чекаута, генератор лицензий и интерактивный SDK-терминал.',
    tags: ['IT / SaaS', 'Live Canvas', 'Интерактив', 'Dark UI'],
    url: './works/kinetix/index.html',
    image: './assets/kinetix-preview.png',
    featured: true,
    status: 'live',
    accentGradient:
      'radial-gradient(110% 90% at 22% 18%, rgba(59, 130, 246, 0.58), transparent 55%), radial-gradient(95% 85% at 78% 76%, rgba(56, 189, 248, 0.46), transparent 58%), #070707'
  },
  {
    id: '02',
    slug: 'stahl-moscow',
    title: 'STAHL — Инженерный автосервис в Москве',
    category: 'Веб-сайт',
    categorySlug: 'website',
    year: '2026',
    dateLabel: 'КЕЙС · 02',
    badge: 'КОНЦЕПТ · AUTO / 3D',
    description:
      'Тёмный графитово-красный сайт московского автосервиса в эстетике simeon.sh: детальный 3D-автомобиль на Three.js, разбирающийся по узлам при скролле, телеметрия диностенда на Canvas, конструктор заявки и отзывы владельцев.',
    tags: ['Three.js 3D', 'Scroll Explode', 'Автосервис', 'Dark Red UI'],
    url: './works/stahl/index.html',
    image: './assets/stahl-preview.png',
    featured: true,
    status: 'live',
    accentGradient:
      'radial-gradient(105% 85% at 76% 24%, rgba(225, 29, 42, 0.55), transparent 54%), radial-gradient(95% 95% at 24% 82%, rgba(120, 12, 24, 0.65), transparent 60%), #09090c'
  },
  {
    id: '03',
    slug: 'apex-garage',
    title: 'APEX GARAGE — Студия детейлинга и PPF в СПб',
    category: 'Автосервис',
    categorySlug: 'auto',
    year: '2026',
    dateLabel: 'КЕЙС · 03',
    badge: 'ДЕТЕЙЛИНГ · EDITORIAL',
    description:
      'Журнальный светлый сайт детейлинг-ателье на Крестовском острове: перетаскиваемая шторка «До / После» на 3 сценария, 2D SVG-конфигуратор оклейки кузова по зонам, 2D Canvas лаборатория гидрофобности и подарочные сертификаты.',
    tags: ['Editorial Luxury', 'SVG-конфигуратор', '2D Canvas', 'Автосервис'],
    url: './works/apex-garage/index.html',
    image: './assets/apex-garage-preview.png',
    featured: true,
    status: 'live',
    accentGradient:
      'radial-gradient(100% 80% at 25% 25%, rgba(184, 147, 90, 0.48), transparent 55%), radial-gradient(95% 90% at 80% 78%, rgba(15, 36, 29, 0.72), transparent 60%), #141b17'
  },
  {
    id: '04',
    slug: 'voltbox-ev',
    title: 'VOLTBOX — Техцентр электромобилей и гибридов',
    category: 'Автосервис',
    categorySlug: 'auto',
    year: '2026',
    dateLabel: 'КЕЙС · 04',
    badge: 'EV СЕРВИС · SWISS GRID',
    description:
      'Индустриальный сайт сервиса Zeekr, Li Auto и Tesla в эстетике швейцарского необрутализма: 2D Canvas-симулятор балансировки 24 ячеек высоковольтной батареи, калькулятор ТО по пробегу, расписание постов и магазин EV-зарядок.',
    tags: ['Swiss Industrial', 'Battery Canvas', 'Автосервис', 'EV / Гибриды'],
    url: './works/voltbox/index.html',
    image: './assets/voltbox-preview.png',
    featured: true,
    status: 'live',
    accentGradient:
      'radial-gradient(100% 80% at 22% 24%, rgba(200, 255, 0, 0.42), transparent 55%), radial-gradient(95% 90% at 78% 80%, rgba(255, 77, 0, 0.4), transparent 58%), #111315'
  },
  {
    id: '05',
    slug: 'kora-roasters',
    title: 'KÓRA ROASTERS — Спешелти-кофе и обжарка',
    category: 'Интернет-магазин',
    categorySlug: 'ecommerce',
    year: '2026',
    dateLabel: 'КЕЙС · 05',
    badge: 'E-COMMERCE · ORGANIC',
    description:
      'Тёплый тактильный интернет-магазин ремесленной обжарки кофе: живой Canvas-график температурной кривой обжарки, подборщик вкуса, каталог зерна с выбором веса и помола, конструктор подписки и выезжающая корзина.',
    tags: ['Warm Organic', 'E-commerce', 'Roast Canvas', 'Подписка'],
    url: './works/kora-roasters/index.html',
    image: './assets/kora-roasters-preview.png',
    featured: true,
    status: 'live',
    accentGradient:
      'radial-gradient(105% 85% at 26% 24%, rgba(216, 139, 58, 0.5), transparent 55%), radial-gradient(95% 90% at 76% 78%, rgba(200, 75, 36, 0.52), transparent 58%), #1f140e'
  },
  {
    id: '06',
    slug: 'sonora-audio',
    title: 'SONORA — Студия кастомной Hi-Fi акустики',
    category: 'Аудио / Hi-Fi',
    categorySlug: 'audio',
    year: '2026',
    dateLabel: 'КЕЙС · 06',
    badge: 'HI-FI · HARDWARE UI',
    description:
      'Тёмный аппаратный сайт студии Hi-Fi акустики и винила: 60 FPS осциллограф спектра на Canvas, интерактивный пульт АЧХ с 4 поворотными регуляторами и VU-метрами, SVG-подбор систем под площадь комнаты и запись на прослушивание.',
    tags: ['Hardware Dark UI', 'Audio Canvas', 'SVG Room Plan', 'Hi-Fi'],
    url: './works/sonora/index.html',
    image: './assets/sonora-preview.png',
    featured: true,
    status: 'live',
    accentGradient:
      'radial-gradient(105% 85% at 28% 24%, rgba(255, 92, 26, 0.48), transparent 55%), radial-gradient(95% 90% at 78% 76%, rgba(56, 189, 248, 0.42), transparent 58%), #0c0d11'
  }
];
