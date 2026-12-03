# KI-A8 · Контроль якості: перевіряти результати, перш ніж вони підуть далі

*Необов’язковий сайдквест · Серія «ШІ у вікі» · Трек «Поглиблення», стаття A8 · Тип C (докладно) · Фінальна версія · Станом на 2026 рік*

---

## Про що йдеться

Ти просиш підсумувати конспект на тему підмереж (subnetting). Підсумок читається легко, добре структурований і вміщається на одну сторінку. Ти надсилаєш його своїй навчальній групі. Через тиждень хтось перераховує і виявляє, що одне число неправильне. Ніхто не брехав, а проте помилка розійшлася по всьому курсу. Ця стаття показує, як цьому запобігти, не перевіряючи кожен результат годинами.

Наприкінці ти зможеш обирати глибину перевірки залежно від наслідків помилки. Ти перевірятимеш результат за сталим чеклистом на факти, логіку, повноту й відповідність меті і знатимеш, які перевірки може взяти на себе програма. Ти отримуватимеш другу думку від іншої моделі, не довіряючи їй більше, ніж вона заслуговує. І ти фіксуватимеш у короткому протоколі, що перевірено, а що ні, щоб неперевірені частини не пішли далі непомітно.

Під «інструментом» у цій статті мається на увазі мовна модель або чат-асистент, з яким ти працюєш. Передбачається, що ти пройшов початковий трек E1–E8, особливо E6 (межі та галюцинації). З треку «Поглиблення» тобі потрібні A3 для перевірки джерел і A5 для тестів та виконання в захищеному середовищі. A6 дає порівняння за словами, A7 — бібліотеку для твого шаблону перевірки.

---

## 1. Наскільки ретельною має бути перевірка?

Ти керуєш садовим господарством, і зранку приходить поставка: сорок багаторічників, у накладній написано «здорові». Ти не перераховуєш кожну рослину окремо. Але й не висаджуєш усе на грядку без перевірки. Ти зазираєш у ящики, витягаєш кілька рослин і оглядаєш коріння та листя. Якщо поставка призначена для показового саду, ти дивишся уважніше, ніж коли вона піде в компост.

Так само ти поводишся з результатами ШІ. Глибина перевірки залежить від наслідків помилки, а не від відчуття, чи добре звучить текст. Три запитання допомагають визначити рівень: хто побачить результат? Наскільки важко скасувати помилку? Наскільки ймовірно, що ти помітиш її сам? Таблиця показує, якими бувають відповіді в типових випадках.

| Рівень | Коли | Що ти робиш |
|---|---|---|
| 1 Погляд | Лише для тебе, легко скасувати, помилки швидко помітні (збирати ідеї, формулювання для власної нотатки) | Пробігти очима, помітити нісенітниці й розриви |
| 2 Вибіркова перевірка з чеклистом | Іде іншим або слугує тобі навчальним матеріалом (підсумок, пояснення, код для вправи) | Чотири запитання з розділу 2, позначити твердження, які можна перевірити, і частину з них звірити з першоджерелом |
| 3 Повна перевірка за першоджерелом | Рішення, гроші, безпека, правові питання, роботи з оцінкою чи для свідоцтва, підприємство | Кожне ключове фактичне твердження звірити з першоджерелом (A3), протестувати код, друга думка і протокол |

Цей поділ на рівні — робоче правило цієї статті, а не норма. Для безпеки, права й здоров’я додатково діє те, що каже E6: результат ШІ там ніколи не є єдиною основою.

Навчальний матеріал теж не є автоматично рівнем 2. Рівень залежить від наслідків помилки: мнемонічне правило для себе можна лишити на рівні 1, а формулу, яку ти вчиш напам’ять до іспиту, ні.

Образ кульгає в одному важливому місці. Хвору рослину видно по листку, а хибне речення виглядає як будь-яке інше. Плавна мова не свідчить про правильність, і саме тому перевірка потрібна. Крім того, одна вибірка каже лише про ті місця, які ти перевірив. Робити з трьох правильних чисел висновок про дванадцять — це висновок, який ти робиш свідомо й фіксуєш у протоколі (розділ 4).

---

## 2. Чотири запитання для перевірки

На рівнях 2 і 3 ти щоразу проходиш ті самі чотири запитання. На це є практична причина: хто щоразу заново думає, що перевіряти, рано чи пізно щось пропустить. Питання джерел (чи існує джерело, чи каже воно те, що стверджується) докладно розглянуто в A3. Тут ідеться про якість самого результату.

