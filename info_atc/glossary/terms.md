---
type: glossary
status: stable
last_verified: 2026-06-28
---

# Глоссарий

- **АТС** — телефонная станция (PBX). Источник событий о звонках для бота.
- **IT005 API** — REST API АТС: бот логинится (`login`, токен), качает записи разговоров,
  шлёт heartbeat. Клиент: `src/it005/it005.api.ts`. См. [[concepts/call-flow]].
- **AMI** — Asterisk Manager Interface (альтернативный протокол интеграции по
  логину/паролю). На второй АТС доступен, но решено использовать IT005-подход. См.
  [[decisions/second-atc-instance]].
- **CDR** (Call Detail Record) — запись о звонке. Сущность `cdr` в Postgres
  (`src/database/entities/cdr.entity.ts`).
- **Транк (trunk)** — линия АТС; по её имени (`srctrunkname`/`dsttrcunkname`) бот
  определяет организацию (`extractOrgTitle`). См. [[concepts/call-flow]].
- **Org / организация** — клиент-получатель уведомлений; матчится по имени транка.
- **Kong** — API-gateway/TLS-вход (80/443) перед сервисами. На боевом сервере **один общий
  Kong Besedki** разводит трафик по домену через `hosts` на роутах и выбирает TLS-серт по
  **SNI** (`certificates`/`snis`). См. [[decisions/second-atc-instance]].
- **analitic_atc** — стек аналитики звонков (FastAPI backend + React frontend), читает БД
  бота, отдаётся на `/analitic`. Репо `github.com/endurohard/analitic_atc`.
- **SNI** — Server Name Indication: имя домена в TLS-handshake; по нему Kong выбирает
  нужный сертификат, что и позволяет одному Kong обслуживать несколько доменов.
- **Besedki** — боевой сервер (ssh `Besedki`), где живёт общий Kong и куда деплоится
  вторая АТС.
- **it-reserved** (mts-vpbx-group-bot) — бот резерва: при недоступности SIP-номеров
  переключает hunt-группу организации на мобильный через ЛК MTS VPBX (Puppeteer).
  Принимает `/extension-status` (порт 4000), орги в env `ORG{N}_*`. Канонично на ssh
  `iTTEST` (`endurohard/it-reserved`).
- **Резервный мобильный (RESERVE MOBILE)** — механизм переадресации на мобильный при
  обрыве внутренней линии; в боте есть соответствующая логика в [[concepts/call-flow]],
  внешнее переключение делает [[glossary/terms#it-reserved|it-reserved]].
