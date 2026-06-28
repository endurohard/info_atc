# Sources — info_atc

Карта первичных источников (raw sources) → страницы вики, которые их покрывают.

Цель: вычислять пропуски (source без покрытия) и устаревшее (покрытие без source).

## Корневые документы
| Source | Покрытие | last_verified |
|---|---|---|
| `README.md` | — | — |
| `package.json` / `pyproject.toml` / etc. | — | — |

## Код
| Path | Покрытие | last_verified |
|---|---|---|
| `src/app.module.ts` | [[architecture/overview]] | 2026-06-28 |
| `src/it005/it005.api.ts` | [[concepts/call-flow]], [[glossary/terms]] | 2026-06-28 |
| `src/api/api.controller.ts` | [[concepts/call-flow]] | 2026-06-28 |
| `src/api/report/report.service.ts` | [[concepts/call-flow]] | 2026-06-28 |
| `src/api/report/utils.ts` | [[concepts/call-flow]] | 2026-06-28 |
| `src/config/load.ts`, `src/config/types.ts` | [[concepts/configuration]] | 2026-06-28 |
| `src/telegram/telegram.module.ts` | [[concepts/configuration]], [[decisions/second-atc-instance]] | 2026-06-28 |
| `docker-compose.yml` (единый стек), `.docker.env` | [[decisions/second-atc-instance]] | 2026-06-28 |
| `analitic_atc/` (backend, frontend, .env) | [[decisions/second-atc-instance]] | 2026-06-28 |
| `it-reserved/bot/` (src, .env.example) | [[decisions/second-atc-instance]], [[glossary/terms]] | 2026-06-28 |
| `deploy/README.md`, `deploy/kong-911.snippet.yml` | [[decisions/second-atc-instance]] | 2026-06-28 |

## Документация
| Path | Покрытие | last_verified |
|---|---|---|
| `docs/` | — | — |

## Конвенции
- `—` в колонке `Покрытие` = источник не проингестирован.
- Ставить ссылки вида `[[modules/foo]], [[concepts/bar]]`.
- `last_verified` — дата последней сверки страниц вики с этим источником.