**Факти: чи правильне те, що можна перевірити?** Спершу познач, що взагалі можна перевірити: числа, імена, дати, фахові терміни, команди, цитати й твердження зі словами «завжди» чи «ніколи». Потім обери вибірку. У коротких результатах перевіряй усе, що можна перевірити. Для довших допомагає проста робоча евристика без джерела: візьми три твердження, на яких тримається результат, і ще два з решти. Це не статистично обґрунтована вибірка, і вона нічого не каже про інші твердження. Перевіряй їх, наскільки можливо, за першоджерелом, у порядку, який наводить A3 у розділі 4: власний розрахунок, документація, оригінальне джерело. Відповідь ШІ не замінює першоджерела. Команди ти пробуєш у тестовому середовищі (A5).

**Логіка: чи тримається обґрунтування?** Простеж ланцюжок: чи справді другий крок випливає з першого? Шукай контрприклад до кожного загального твердження. Перераховуй результати іншим шляхом, наприклад у зворотному напрямку або грубою оцінкою. Пояснення, яке кожен крок стверджує, але жодного не виводить, підозріле. Як контрольну перевірку можна спитати інструмент: «Що говорить проти?» Відповідь дає заперечення, які можна перевірити, але не рішення.

**Повнота: чи є все, що вимагалося?** Розклади своє доручення на окремі вимоги й відмічай їх. До доручення «підсумуй, не більше восьми рядків, відсутнє позначай як „немає в тексті“, без прикладів» належать чотири позначки: довжина, підсумок, позначення прогалин, без прикладів. Звучить банально, але в довгих відповідях це все одно часто пропускають. Якщо бракує чогось важливого, чого ти навіть не просив, ти побачиш це лише тоді, коли сам тримаєш тему в голові. У такому разі порівнюй зі структурою конспекту.

**Відповідність: чи зроблено це для потрібної мети?** Правильний результат може однаково не годитися: задовгий для картки, надто фаховий для цільової аудиторії, не в тому тоні для листа. Перевір мету, цільову аудиторію, формат і тон відповідно до того, що ти вимагав у промпті.

### Приклад: перевірити число невеликою програмою

Інструмент стверджує: «Мережа 192.168.10.0/26 має 64 придатні для використання хости, широкомовна адреса — 192.168.10.63». Звучить правдоподібно і перевіряється за секунди. За допомогою стандартної бібліотеки Python ти перераховуєш:

```python
import ipaddress

n = ipaddress.ip_network('192.168.10.0/26')
print('Адрес усього:', n.num_addresses)
print('придатних хостів:', n.num_addresses - 2)
print('перша придатна:', n[1])
print('остання придатна:', n[-2])
print('Broadcast:', n.broadcast_address)
```

Вивід:

```text
Адрес усього: 64
придатних хостів: 62
перша придатна: 192.168.10.1
остання придатна: 192.168.10.62
Broadcast: 192.168.10.63
```

Широкомовна адреса (broadcast) правильна, кількість придатних хостів — ні: їх 62, бо в класичних мережах IPv4 адреса мережі та широкомовна адреса не призначаються пристроям. Для мереж /31 «точка-точка» та маршрутів до хоста /32 простий розрахунок «усього адрес мінус два» не діє. Приклад показує класичний випадок підмережі IPv4. Саме така помилка легко прокрадається, бо «64» у контексті цієї мережі з’являється цілком природно. Важливий порядок дій: ти береш твердження, шукаєш незалежний шлях перевірки й порівнюєш. Другий шлях — розрахунок вручну: для /26 лишається 32 мінус 26, тобто 6 бітів для пристроїв. 2 в шостому степені — це 64 адреси, мінус дві — 62. Програма й ручний розрахунок контролюють одне одного. Те, що інструмент пояснив тобі хід розрахунку, цього не замінює.

---

## 3. Друга думка

Двоє перевіряльників, які вчилися в одного селекціонера, пропустять того самого шкідника. Їх двоє, а проте вони не незалежні. Це головна проблема будь-якої другої думки від мовної моделі: вона майже не забирає часу, але вона менш незалежна, ніж здається.

Друга думка однаково варта зусиль, особливо там, де перевірка за першоджерелом трудомістка. Вона підказує, де варто придивитися уважніше. Ось як її отримати:

1. **Нова сесія, наскільки можливо без попередньої історії.** В одній розмові кожна відповідь спирається на попередню історію. Інша модель може додати незалежності, але не гарантує її (див. нижче).
2. **Доручення на перевірку замість запитання про відчуття.** «Це правильно?» запрошує сказати «так». Натомість попроси нумерований список можливих помилок із зазначенням місця.
3. **Не додавай власного судження.** Хто пише «Мені здається, це добре, правильно?», з більшою ймовірністю отримає згоду (E3). Дай текст і мету, а не своє судження.
4. **Перевіряй знахідки за першоджерелом.** Друга думка — це підказувач. Кожна знахідка підтверджена лише тоді, коли ти перевірив її за першоджерелом або розрахунком, і кожна помилка, якої вона не знайшла, цим ще не виключена.

