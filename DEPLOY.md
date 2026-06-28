# Вторая АТС (911-service.ru) — конфигурация бота

Эта вторая инсталляция infobot (та же архитектура, что на машине №1: IT005 REST API +
webhook `/app/report`) разворачивается на **боевом сервере Besedki** и ходит через
**общий Kong Besedki** (свой Kong не поднимаем). Аналитика — стек `analitic_atc/`.

➡️ **Полный порядок деплоя (сети, Kong, certbot, запуск): [`deploy/README.md`](deploy/README.md).**

Здесь — только что уже настроено в репозитории.

## `.docker.env` (бот)
Проставлено:
- `API_URL=http://192.168.6.250:8088/api/v2.0.0` — вторая АТС *(порт/путь по аналогии с
  машиной №1 — проверить на АТС)*
- `API_USERNAME=infobot2`, `API_PASSWORD=L2rMk30p`
- `TELEGRAM_TOKEN` — новый бот, новый `JWT_SECRET`
- `TELEGRAM_WEBHOOK_DOMAIN=911-service.ru`, `API_ALLOWED_IP=https://911-service.ru`
- `EXTENSION_STATUS_URL` отключён (был привязан к org 41 машины №1)

Проверить перед запуском: `ADMIN_USERS` (сейчас унаследованы от машины №1).

## Топология — единый стек (один `docker-compose.yml`)
Собирается локально, выкатывается на Besedki одной командой `docker compose up -d --build`:
- `app` (бот) + `db` (`infobot-postgres`) + `redis` + `otel` (логи)
- `analitic-backend`/`analitic-frontend`/`analitic-local-db` — дашборд, читает БД бота,
  отдаётся на `911-service.ru/analitic`. **Заменяет Grafana** как внешний дашборд.
- `it-reserved-bot` — резерв MTS VPBX, **co-located**; бот шлёт ему статусы по имени
  контейнера (`EXTENSION_STATUS_URL=http://it-reserved-bot:4000/extension-status`).

Сети: внутренняя `infobot2_internal`; `app` и analitic дополнительно в `besedki_net`
(общий Kong). **Своего Kong нет** — вход через Kong Besedki (`deploy/README.md`,
`deploy/kong-911.snippet.yml`).

## Код / правки
- Токен бота теперь из конфига (`src/telegram/telegram.module.ts`), не захардкожен.
- Org-ветки `org.id === 28` / `=== 41` (`src/api/report/report.service.ts`) безопасны —
  для других id организаций не срабатывают. Организации заводятся через `POST /app/orgs`
  (матчинг по имени транка, `extractOrgTitle` в `src/api/report/utils.ts`).

## Проверка после деплоя
```bash
docker logs -f infobot-app   # успешный login в IT005 API, heartbeat без ошибок
docker exec infobot-postgres psql -U infobot -d infobot -c \
  'select id, type, status, created_at from cdr order by id desc limit 5;'
```
