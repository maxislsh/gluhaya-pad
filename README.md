# Глухая Падь
Браузерная 3D-игра на выживание от первого лица: осенняя долина, голод, холод, «сиплые», охота, костры, схроны. Цель: собрать три детали, починить передатчик, вызвать вертолёт и дожить до него.
Играть: https://maxislsh.github.io/gluhaya-pad/

Запуск: `index.html` (сервер не обязателен, Three.js r128 грузится с cdnjs, сборки нет). Сохранение: localStorage, ключи `pad-*`.

- `js/core.js` помощники, ввод, сложность `DIF`; `js/build.js` `Mesher` (бруски, цилиндры, оболочки) и шейдер поверхностей по номеру `K`
- `js/world.js` рельеф, места `PLACES`, дороги `ROADS`, столкновения `solid/trunk/floorR/collide/rayWorld`, трава, лес `TREES` (вдали карточки-снимки), небо и погода
- `js/places.js` здания `BT`, мебель `FUR`, расстановка `layPlaces()`, машины, заборы, мост; `js/items.js` предметы `IT`, таблицы добычи `TAB`, рисунки `SVG`, модели `MODEL`, вещи на земле `GI`
- `js/player.js` тело героя `P`, бой `WEAP`, тело от первого лица `BODY`; `js/hands.js` руки `HANDS`: суставы, хват, пружины; `js/enemy.js` `Sick`, звери `FAUNA`, лагерь `CAMP`, частицы `FX`
- `js/quest.js` сюжет, записки, вертолёт; `js/ui.js` экран, инвентарь, карта, рецепты `CRAFT`, действия `USE`; `js/main.js` запуск, `SAVE`, цикл
- `js/human.js`, `js/gfx.js`, `data/` взяты из «Сан-Паломо» (люди: MakeHuman, CC0)

Сутки 36 минут, игровой час 90 секунд. Проверки: `tests/run.sh`, виды `tests/look.js`, телефон `tests/phone.js`, нагрузка `tests/perf.js`. При выкладке на свой сайт поднимать номер кэша в `sw.js`.

## Обновление 5 (23.12.2026)
- `js/models.js`: поверхности предметов (MATI, виды K описаны в начале), атлас этикеток LAB, формы (`ext`, `sk`, `lat`, `rb`, `srf`, `tube`), MODEL и картинки ICON, которые снимаются с моделей при запуске.
- `js/search.js`: BOX, обыск шкафов, столов, ящиков, прилавков, багажников и тел. Содержимое в `G.box`, вещь с `q: 1` ещё не осмотрена.
- `js/men.js`: хутор «Тихий», торговля TRADE, задания JOBS (`G.jobs`), мародёры, детали машины PICKS.
- `js/car.js`: «буханка» CAR (`G.car`). `js/events.js`: сброс груза, орда, засады (`G.ev`). `js/home.js`: навыки SKILL (`G.sk`) и дом HOME (`G.home`).
- `js/enemy.js`: пять видов сиплых SKIND.
- Тесты: `world2.js base|jobs|car|drop|raid|horde|home|ai|box`, `items.js icons|guns|ground`, `dbg.js art|drop|men|ph ph`, `old.js` (старое сохранение, карта), `kinds.js`.

## Обновление 6 (24.12.2026)
- `js/arms.js` — ATT (обвесы: слоты muz/top/side/under/mag), GST(it) (свойства ствола с обвесами и износом), NADE (гранаты, Молотов, огонь), LGT (один общий свет, `LGT.req`).
- `js/deep.js` — DEEP и LEVELS: подземелья стоят при x > 1500, y = 300. Комнаты, двери, лампы и враги описаны списками, поиск пути по сетке `DEEP.next`.
- `js/story.js` — STORY, SNOTE: сюжет, босс, оборона хутора, финалы. Состояние в `G.st`.
- `js/wound.js` — LIMB: здоровье рук и ног, переломы (`P.lm`, `P.fx`, `P.ft`, `P.pk`).
- `js/wild.js` — SEASON (снег по `W.uSnow`; −1 значит «под землёй», тогда рельеф стен слабее), FISH (рыбалка). Медведь и кабаны в KINDS (enemy.js).
- `js/base.js` — BASE и BK: постройки у дома в `G.base`, верстак `BASE.R`, капкан.
- Проверки: `node tests/w6.js out | in_hosp | in_mine | in_bunk | in_cel3 | st1…st4 | arms | nade | boom | jam | limb | win | bear | fish | base1 | base2 | touch`.

