---
type: decision
status: wip
last_verified: 2026-06-28
sources:
  - .docker.env
  - docker-compose.yml
  - analitic_atc/docker-compose.yml
  - deploy/README.md
  - src/telegram/telegram.module.ts
---

# Вторая инсталляция infobot (вторая АТС, 911-service.ru)

## Контекст
Поднимаем вторую инсталляцию бота для второй АТС. Подход — **такой же, как на машине №1**
(IT005 REST API, не AMI). Код бота скопирован с `itadmin@infobot:~/infobotit_bot`, стек
аналитики — с `itadmin@infobot:~/analitic_atc` (репо `github.com/endurohard/analitic_atc`).
Разворачивается на **боевом сервере Besedki** (там уже Kong, besedki, arctica,
atc-audio-analysis). См. [[architecture/overview]].

## Известные параметры
- IT005 API: `192.168.6.250:8088/api/v2.0.0`, логин/пароль `infobot2` / `L2rMk30p`.
- Telegram-бот: токен `8851033315:...` (новый).
- Домен: **911-service.ru** (+ www, DNS на сервер) — чисто под нашу АТС.

## Ключевое решение: общий Kong Besedki
На боевом сервере `kong_gateway` (kong:3.4) уже держит порты **80/443** → второй Kong
поднять нельзя. Поэтому:
- **Свой Kong убран** из `docker-compose.yml`.
- Наши контейнеры цепляются к сети Kong `besedkiemin_besedki-network` (`besedki_net`,
  external), Kong адресует их по именам.
- Роутинг **по домену** (`hosts`): `besedkiemin.ru` → Besedki, `911-service.ru` → наши.
  TLS на 911 — отдельный LE-серт через `certificates`/`snis` (SNI). Это и есть ответ на
  вопрос «Kong умеет роутить по домену» — да, через `hosts` + SNI-серты.
- Интеграцию в прод-Kong НЕ применяли автоматически: подготовлены `deploy/kong-911.snippet.yml`,
  `deploy/gen-kong-cert-block.sh`, `deploy/README.md` (бэкап → hosts к роутам besedki →
  снippet → cert-блок → `kong reload`).

## Топология — ЕДИНЫЙ стек (один docker-compose.yml)
Решение: всё в одном compose (собираем локально → выкатываем на Besedki одной командой).
Сервисы: `app` (бот), `db` (`infobot-postgres`), `redis`, `otel` (логи),
`analitic-backend`/`analitic-frontend`/`analitic-local-db` (`atc2_*`, читает БД бота),
`it-reserved-bot` (co-located). Сети: внутренняя `infobot2_internal`; `app` и analitic
дополнительно в `besedki_net` (общий Kong).
- На `911-service.ru`: `/app` → бот, `/analitic[/api,/uploads]` → analitic.
  **Grafana наружу не публикуется — её заменяет analitic.** otel внутренний
  (бот шлёт логи `LOKI_URL=http://otel:3100`).
- Под-compose (`analitic_atc/`, `it-reserved/`) удалены — единый корневой compose.

## it-reserved (резерв мобильной линии)
Вендорнут в `it-reserved/` с ssh `iTTEST` (канонично, `endurohard/it-reserved`). Отдельный
бот: переключает hunt-группу MTS VPBX SIP↔мобильный по `/extension-status`. `network_mode:
host`, порт 4000, Telegram через `TG_PROXY` (на Besedki — xray 10809). Орги в `bot/.env`
(`ORG{N}_*`, N = id орга в БД бота); секреты машины №1 не переносились — шаблон
`bot/.env.example`. Интеграция: чтобы infobot слал статусы, в `.docker.env` включить
`EXTENSION_STATUS_URL=http://host.docker.internal:4000/extension-status` (сейчас отключён).
**Решение (обновлено):** объединяем всё в один стек → it-reserved **co-located** в том же
compose (`it-reserved-bot`). Это снимает прежний сетевой разрыв: бот шлёт статусы по имени
контейнера `EXTENSION_STATUS_URL=http://it-reserved-bot:4000/extension-status`, доступ к
старому общему it-reserved в `192.168.5.x` (был недостижим с `192.168.6.x`) не нужен.
it-reserved для Telegram ходит через `TG_PROXY` (xray на хосте), в ЛК MTS VPBX — напрямую.
Конфиг — `it-reserved/bot/.env` (плейсхолдеры `__FILL__`: токен бота, креды MTS, блоки
`ORG{N}_*` под орги второй АТС). Секреты машины №1 не переносились.

(Историческая справка: вторая АТС `192.168.6.250` пингуется с Besedki, а сеть iTTEST
`192.168.5.x` — нет; поэтому общий it-reserved заменён на co-located.)

## Внесённые изменения (код/конфиг)
- `.docker.env` — под вторую АТС (API-креды, токен, новый `JWT_SECRET`,
  `EXTENSION_STATUS_URL` отключён, домен 911). См. [[concepts/configuration]].
- `src/telegram/telegram.module.ts` — токен из конфига, не захардкожен.
- `docker-compose.yml` — переписан под общий Kong (см. топологию).
- `analitic_atc/docker-compose.yml` + `.env` — под БД бота, уникальные имена, сети.
- `docker/kong/` удалён (свой Kong не нужен). `deploy/` — артефакты интеграции.
- Org-ветки `org.id === 28` / `=== 41` оставлены как есть. См. [[concepts/call-flow]].

## Остаётся перед/во время деплоя
- Проверить `API_URL` порт/путь на второй АТС; `ADMIN_USERS`.
- Выпустить LE-серт (`certbot ... -d 911-service.ru -d www.911-service.ru`).
- Применить правки Kong Besedki по `deploy/README.md` (ПРОД, с бэкапом).

## Проверка сборки
`docker build -f .docker/Dockerfile` (node:16-alpine) проходит чисто. Локальный
`npm run build` под Node 23 даёт 6 ложных ошибок типов `node-fetch` — артефакт версии
Node, в Docker/на машине №1 их нет.
