# Редизайн дашборда — перенос в код

Готовые файлы под `analitic_atc/frontend/src`. Тема **день/ночь** у вас уже работает
(`ThemeToggle` + `[data-theme]` в `styles/tokens.css`) — новые токены не нужны, всё построено
на существующих переменных и работает в обеих темах.

## Что куда класть

| Файл из этого пакета | Куда в репозитории | Как применить |
|---|---|---|
| `components/Login.js` | `src/components/Login.js` | **полная замена** (сделайте бэкап старого) |
| `components/Login.css` | `src/components/Login.css` | **полная замена** |
| `assets/it-service-logo.png` | `src/assets/it-service-logo.png` | **новый файл** (логотип) |
| `components/Statistics.js` | `src/components/Statistics.js` | **полная замена** (сделайте бэкап старого) |
| `components/Statistics.css` | `src/components/Statistics.css` | **полная замена** |
| `components/Dashboard.redesign.css` | `src/components/Dashboard.redesign.css` | **новый файл** + 1 строка импорта |
| `components/MobileDashboard.redesign.css` | `src/components/MobileDashboard.redesign.css` | **новый файл** + 1 строка импорта |

## Шаги

### 1. Statistics (KPI со спарклайнами)
Замените `Statistics.js` и `Statistics.css`. Карточки KPI стали крупнее, с иконкой,
значением, мини-графиком и подписью. **Фейковых данных нет**: спарклайн рисуется только
если в компонент передан проп `trends`.

Чтобы включить мини-графики, передайте ряды из `Dashboard.js` (необязательно):

```jsx
<Statistics
  statistics={statistics}
  trends={{
    accepted:    [/* числа по часам/дням */],
    missed:      [...],
    total:       [...],
    notRedialed: [...],
  }}
  orgId={organization.orgId}
  timeRange={...}
  startDate={...}
  endDate={...}
/>
```

Ряды можно собрать на бэке (например, расширив `/api/statistics/by-date`, чтобы он
возвращал почасовую/подневную разбивку) или агрегировать на фронте из уже загруженных
звонков. Без пропа `trends` карточки просто рендерятся без графиков — ничего не сломается.

### 1b. Login (фирменный экран входа iT-Service)
Замените `Login.js` и `Login.css` и положите логотип в `src/assets/it-service-logo.png`
(в `Login.js` уже есть `import logo from '../assets/it-service-logo.png'` — поправьте путь,
если структура assets другая). Двухпанельный экран в айдентике iT-Service: слева красная
брендовая панель с логотипом, паттерном печатной платы, описанием и мини-статистикой;
справа — форма на светлом фоне с красными акцентами. Вся логика авторизации (`axios`,
обработка суперадмина / обычного пользователя, ошибки) сохранена без изменений. Добавлен
показ/скрытие пароля. На экранах ≤860px брендовая панель скрывается, остаётся форма.
Экран светлый, фирменный — от темы `[data-theme]` не зависит (`ThemeToggle` тут не нужен).

### 2. Dashboard (раскладка и карточки)
Создайте `Dashboard.redesign.css` и подключите его **после** основного CSS в `Dashboard.js`:

```js
import './Dashboard.css';
import './Dashboard.redesign.css';   // ← добавить эту строку
```

Обновляет шапку (стеклянный липкий хедер), секции (мягкие карточки со скруглением),
контролы и карточки точек. Перетаскивание панелей (`react-grid-layout`) и весь адаптив
сохранены.

### 3. MobileDashboard (нижняя навигация)
Создайте `MobileDashboard.redesign.css` и подключите **после** основного CSS в
`MobileDashboard.js`:

```js
import './MobileDashboard.css';
import './MobileDashboard.redesign.css';   // ← добавить эту строку
```

Вкладки (`.mobile-tabs`) переезжают вниз как нижняя навигация с индикатором активной
вкладки. **JSX менять не нужно** — используются те же классы. Контент получает нижний
отступ, пагинация поднимается над навбаром, учтён `safe-area` для iPhone.

## Проверка
```bash
cd analitic_atc/frontend
npm start
```
Откройте дашборд, переключите тему (☀️/🌙) — проверьте обе. На мобильной ширине (≤768px)
рендерится `MobileDashboard` с нижней навигацией.

## Коммит
```bash
git add src/components/Login.js \
        src/components/Login.css \
        src/assets/it-service-logo.png \
        src/components/Statistics.js \
        src/components/Statistics.css \
        src/components/Dashboard.redesign.css \
        src/components/MobileDashboard.redesign.css \
        src/components/Dashboard.js \
        src/components/MobileDashboard.js
git commit -m "feat(analitic): фирменный экран входа iT-Service + редизайн дашборда (KPI со спарклайнами, нижняя навигация)"
```
(`Dashboard.js` / `MobileDashboard.js` — только если добавили строки импорта / проп `trends`.)

## Откат
Удалить два `*.redesign.css` и убрать их импорты; вернуть старые `Statistics.js/.css`.
Токены и остальной код не затронуты.
