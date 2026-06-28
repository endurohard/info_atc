---
type: concept
status: stable
last_verified: 2026-06-28
sources:
  - src/config/load.ts
  - src/config/types.ts
  - .docker.env
---

# Конфигурация

Вся конфигурация грузится из env-файла в `src/config/load.ts` (`loadConfig`),
типы — `src/config/types.ts`. Выбор файла (`loadEnv`):
`.test.env` (тесты) / `.docker.env` (`IN_DOCKER=true`) / `.run.env` (иначе).

## Группы ключей
- **telegram**: `TELEGRAM_TOKEN`, `TELEGRAM_WEBHOOK_DOMAIN`, `TELEGRAM_WEBHOOK_PATH`
  (если домен+path заданы — webhook, иначе long-polling).
- **api** (IT005 АТС): `API_URL`, `API_USERNAME`, `API_PASSWORD`, `API_VERSION`,
  `API_PORT`, `API_CALLBACK_URL`, `API_ALLOWED_IP`.
- **pg/redis**: хосты внутри docker-сети (`db`, `redis`).
- прочее: `JWT_SECRET`, `ADMIN_USERS`, `SENTRY_*`, `LOKI_URL`, `EXTENSION_STATUS_URL`, прокси.

## Важно: не всё через env
- Токен бота раньше был **захардкожен** в `src/telegram/telegram.module.ts:22`; в этой
  инсталляции исправлено — берётся из конфига. См. [[decisions/second-atc-instance]].
- Прокси для Telegram раньше был захардкожен (`host.docker.internal:10809`); теперь
  берётся из `HTTPS_PROXY`/`HTTP_PROXY` (если не задан — прямое подключение). Это
  позволяет локальный запуск (`docker-compose.local.yml`).
- Креды Postgres захардкожены в `src/database/database.module.ts:30` (`infobot/infobot/infobot`).

АТС-специфичные значения и плейсхолдеры второй инсталляции: [[decisions/second-atc-instance]].
