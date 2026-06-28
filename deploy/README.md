# Деплой второй АТС (911-service.ru) на боевой сервер

Архитектура: вторая АТС использует **общий Kong Besedki** (он держит 80/443 на хосте).
Свой Kong не поднимаем. Трафик разводится по домену:
- `besedkiemin.ru` → сервисы Besedki
- `911-service.ru` → наш бот (`/app`) и analitic (`/analitic`, `/analitic/api`, `/analitic/uploads`)

**Единый стек** — один `docker-compose.yml` в корне поднимает всё:
- `app` (бот), `db` (`infobot-postgres`), `redis`, `otel` (логи)
- `analitic-backend`/`analitic-frontend`/`analitic-local-db` (`atc2_*`, читает БД бота)
- `it-reserved-bot` (резерв MTS VPBX, co-located — доступен боту по имени контейнера)

Внутренняя сеть `infobot2_internal`; сервисы под Kong (`app`, analitic) дополнительно
в `besedki_net` (= `besedkiemin_besedki-network`).

## Порядок

### 1. Доставить код на сервер
Скопировать репозиторий (бот + `analitic_atc/`) на боевой сервер.

### 2. Заполнить конфиги
- `.docker.env`: проверить `API_URL` (`192.168.6.250`, порт/путь), `ADMIN_USERS`.
- `analitic_atc/.env`: уже указывает на БД бота (`infobot-postgres`).

### 3. TLS-сертификат 911 (Let's Encrypt)
```bash
sudo certbot certonly --standalone -d 911-service.ru -d www.911-service.ru
# (порт 80 на время выпуска; при работающем Kong — webroot/DNS-режим)
```
Besedki Kong уже монтирует `/etc/letsencrypt:ro`.

### 4. Поднять единый стек
```bash
docker compose up -d --build     # бот + analitic + it-reserved одной командой
```
Перед этим заполнить `it-reserved/bot/.env` (плейсхолдеры `__FILL__`: токен бота, креды
MTS, блоки `ORG{N}_*`). Сеть `besedkiemin_besedki-network` должна существовать (её создаёт
стек besedki — он уже запущен).

### 5. Интегрировать в Kong Besedki  ⚠️ ПРОД
В `~/besedkiemin/kong.yml`:

1. **Сделать бэкап:** `cp kong.yml kong.yml.bak.$(date +%F)`
2. **Ограничить существующие роуты доменом besedki** — добавить в КАЖДЫЙ роут
   (`arctica-route`, `backend-api-route`, `backend-docs-route`, `backend-socket-route`,
   `backend-uploads-route`, `frontend-route`, `frontend-hmr-route`):
   ```yaml
   hosts:
     - besedkiemin.ru
     - www.besedkiemin.ru
   ```
   (Критично для `frontend-route` `/` — иначе он будет отвечать и на 911-service.ru.)
3. **Добавить сервисы 911** из `deploy/kong-911.snippet.yml` в секцию `services:`.
4. **Добавить `certificates`** (SNI-серт 911): сгенерировать блок и вставить top-level:
   ```bash
   bash deploy/gen-kong-cert-block.sh >> /tmp/cert-block.yml   # вставить в kong.yml
   ```
5. **Проверить и перезагрузить Kong (без даунтайма):**
   ```bash
   docker exec kong_gateway kong config parse /usr/local/kong/declarative/kong.yml
   docker exec kong_gateway kong reload
   ```
   Если parse ругается — откатить из бэкапа, Kong продолжит работать на старом конфиге.

### 6. Webhook Telegram
```bash
curl "https://api.telegram.org/bot<TELEGRAM_TOKEN>/setWebhook?url=https://911-service.ru/app/tg-webhook"
```

### 7. Проверка
- `https://911-service.ru/app/...` отвечает (бот), TLS-серт — 911 (по SNI).
- `https://911-service.ru/analitic` открывает дашборд.
- `https://besedkiemin.ru` работает как раньше.
- Тестовый звонок → уведомление в Telegram + запись в БД бота.

## Сети — почему так
Kong (`kong_gateway`) живёт в сети `besedkiemin_besedki-network`. Наши `infobot-app`,
`atc2_analytics_backend/frontend` подключены к ней же (`besedki_net`, external) → Kong
адресует их по именам контейнеров. Остальное (db, redis, otel, it-reserved-bot,
analitic-local-db) — во внутренней `infobot2_internal`.

it-reserved co-located: бот шлёт статусы на `http://it-reserved-bot:4000/extension-status`
(см. `.docker.env`), сетевой доступ к старому общему it-reserved (192.168.5.x) не нужен.
it-reserved для Telegram ходит через `TG_PROXY` (xray на хосте), а в ЛК MTS VPBX —
напрямую.