Як правило для запам’ятовування годиться: друга думка — це шукач помилок, а не доказ. Шлях веде не від моделі один через модель два до «правильно». Він веде від моделі два до можливих слабких місць, а звідти — до перевірки за першоджерелом.

Доручення на перевірку як шаблон із заповнювачами, які ти знаєш з A7:

```text
Перевір наведений нижче текст на помилки. Не покращуй його.
Мета тексту: [МЕТА]
Основа тексту (мною не перевірена): [ОСНОВА]
Подай нумерований список можливих помилок. До кожного
пункту назви місце в тексті, що в ньому може бути хибним
або необґрунтованим і як я можу перевірити це сам.
Якщо нічого не знайдеш, напиши "нічого не знайдено" і назви,
що ти не зміг перевірити.

Текст:
[ТЕКСТ]
```

Для другої думки діють ті самі правила захисту даних, що й для будь-якого іншого використання ШІ (E7). Що не можна в перший чат, не можна й у другий.

Цей шаблон належить до твоєї бібліотеки. Випробуй його, як і кожен шаблон, трьома випадками (A7), зокрема текстом, у який ти навмисно вніс помилку. Якщо друга думка її не знайде, ти знатимеш, чого варте її «нічого не знайдено».

### Де друга думка має межі

Стан досліджень дає підстави пояснити, чому друга думка лишається допоміжним засобом. Для цієї статті прочитано лише анотації (abstracts), тому числа слід розуміти як порядок величини. Кожен блок відокремлює те, що показує дослідження, від того, що з цього випливає для практики.

**Самовиправлення без зовнішнього зворотного зв’язку не є надійною перевіркою.** Дослідження завдань на міркування (Huang et al., 2024) виявило, що моделі без зовнішнього зворотного зв’язку майже не покращують своїх відповідей. Іноді під час повторної перевірки вони навіть погіршувалися. Відтоді картина стала диференційованішою. Оглядова праця (Kamoi et al., 2024) доходить висновку, що самовиправлення за запитом працює лише в особливо придатних завданнях. Надійний зовнішній зворотний зв’язок, наприклад через виконання коду, помітно йому сприяє. Бенчмарк (Tie et al., 2025) повідомляє, що певні методи можуть підвищити точність, передусім у складних міркуваннях. З цього не випливає, що перепитування ніколи не допомагає. З цього випливає, що «Ти впевнений?» в одній розмові не є надійною перевіркою (A3). Практичне правило: перевірка стає надійнішою, коли щось додається ззовні, наприклад результат тесту, повідомлення про помилку чи розрахунок.

**Помилки корелюють між моделями.** Дослідження понад 350 моделей (Kim et al., 2025) виявило, що моделі роблять схожі помилки, особливо за спільної архітектури або спільного постачальника. В одному досліджуваному наборі даних з рейтингу (leaderboard) дві моделі збігалися приблизно в 60 відсотках випадків, коли обидві помилялися. Це вказівка на спільні шаблони помилок, а не загальна частка помилок. Більші й точніші моделі мали сильно корельовані помилки навіть за різної архітектури й різних постачальників. З цього не випливає, що друга модель марна. Вона може знайти додаткові помилки, але не робить перевірку автоматично незалежною. В образі з двома перевіряльниками від одного селекціонера в моделей неможливо чітко розділити, хто в кого вчився.

**ШІ-судді мають уподобання.** У дослідженні відкритих відповідей у чаті (Zheng et al., 2023) сильна модель як оцінювач збігалася з уподобаннями людей у понад 80 відсотках випадків. Це не міра того, наскільки надійно вона розпізнає факти чи помилки. Те саме дослідження описує викривлення через позицію відповіді, її довжину й близькість до власного стилю, а також обмеження в міркуваннях. Дослідження не вивчає списків помилок, тому не каже, наскільки надійно моделі виконують такі доручення на перевірку. Практичне правило, яке не походить із дослідження: проси модель про підказки щодо зрозумілості, форми й можливих пунктів для перевірки. Це підказки для пошуку, а не підтверджені знахідки. Факти й розрахунки ти перевіряєш за першоджерелом.

