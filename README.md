# ORYN - админка

Отдельный сайт владельца: объекты, фото, статусы, заявки, тексты сайта, типы помещений, справочники, доступ.
Работает только через API бэкенда ([RENT_platform_backend](https://github.com/madhaligaze/RENT_platform_backend)), сама к базе не подключается.

> Разработка ведётся в основном репозитории [RENT_platform](https://github.com/madhaligaze/RENT_platform) (папка `admin/`) и публикуется сюда командой `pnpm publish:admin`. Правки, сделанные прямо здесь, при следующей публикации будут перезаписаны.

## Запуск

```bash
pnpm install
BACKEND_URL=http://localhost:4000 pnpm dev    # http://localhost:3001
```

Удобнее запускать всё вместе из основного репозитория: `pnpm setup && pnpm dev`.

## Railway

Сервис из этого репозитория, сборка по `Dockerfile`, проверка живости - `/api/health` (настройки хранятся в самом сервисе Railway, без `railway.json`). Переменные - `.env.example`:

- `BACKEND_URL` - внутренний адрес бэкенда: `http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:${{backend.PORT}}`
- `SITE_URL` - публичный адрес витрины

Домен: `admin.<ваш-домен>`.

## Как устроено

- Вход: email + пароль → бэкенд выдаёт токен → он хранится в httpOnly-cookie на домене админки.
- Все изменения - server actions (`src/lib/actions/admin.ts`), каждый вызывает API с токеном.
- Фото: браузер → `/api/upload` админки → бэкенд (сжатие, WebP-варианты, R2).
- `src/shared/` - автокопия общих типов и утилит из основного репозитория, руками не править.
