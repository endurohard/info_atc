---
type: architecture
status: stable
last_verified: 2026-06-28
sources:
  - src/app.module.ts
  - docker-compose.yml
---

# Архитектура infobot

NestJS-приложение: Telegram-бот, интегрированный с АТС (телефонной станцией) через
**IT005 REST API**. Назначение — уведомлять организации о пропущенных/принятых звонках в Telegram.

## Модули (корни DI)
Собираются в `src/app.module.ts:13`:
- **It005Module** (`src/it005/`) — клиент IT005 API АТС: login, скачивание записей, heartbeat. См. [[concepts/call-flow]].
- **ApiModule** (`src/api/`) — HTTP-эндпоинты, в т.ч. webhook `/app/report`, куда АТС шлёт события звонков.
- **TelegramModule** (`src/telegram/`) — бот на `nestjs-telegraf`, отправка уведомлений.
- **DatabaseModule** (`src/database/`) — Postgres через TypeORM (сущности: org, customer, cdr, call, user, notification).
- **RedisManagerModule**, **MonitoringModule** (Prometheus/health), **AuthModule** (JWT).

## Поток данных (входящий звонок)
АТС → `POST /app/report` → `ReportService.newReport` → определение организации по имени транка
→ создание CDR в Postgres → уведомление в Telegram. Детали: [[concepts/call-flow]].

## Деплой
`docker-compose.yml`: app + postgres + redis + grafana + prometheus + otel(LGTM) + kong (TLS-вход).
Образ собирается из `.docker/Dockerfile` (node:16-alpine, `npm run build` = `nest build`).
Конфигурация — через `.docker.env` (см. [[concepts/configuration]]).

## Аналитика (analitic_atc)
Отдельный стек (FastAPI + React, репо `endurohard/analitic_atc`) — дашборд по звонкам,
читает БД бота. На машине №1 и второй АТС отдаётся на `/analitic` через Kong. В нашем
проекте лежит в `analitic_atc/`. См. [[decisions/second-atc-instance]], [[glossary/terms]].

## Резерв мобильной линии (it-reserved)
Отдельный бот `it-reserved/` (mts-vpbx-group-bot, Node+Puppeteer, репо
`endurohard/it-reserved`) автоматизирует MTS VPBX: по статусу внутренних номеров
переключает hunt-группу организации SIP↔мобильный. Принимает `/extension-status` (порт
4000) — infobot шлёт туда статусы через `EXTENSION_STATUS_URL`. Орги читаются из env
`ORG{N}_*` (N = id орга в БД бота). См. [[decisions/second-atc-instance]], [[glossary/terms]].

## Инсталляции
- Машина №1 (`itadmin@infobot:~/infobotit_bot`, домен `itatc.ru`) — продакшн.
- Вторая АТС (`911-service.ru`) — этот репозиторий, на боевом сервере Besedki через
  **общий Kong** (host-роутинг). Детали: [[decisions/second-atc-instance]].
