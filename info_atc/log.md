# Log — info_atc

Append-only хронология операций над вики. Формат:

```
## [YYYY-MM-DD] <operation> | <что> → <куда>
<опциональная заметка одной строкой>
```

Типы операций: `ingest`, `query`, `lint`, `fix`, `audit`, `refactor`.

---

## [2026-06-28] init | bootstrap → AGENTS.md, index.md, sources.md
Вики инициализирована из шаблона `~/.claude/wiki-template/`.

## [2026-06-28] ingest | кодовая база infobot → architecture/overview, concepts/call-flow, concepts/configuration, decisions/second-atc-instance, glossary/terms
Проингестирована архитектура бота и настройка второй инсталляции (вторая АТС).

## [2026-06-28] ingest | it-reserved (ssh iTTEST) → it-reserved/, architecture/overview, glossary/terms, decisions/second-atc-instance
Вендорнут бот резерва MTS VPBX, шаблон bot/.env.example, зафиксирована интеграция через /extension-status.

## [2026-06-28] refactor | объединение в единый docker-compose (бот + analitic + it-reserved)
Всё в один стек (собирать локально → выкатывать на Besedki). it-reserved co-located →
снят сетевой разрыв (EXTENSION_STATUS_URL=http://it-reserved-bot:4000). Под-compose удалены.

## [2026-06-28] refactor | вторая АТС → общий Kong Besedki + analitic_atc
Решение: общий Kong (host-роутинг, SNI), свой Kong убран; добавлен стек analitic_atc
(вместо Grafana наружу); домен 911-service.ru. Обновлены decisions/second-atc-instance,
architecture/overview, glossary/terms, sources.