**Чи віддають моделі перевагу власним текстам, остаточно не з’ясовано.** Одне дослідження (Panickssery et al., 2024) виявило, що моделі можуть розпізнавати власні виводи. Ця здатність пов’язана з наданням переваги власним виводам, і контрольні експерименти вказують на причинний зв’язок. Пізніші праці дають точнішу картину. На завданнях, які можна перевірити, з математики, фактичних знань і коду (Chen et al., 2025) виявилося: у сильніших моделей перевага собі переважно виправдана, бо вони справді дають кращі відповіді. Шкідлива перевага собі, тобто перевага власної хибної відповіді, зберігалася. Вона була більшою в сильніших моделей, коли ті як автори самі помилялися. Ще одна праця (Roytburg et al., 2026) виявила, що після зіставлення з базовою лінією якості оцінювача лише 51 відсоток прикладів із попередніх результатів залишилися статистично значущими. Проте ці приклади становлять близько 90 відсотків виміряної переваги собі. Отже, яка частина спостережуваної переваги пов’язана з авторством, лишається відкритим. Практичне правило: не приймай перевірку моделлю власної роботи як єдиний контроль якості. Це правило не треба виводити з окремого результату, воно випливає вже з того, що такий контроль не є незалежним.

Підсумовуючи: друга думка знаходить те, що ти пропустив, і підказує, з чого почати. «Нічого не знайдено» не означає «без помилок». Останнє слово за перевіркою за першоджерелом.

---

## 4. Протокол перевірки та позначення

Ти передаєш підсумок, у якому перевірив два числа. Через три дні ти вже не пам’ятаєш, які це були частини, а група вважає, що перевірено все. Проти цього допомагає нотатка, коротша за саму перевірку.

```text
Результат: підсумок конспекту LF3.4, станом на 08.10.
Рівень: 2 (вибіркова перевірка)
Перевірено: числа й фахові терміни за конспектом (5 із 12 тверджень),
            повноту за структурою
Не перевірено: приклади в останньому абзаці
Друга думка: так, друга модель у новій сесії, 2 підказки,
            1 підтверджено, 1 спростовано
Знахідки: 1 число хибне (виправлено), 1 термін переплутано (виправлено)
```

Нотатка має два завдання. Вона змушує тебе свідомо завершити перевірку і робить видимим те, що лишилося неперевіреним. Неперевірене — не помилка в процесі. Воно стає проблемою лише тоді, коли з ним поводяться як з перевіреним.

Якщо результат передають далі інші, діє правило: неперевірене ти позначаєш як неперевірене. Достатньо одного речення, наприклад «Чернетку створено за допомогою ШІ, числа в таблиці 2 не звірено з конспектом». Тоді навчальна група знає, на чому стоїть. Чи і як ти маєш позначати допомогу ШІ, залежить від правил і законодавства. Це розглядає R5, а на практиці діють правила підприємства (R6).

Нотатку можна зберегти як шаблон у своїй бібліотеці з A7. Хто користується Git, може закомітити її разом із перевіреним результатом. Тоді пізніше видно, який стан мав яку позначку про перевірку.

---

## 5. Перевіряти те, що може взяти на себе програма

Перевірка забирає увагу, а її обмаль. Тому ти передаєш те, що програма вміє краще.

- **Числа й формули** ти перераховуєш невеликою програмою, як у прикладі з розділу 2.
- **Код** ти запускаєш. Для цього є тести й виконання в захищеному середовищі з A5. Але тест, який проходить, щось означає лише тоді, коли перевіряє правильне. Якщо інструмент пише і код, і тест одночасно, в обох може сидіти те саме хибне припущення. Крім того, тест підтверджує поведінку лише для тих випадків, які він охоплює. Тому прочитай тестові випадки, звіряючи їх зі своїм завданням, перш ніж довіряти зеленій позначці.
- **Посилання** перевіряєш на доступність невеликою програмою або розширенням браузера. Це відповідає лише на те, чи доступна адреса, а не на те, чи вміст ще актуальний або чи підтверджує він твердження (A3).
- **Переробки** порівнюєш за допомогою порівняння за словами з A6, щоб нічого не зникло непомітно.
- **Критерії успіху** ти заздалегідь записуєш у промпт (E4), наприклад «не більше восьми рядків» або «кожне число з посиланням на місце в тексті». Що зрозуміло заздалегідь, те потім швидше відмітити.

Програма перевіряє лише те, що ти їй доручиш. Тому чеклист із розділу 2 лишається твоєю рамкою, а програма — інструментом у ній.

---

## Типові помилки

