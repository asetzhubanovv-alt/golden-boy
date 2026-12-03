# Amanat

Amanat — сервис университетского сообщества для объявлений о потерянных и найденных вещах. Пользователи могут искать и публиковать объявления, общаться в личных чатах и отмечать возвращённые вещи. Интерфейс поддерживает казахский, русский и английский языки.

## Требования

- Node.js 20.9 или новее
- npm
- Проект Supabase для авторизации, объявлений, чатов и хранения данных

## Установка и локальный запуск

Установите зависимости по lock-файлу:

```bash
npm ci
```

Создайте `.env.local` в корне проекта и укажите URL и publishable/anon key своего проекта Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

Не добавляйте `.env.local` и реальные ключи в Git. Файлы `.env*` исключены в `.gitignore`.

Запустите сервер разработки:

```bash
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

Production-сборка и запуск:

```bash
npm run build
npm run start
```

## Маршруты

| Маршрут | Назначение |
|---|---|
| `/` | Лента объявлений, поиск и фильтры |
| `/add` | Создание объявления |
| `/item/[id]` | Объявление, чат, статус, жалоба и отметки наблюдений |
| `/report/lost` и `/report/found` | Подсказки для объявлений о потере и находке |
| `/profile` и `/u/[username]` | Личный и публичный профили |
| `/favorites` | Избранные объявления |
| `/messages` | Личные чаты, архив и блокировки |
| `/notifications` | Уведомления и подписки |
| `/about` и `/faq` | О сервисе и ответы на вопросы |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Аккаунт и восстановление доступа |
| `/admin` | Панель управления и статистика |
| `/admin/users`, `/admin/listings`, `/admin/reports`, `/admin/activity` | Разделы администрирования |

Демонстрационные объявления на главной показываются отдельно от данных Supabase; для них недоступен чат.

## Структура проекта

```text
app/          маршруты и глобальные стили Next.js App Router
components/   общие компоненты страниц и интерфейса
lib/          работа с Supabase, объявлениями, профилями и чатами
public/       статические ресурсы
supabase/     SQL-схема, политики доступа и миграции функций
```

## Настройка Supabase

Выполните SQL-файлы в Supabase SQL Editor в следующем порядке:

1. `supabase/schema.sql` — профили, объявления, жалобы, RLS и хранилища.
2. `supabase/chat.sql` — чаты, Realtime, вложения, блокировки, вознаграждения, подтверждение владельца и отметки наблюдений.
3. `supabase/admin.sql` — административные функции, статистика и журнал действий.
4. `supabase/user-data.sql` — синхронизация избранного, подписок и уведомлений между устройствами.

Карты используют тайлы OpenStreetMap.de и публичный Nominatim для поиска адресов; API-ключ не требуется. На картах отображается атрибуция OpenStreetMap и OpenStreetMap.de, а поиск адресов ограничен одним запросом в секунду.

## Технологии и проверки

- Next.js App Router, React и TypeScript
- Supabase Auth, Postgres, Storage и Realtime
- Tailwind CSS, Bootstrap и Material UI
- Leaflet и OpenStreetMap

Запустите доступные проверки:

```bash
npm run check
npm run build
```

Отдельного тестового runner и файлов unit/integration-тестов в проекте пока нет.