## Обновление 7
- `js/guide.js` — LAND (убрать деревья, протоптать землю, поставить сетку), GUIDE: автобус у начала, первый сиплый, подсказки `H`, советы после гибели `tip`. Ход в `G.ev.gd` (1–3 обучение, 4+ закончено, пусто в старых сохранениях).
- `QUEST.goals()` отдаёт все открытые цели с приоритетом, `QUEST.more` — дополнительные источники целей, `G.ev.sel` — выбор игрока (карта или G).
- Рельеф режется на 100 участков; на телефоне тени считаются через кадр.
- Проверки: `tests/bot.js [сложность] [минуты]` (бот играет сам), `tests/perf2.js`, `tests/w7.js <режим>`, `tests/cam.js имя x,y,z tx,ty,tz …` (снимки с любой точки).
- `js/people.js` — напарник (`CREW`, `G.pal`, ходит по следу `TRAIL`), выжившие `SURV` (Соня, Глеб, Павел), рост хутора `HUT`/`HUTS` (`G.hut`), реплики `SAY`. Имя `PEOPLE` занято данными людей.
- `js/gang.js` — лагерь Седого `GANG` (`G.gang.s`: 0 не знакомы, 1 договор, 2 война, 3 разбита), заставы `AMB`, набег `RAIDH` (`G.ev.att`). Мирный мародёр: `m.peace`, пленный: `m.cap`. Кто враг кому: `FOE(a, b)`.
- `js/city.js` — Горноречье `CITY`: стоит в стороне (центр x = −2000, z = 0), высоту даёт `CITY_H` в world.js, трава и земля в шейдерах через `CG`/`CH`. Вход через ворота тоннеля (`CITY.V`), нужен `G.gang.key`; переход `CITY.go/jump`. Дома `BT.panel` (4 этажа), `BT.plant` (фармзавод), глухие дома `block`. Метро `METRO` = ещё один уровень подземелья. Щитовой: `SKIND.riot`. Задания `G.jobs.reag` (Лида) и `G.jobs.asya` (Ася). Тесты: `w7.js city|metro`.
- `js/car.js` + `js/ride.js` — транспорт. `CAR` = обёртка: `CAR.cur` это `VAN`, `MOTO` или `BOAT`, `CAR.c` их состояние (`G.car`, `G.moto`, `G.boat`). `MOTO` и `BOAT` наследуют `VAN`, отличия в `sp`. Гараж `GARAGE` (`G.car.up`: gr, rk, li, eng), остров `ISLE` и Матвей (`G.jobs.mat`), груз под буйками `G.st.f.net0..2`. Видимые ездоки: `CREW.ride`, `SEAT`. Тесты: `w7.js moto|boat|garage`.
- `js/mood.js` — `VOICE` (речь браузера, `window.VOICE` зовёт SAY), `MUS` (музыка по `MUS.mood()`: day, home, night, tense, fight, deep, city, road), `RADIO` (приёмник `rad`, клавиша T, станции `RADIO.S`), `STORM` (молнии `bolt`, густой туман при `W.fogT > 1`), `FEAR` (ночные события `FEAR.L`). Настройки `OPT.mus/voice/fear`. Тесты: `w7.js mood|radio|storm|fear`.
- `js/moves.js` — `GAIT` (шаг: бедро и колено по фазе, высота таза от опорной ноги), `FACE` (мимика `pose`, крупный план в разговоре `open/view/shut`, класс body.talk), `BASH` (V: приклад или толчок; `who/use/start` — добивание через E), `CLIMB` (перелезание на пробел, `npc` — бегуны и мародёры). Кости лица jaw, lid, smL, smR, brL, brR считает `HUM.face` в human.js. Тесты: `node tests/w8.js face|gait|talk|bash|fin|climb|npc`, долгий прогон всех систем `node tests/soak.js seed сек`, бот `node tests/bot.js сложность минут`.
- `tests/w7.js pal | hut | son | gang | amb | att`.
- `js/dam.js` — вторая часть сюжета, `G.jobs.dam` 1–9: Светлый и плотина (`DAM`, центр x = −4000, номер земли `ZN(x)` = 2), галерея `DAMG` (уровень 'gal'), дома `BT.turb`, `BT.gateh`, жители `FOLK.rada/kral/savva/mira/ost/sg*/sv*`. Осада у ворот `siege`, штурм `start/troop/foes`, затворы `choose/finish`; `G.st.f.dend` 1 = Горноречье затоплено, свет остался, 2 = турбины стоят, город тёмный. Тесты: `node tests/w9.js gate | talk | gal | storm 1 | storm 2 | fail | car | kral`.
- Против ряби: в `js/gfx.js` проходы `mTA` (сложение с прошлыми кадрами, `OPT.taa = 0` выключает) и `mSh` (чёткость); дальняя трава толще и ровнее по цвету; тень двигается по клеткам карты теней. Замер: `node tests/flick.js 0|1|2`. Прыжок: `P.air`, замер `node tests/jump.js`. Не ставить камеру в тестах ровно на узлы сетки земли (кратно 4 м): программная отрисовка портит там треугольник.
- `js/video.js` — картинка под компьютер. `VQ` наборы (Быстрая, Средняя, Красивая, Ультра), `VID.apply()` применяет траву, тени, деревья и чёткость без перезагрузки, `VID.frame()` держит кадры и считает их, `VID.tune()` подбирает набор замером, `VID.menu()` меню «Графика». Тест `w11.js video`.
- `js/tactic.js` — бой. `AMD` виды патронов (пробитие, урон), `AMMO` зарядка разных видов, `BALL.fire` полёт пули (броня, двери, тонкие доски, следующий человек), `VEST` свой бронежилет (`P.eq.vest`, прочность `it.d`), `TAC` наклон, дыхание, кратность, `TABLE` оружейный стол. У мародёров броня `av` и класс `ac`, облики `RV`. Тесты `w11.js tac`, `w11.js tlook 0..3`.
- `js/town.js` — свой посёлок у дома игрока. `TWK` постройки (board, hut, mess, tower, lamp, gen, tree; входят в `BK` с `tw: 1`), `TWJ` работы, жители `FOLK.t0`–`t11`, состояние `G.town` = { n имя, p люди {id, j работа, w ранен до}, s склад, mo настроение, sg день осады, big ночь осады, zap ток по забору, cn люди на дороге }. `TOWN.tick` раз в шесть игровых часов, `EV` решения у доски, осада через `EV.horde` с волнами `wv`, без игрока `away`, вытоптанная земля `tread`. `G.st.f.dend` 1 = бесплатный ток, 2 = больше новых людей. Тесты: `node tests/w10.js build | life | ev | siege | convoy | save | look`, телефон `PH=1`.
- Мебель и потолки: `standAt` и `ceilAt` в world.js, проверка всех домов `node tests/furn.js 0..3`.