- **Хотіти перевіряти все однаково ретельно.** Хто перевіряє кожен результат на рівні 3, ризикує незабаром узагалі здатися. Визначай рівень (розділ 1).
- **Нічого не перевіряти, бо звучить добре.** Плавна мова нічого не каже про правильність. Саме гладкі тексти спокушають не придивлятися.
- **«Ти впевнений?» як перевірка.** Відповідь дає той самий інструмент із тією самою історією. Шукай, наскільки можливо, незалежний критерій перевірки, наприклад джерело, власний розрахунок або тест. Нова сесія може дати інший погляд, але не замінює такого критерію.
- **Годувати другу думку своїм судженням.** «Я думаю, це правильно, так?» замовляє «так». Дай текст і мету й попроси шукати помилки.
- **Читати «нічого не знайдено» як виправдувальний вирок.** Це означає лише, що ця перевірка нічого не знайшла.
- **Давати моделі одній оцінювати власну роботу.** Перевага собі частково пов’язана з реально кращою якістю, але шкідливі випадки лишаються можливими. Незалежним такий контроль у будь-якому разі не є.
- **Неперевіреними брати тести й код від того самого інструмента.** Зелений тест із хибним припущенням заспокоює, нічого не доводячи.
- **Замовчувати неперевірене.** Хто передає далі без позначки, перетворює твою вибіркову перевірку на позірну повну.
- **Передавати дані в другу думку без фільтра.** Для другої думки діють ті самі правила захисту даних, що й для будь-якого використання ШІ (E7). Внутрішня інформація компанії й персональні дані лишаються за бортом, і в другому сервісі теж.

---

## Спробуй сам

1. Візьми результат ШІ, який ти використав останніми тижнями. Визнач його рівень за трьома запитаннями з розділу 1 і запиши, який рівень був би доречним і який ти насправді застосував.
2. Розклади доручення зі своїх буднів на окремі вимоги й відміть відповідь пункт за пунктом. Запиши, яку вимогу найчастіше не виконано.
3. Попроси інструмент пояснити коротке фахове твердження з числом, наприклад про мережу, розмір файлу чи час виконання. Перерахуй число невеликою програмою й порівняй.
4. Навмисно внеси в короткий текст дві помилки: фактичну й логічну. Заздалегідь запиши, які помилки ти вніс, щоб потім можна було порівняти. Поклади шаблон перевірки з розділу 3 у свою бібліотеку й запусти його в новій сесії. Запиши, що знайдено, а що ні.
5. Склади для справжнього результату протокол перевірки за зразком із розділу 4. Допиши речення, яким ти позначив би неперевірене.

Наприкінці в тебе буде чеклист, протестований шаблон перевірки й протокол, з якими ти поводитимешся з результатами ШІ відповідно до їхнього ризику.

---

## Підсумок

Контроль якості результатів ШІ означає узгоджувати глибину перевірки з наслідками й ставити ті самі чотири запитання: чи правильні факти, чи тримається логіка, чи все є, чи відповідає меті. Усе, що може взяти на себе програма чи тест, ти передаєш їм. Друга думка від іншої моделі допомагає як підказувач. Перевірки за першоджерелом вона не замінює, бо моделі роблять схожі помилки, а контроль власною моделлю не є незалежним. Короткий протокол фіксує, що перевірено, а те, що лишається неперевіреним, позначається під час передачі. Далі в A9 йдеться про те, як випробувати мовну модель локально на власному комп’ютері і коли це має сенс.

