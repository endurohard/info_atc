---
type: concept
status: stable
last_verified: 2026-06-28
sources:
  - src/api/api.controller.ts
  - src/api/report/report.service.ts
  - src/api/report/utils.ts
  - src/it005/it005.api.ts
---

# Поток обработки звонков (IT005)

Как событие звонка от АТС превращается в уведомление в Telegram.

## Вход
АТС шлёт события на webhook `POST /app/report` (`src/api/api.controller.ts`, метод `reports`),
который вызывает `ReportService.newReport(body)` (`src/api/report/report.service.ts`).

Типы событий АТС: `NewCdr`, `CallStatus`, `PlayPromptEnd`, `ExtensionStatus`.

## Определение организации
Организация вычисляется по **имени транка** из события
(`srctrunkname` для Inbound, `dsttrcunkname` для Outbound) функцией `extractOrgTitle`
(`src/api/report/utils.ts`) — берётся часть имени до `_`. Затем `OrgService.findByTitle`.
Организации заводятся через `POST /app/orgs`.

## Обработка
- `NewCdr` → `newCrdHandler`: определяет тип (Inbound/Outbound), статус
  (`ANSWERED`/`NO_ANSWER`), создаёт CDR, шлёт/снимает уведомление о пропущенном звонке.
- `CallStatus` → `callStatusHandler`: отслеживает состояние звонка по `members[]`
  (inbound/outbound/ext, `memberstatus`). Логика «резервного мобильного» при обрыве внутреннего номера.
- Статусы звонка: `CallStatus`/`FinishStatus`/`CallType` в `src/types/constants/calls.ts`.

## Записи разговоров
`It005ApiService.getDownloadUrl` (`src/it005/it005.api.ts`) получает временную ссылку на
запись; `/app/download-url/:recording` качает, конвертирует WAV→MP3 и отдаёт. Heartbeat
к АТС каждые 5 мин (ключ захардкожен: `src/it005/it005.api.ts:78`).

## Org-специфичные ветки (данные машины №1)
- `org.id === 28` — фильтр «фантомных» коротких звонков (DurumGyros).
- `org.id === 41` — проброс статуса на `EXTENSION_STATUS_URL` (Bani).
Для других id не срабатывают. См. [[decisions/second-atc-instance]].