```yaml
dokument: ki-a8-qualitaetskontrolle
typ: C
ausfuehrung: ausfuehrlich
reihe: ki-im-wiki
status: final
stand: 2026-10-08
quellen_fachlich:
  - "Huang, Chen, Mishra, Zheng, Yu, Song, Zhou: Large Language Models Cannot Self-Correct Reasoning Yet. ICLR 2024 (arXiv:2310.01798, Erstfassung 2023). https://proceedings.iclr.cc/paper_files/paper/2024/hash/8b4add8b0aa8749d80a34ca5d941c355-Abstract-Conference.html (Seite mit Abstract gelesen 2026-10-08, Venue bestätigt): Selbstkorrektur ohne externe Rückmeldung verbessert Schlussfolgern kaum und verschlechtert Ergebnisse teils"
  - "Kamoi, Zhang, Zhang, Han, Zhang: When Can LLMs Actually Correct Their Own Mistakes? A Critical Survey of Self-Correction of LLMs. TACL 12 (2024), S. 1417-1440. https://aclanthology.org/2024.tacl-1.78/ (Seite gelesen 2026-10-08, Autoren und Venue bestätigt): Selbstkorrektur per Aufforderung funktioniert nur bei besonders geeigneten Aufgaben, bei verlässlicher externer Rückmeldung (z. B. Code-Ausführung) funktioniert sie gut; Engpass ist die Erzeugung der Rückmeldung"
  - "Tie et al.: Can LLMs Correct Themselves? A Benchmark of Self-Correction in LLMs. NeurIPS 2025, Datasets and Benchmarks Track (laut NeurIPS-Verzeichnis, Treffer https://papers.neurips.cc/paper_files/paper/2025/hash/ec07904adc847a45f53dceb44078f8f0-Abstract-Datasets_and_Benchmarks_Track.html in der Suche, Seite selbst nicht geöffnet); arXiv:2510.16062 (v1 2025-10-17, v2 2025-10-22). https://arxiv.org/abs/2510.16062 (Abstract der aktuellen Fassung gelesen 2026-10-08): Selbstkorrektur kann Genauigkeit verbessern, besonders bei komplexem Schlussfolgern; Kombination bringt mehr, kostet Effizienz; Denkmodelle gewinnen wenig; einfache Schritt-für-Schritt-Vorgabe ist konkurrenzfähig"
  - "Zheng et al.: Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena. NeurIPS 2023, Datasets and Benchmarks Track (arXiv:2306.05685). https://papers.nips.cc/paper_files/paper/2023/hash/91f18a1287b398d378ef22505bf41832-Abstract-Datasets_and_Benchmarks.html (Seite gelesen 2026-10-08, Venue bestätigt; Inhalte aus dem arXiv-Abstract): starkes Modell als Richter erreicht über 80 % Übereinstimmung mit menschlichen Präferenzen; benannte Verzerrungen: Position, Ausführlichkeit, Selbstbevorzugung, begrenztes Schlussfolgern"
  - "Kim, Garg, Peng, Garg: Correlated Errors in Large Language Models. ICML 2025, PMLR 267, S. 30038-30066 (arXiv:2506.07962, v1 2025-06-09). https://proceedings.mlr.press/v267/kim25e.html (Seite gelesen 2026-10-08, Venue bestätigt): über 350 Modelle, zwei Leaderboards und eine Bewerbungsvorauswahl; Fehler deutlich korreliert, stärker bei gemeinsamer Architektur oder gemeinsamem Anbieter; auf einem Leaderboard-Datensatz etwa 60 % Übereinstimmung, wenn beide Modelle falsch liegen (Datensatz im Abstract nicht benannt); größere, genauere Modelle stark korreliert auch bei unterschiedlicher Architektur und unterschiedlichem Anbieter"
  - "Panickssery, Bowman, Feng: LLM Evaluators Recognize and Favor Their Own Generations. NeurIPS 2024 (arXiv:2404.13076). https://mlanthology.org/neurips/2024/panickssery2024neurips-llm/ (Seite mit Abstract gelesen 2026-10-08, Venue bestätigt): Modelle erkennen eigene Ausgaben, linearer Zusammenhang zwischen Selbsterkennung und Selbstbevorzugung nach Feinabstimmung, Kontrollexperimente deuten auf einen ursächlichen Zusammenhang"
  - "Chen, Wei, Zhu, Feng, Meng: Do LLM Evaluators Prefer Themselves for a Reason? arXiv:2504.03846 (v3, 2025-12-12; erste Fassung 2025-04-04). https://arxiv.org/abs/2504.03846 (Abstract gelesen 2026-10-08): überprüfbare Aufgaben (Mathematik, Faktenwissen, Code), sieben Modellfamilien; Selbstbevorzugung stärkerer Modelle überwiegend berechtigt (bessere Leistung); schädliche Selbstbevorzugung bleibt, bei stärkeren Modellen größer, wenn sie als Verfasser Fehler machen; Schlussfolgern vor dem Urteil verringert sie"
  - "Roytburg, Bozoukov, Nguyen, Barzdukas, Puig-Hall, Oozeer: Are LLM Evaluators Really Narcissists? Sanity Checking Self-Preference Evaluations. ICML 2026, PMLR 306, S. 105881-105906. https://proceedings.mlr.press/v306/roytburg26a.html (Seite mit Abstract gelesen 2026-10-08; Seitenmetadaten nennen 2026-09-29): nach Abgleich mit einer Basislinie für Bewerterqualität bleiben 51 % der Beispiele früherer Befunde signifikant (89,6 % der Selbstpräferenz-Wahrscheinlichkeitsmasse)"
  - "Eigene Artikel der Reihe: E3 (Zustimmungsneigung), E4 (Erfolgskriterien im Prompt), E6 (Prüfreihenfolge, Grenzen der Zweitprüfung), E7 (Daten-Ampel), A3 (drei Fragen zu jeder Quelle, Abschnitt 4 Quellenarten, Fehlgriff 'Bist du sicher?'), A5 (Tests, geschützte Ausführung), A6 (Wortvergleich), A7 (Vorlagenbibliothek, drei Testfälle); Vorwärtsverweise auf A9, R5, R6"
  - "Beispiel in Abschnitt 2 am 2026-10-08 mit Python ipaddress ausgeführt: /26 hat 64 Adressen, 62 nutzbare, erste nutzbare 192.168.10.1, letzte 192.168.10.62, Broadcast 192.168.10.63; Ausgabe im Text unverändert. Handrechnung (32 minus 26 = 6 Bits, 2 hoch 6 = 64, minus 2 = 62) nachgerechnet. Hinweis auf /31 (Punkt-zu-Punkt) und /32 als Ausnahme aus Fachwissen, ohne Normstelle im Text"
verifikation_offen:
  - "Alle Arbeiten nur über Zusammenfassungen oder Seitenauszüge gelesen, Volltexte nicht geprüft; Zahlen im Text (über 80 %, über 350 Modelle, etwa 60 %, 51 %, rund 90 %) als Größenordnungen formuliert. Die 60 % beziehen sich laut Abstract auf einen Leaderboard-Datensatz und sind nicht verallgemeinert"
  - "Venues: Huang (ICLR 2024), Zheng (NeurIPS 2023 Datasets and Benchmarks), Kim (ICML 2025), Panickssery (NeurIPS 2024), Kamoi (TACL 2024, Autoren bestätigt) und Roytburg (ICML 2026) über die Verlagsseiten bestätigt. Tie (NeurIPS 2025 Datasets and Benchmarks) nur über einen Suchtreffer auf das NeurIPS-Verzeichnis belegt, Seite nicht geöffnet. Chen et al. (arXiv:2504.03846, v3) ohne bestätigten Venue; im Text nur Autoren und Jahr der Erstfassung"
  - "KI-Richter: Aussagen stammen aus Untersuchungen mit damaligen Modellen und Chat-Aufgaben; ob sie für aktuelle Modelle und Prüfaufträge (Fehlerlisten) im gleichen Maß gelten, zeigen die Arbeiten nicht. Die Übertragung auf die Zweitmeinung (Berater für Form, Fakten am Ursprung prüfen) ist im Text als Praxisregel gekennzeichnet"
  - "Selbstbevorzugung: Forschungsstand uneinheitlich (Panickssery 2024 gegenüber Chen 2025 und Roytburg 2026). Die Aussage 'Kontrolle durch das eigene Modell ist nicht unabhängig' ist eine Schlussfolgerung aus der fehlenden Unabhängigkeit und als Praxisregel formuliert, kein Befund der Studien"
  - "Selbstkorrektur: 'Belastbar wird eine Prüfung, wenn etwas von außen dazukommt' stützt sich auf die Übersichtsarbeit (Kamoi) und den Befund von Huang; der Benchmark (Tie) berichtet Verbesserungen durch bestimmte Verfahren, deshalb im Text ohne Pauschalaussage"
  - "Praxisregeln ohne Einzelquelle: Prüftiefe-Stufen, Stichprobe (drei tragende plus zwei weitere, ausdrücklich keine statistische Stichprobe), frische Sitzung, eigenes Urteil nicht mitgeben (abgeleitet aus Zustimmungsneigung in E3), Tests gegen die Aufgabenstellung lesen, Merksatz Fehlersucher statt Beweis"
  - "Vorwärtsverweise auf A9, R5 und R6 beim Anlegen dieser Artikel abgleichen; Abschnitt Kennzeichnung formuliert keine Rechtsaussage"
review_historie:
  - runde: 0
    datum: 2026-10-08
    ergebnis: "Erster Draft in der Zielstimme (Stilblatt und lockeres-lernmaterial) nach Lektüre von A3, E6, A5, A6, A7 und Recherche zu Selbstkorrektur, KI-Richtern, korrelierten Fehlern und Selbstbevorzugung (nur Abstracts). Python-Beispiel ausgeführt. Externe Reviews stehen aus."
  - runde: 1
    datum: 2026-10-08
    ergebnis: "Drei externe Reviews gegen Quellen geprüft (arXiv-Seiten Kim, Chen, Tie; PMLR-Seite Roytburg; Seitenauszug der TACL-Übersicht). Belegt: Kim (Leaderboard-Datensatz, Architektur und Anbieter, größere Modelle korreliert auch bei verschiedenem Anbieter), Chen (Selbstbevorzugung überwiegend berechtigt, schädliche bleibt), Roytburg (51 % signifikant, ICML 2026), Kamoi (externe Rückmeldung begünstigt Selbstkorrektur), Tie (Verbesserungen durch Verfahren). Übernommen: Selbstkorrektur differenziert (Huang, Kamoi, Tie) statt 'funktioniert schlecht'; 80-Prozent-Zahl als Übereinstimmung mit Präferenzen, kein Maß für Faktenprüfung; 60 Prozent als Leaderboard-Datensatz und keine allgemeine Fehlerquote; Selbstbevorzugung als offen dargestellt (Panickssery, Chen, Roytburg) mit Praxisregel; Autoren und Jahr direkt im Text; je Block getrennt Befund und Praxisregel; Merksatz Fehlersucher, kein Beweis; 'ein zweites Modell kann zusätzliche Fehler finden, macht die Prüfung nicht automatisch unabhängig'; IPv4-Konvention abgesichert (klassische Netze, /31 und /32) plus Handrechnung als zweiter Weg; Stichprobe als Heuristik ohne statistische Aussage; Hinweis auf Ursprungsquelle und A3-Quellenarten; Lernstoff nicht automatisch Stufe 2; Prüfvorlage mit 'Grundlage von mir nicht geprüft'; Datenschutz bei Zweitmeinung wie bei jeder KI-Nutzung; Satz zum Ungeprüften neu gefasst; Abschnitt 5 'Programm' statt 'Skript'; Links: erreichbar statt existiert; Stilpunkte (übersehen, prüft, nicht genau hinzusehen); Aufgabe 4 mit vorab notierten Fehlern. Nicht übernommen: Ampel mit drei Zuständen (Emoji-Verbot der Reihe, Protokoll nennt geprüft, Stichprobe und ungeprüft bereits), Trennung quellen_extern und quellen_intern sowie id/text-Struktur und zusätzliche review_historie-Felder (einheitliches YAML aller Artikel), Bündeln der Fehlgriffe (Muster der Reihe, jeder Punkt eigene Falle), Rangfolge-Liste mit fünf Stufen (A3 Abschnitt 4 deckt das ab, im Text verwiesen)."
  - runde: 2
    datum: 2026-10-08
    ergebnis: "Drei weitere externe Reviews gegen Quellen geprüft (Verlagsseiten zu Kamoi, Huang, Kim, Panickssery, Zheng; Suchtreffer NeurIPS-Verzeichnis zu Tie). Belegt: Venues und Kamoi-Autoren; Roytburg-Autorenblock stimmt (Jou Barzdukas, im YAML stehen nur Nachnamen, daher keine Änderung). Übernommen: Praxisregel 'wird belastbarer' statt 'wird belastbar'; Fehlgriff 'Bist du sicher?' mit unabhängigem Prüfmaßstab statt frischer Sitzung als Ersatz; Fehlgriff Selbstbevorzugung ohne 'umstritten'; /31-/32-Formulierung; 'tragende sachliche Aussage'; 'ersetzt die Ursprungsquelle nicht' statt 'ganz unten'; Schritt 1 'möglichst ohne den bisherigen Verlauf, anderes Modell garantiert keine Unabhängigkeit'; 'Der Forschungsstand legt nahe'; Huang 2024 (ICLR); Tie 'komplexem Schlussfolgern'; Chen 'überwiegend berechtigt'; Roytburg 51 Prozent mit Hinweis auf rund 90 Prozent der Selbstbevorzugung; Panickssery mit ursächlichem Zusammenhang laut Kontrollexperimenten; Hinweis, dass die Zheng-Studie keine Fehlerlisten untersucht; Testabdeckung; Tabelle als Konkretisierung der drei Fragen; 'Das kostet dich nichts' gestrichen; Einschränkungen beim Schlussfolgern. Nicht übernommen: Kürzung des Forschungsabschnitts (Typ C ausführlich, Befund und Praxisregel bleiben je Block), Umbenennung 'externe Reviews' (die Reviews stammen von außen und wurden gegen Quellen geprüft), Ampel mit Emojis."
  - runde: 3
    datum: 2026-10-08
    ergebnis: "Abschluss-Selbstcheck: Stil-Sweep (keine Gedankenstriche, kein 'sondern', kein 'man', keine Anbieternamen, keine Sätze über 30 Wörter), YAML maschinell geparst, Python-Beispiel erneut ausgeführt. Gegenprobe 'Was spricht dagegen?' in Abschnitt 2 ergänzt, weil A7 (Abschnitt 5) darauf verweist. Kopfzeile und YAML-Status gemeinsam auf final gesetzt. Freigabe durch David am 2026-10-08. Offen bleiben: Volltexte der zitierten Arbeiten nicht gelesen, Venue von Chen et al. und Seite von Tie et al. nicht bestätigt, Vorwärtsverweise A9, R5, R6."
```
