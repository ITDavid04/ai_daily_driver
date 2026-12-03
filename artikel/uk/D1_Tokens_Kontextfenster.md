# KI-D1 · Токени та контекстне вікно: чому мовні моделі забувають

*Необов’язковий сайдквест · Серія «ШІ у вікі» · Блок «Під капотом», стаття D1 · Тип C (докладно) · Фінальна версія · Станом на 2026 рік*

---

## Про що йдеться

Ти вже годину працюєш із чат-асистентом над звітом про практику. На самому початку ти написав: «Будь ласка, весь час звертайся на “ти” і без маркованих списків». Тим часом відповіді знову приходять із тире на початку рядків, а рішення, ухвалене двадцять повідомлень тому, раптом знову під питанням. Ніхто нічого не видаляв. А проте здається, ніби інструмент забув, про що ви домовилися.

Наприкінці цієї статті ти зможеш пояснити, що таке токен (token) і чому мовні моделі рахують у токенах. Ти знатимеш, що обмежує контекстне вікно (context window), чому довгі розмови дрейфують і чому довгий контекст коштує пам’яті, обчислювального часу й грошей. З цього ти виведеш звички, з якими такі розмови взагалі не зійдуть з рейок.

Передбачається, що ти знаєш E1 (поняття токена), E3 (розмова й контекст) та A2 (цілеспрямовано передавати контекст). З A9 ти знаєш розрахунок пам’яті для локальних моделей, на який спирається розділ 5. З D1 починається блок «Під капотом»: тут ідеться про те, чому працюють методи з треку «Поглиблення».

---

## 1. Що таке токен

Спитай чат-асистента, скільки літер «r» у німецькому слові «Erdbeere» (полуниця). Залежно від моделі ти отримаєш правильну відповідь, а іноді й хибну. Інструмент, який пише цілі звіти, може помилитися в підрахунку в слові з восьми літер. Одна з причин у тому, що він обробляє текст не літера за літерою.

Уяви принтер етикеток у садівничому господарстві, який працює з набором штампів. Для частих слів і частин слів є готові штампи, наприклад німецькі «Tom», «aten», «pflanze». Рідкісні слова принтер складає з менших штампів, у крайньому разі символ за символом. Кожен штамп має номер, і завдання для принтера складається з цих номерів.

Так працює мовна модель. **Токен** — це фрагмент тексту зі сталого запасу, **словника** (vocabulary). Програма, яка розбиває текст на токени й присвоює кожному токену номер, називається **токенізатором** (tokenizer). Ці номери називаються **ідентифікаторами токенів** (token IDs). На початку модель перетворює кожен ідентифікатор токена на вивчений ряд чисел, так званий **ембедінг** (embedding), і далі обчислює вже з цими рядами чисел. Що таке ембедінг, пояснює D2. Відповідаючи, модель токен за токеном передбачає, як текст продовжується (E1), а токенізатор перекладає згенеровані ідентифікатори назад у текст.

Ось як це виглядає в справжнього токенізатора, новішого з двох токенізаторів одного великого постачальника (приклад-довідка в кінці розділу). Вертикальні риски позначають межі між токенами. Слова німецькі, бо саме їх виміряно; переклад: Gewächshaus — теплиця, Erdbeere — полуниця, Tomatenpflanze — кущ помідора:

```text
Gewächshaus      ->  Gew | äch | shaus                    (3 Tokens)
Erdbeere         ->  E | rd | be | ere                    (4 Tokens)
Tomatenpflanze   ->  Tom | aten | pfl | anze              (4 Tokens)
192.168.178.1    ->  192 | . | 168 | . | 178 | . | 1      (7 Tokens)
```

Впадають в око дві речі. Межі не збігаються зі складами: поділ «Gew | äch | shaus» не пропустив би жоден учитель німецької. А в «Erdbeere» обидві «r» лежать у двох різних токенах. Щоб порахувати, модель має знати, як пишуться «rd» та «ere», і складати літери через межі токенів. Написання вона може знати з навчання, але для таких точних завдань на рівні символів працює недостатньо надійно. Тому мовні моделі можуть бути слабшими в завданнях на рівні літер, ніж можна очікувати з огляду на інші їхні вміння.

В одному місці образ кульгає: набір штампів ніхто не впорядковував за мовою чи змістом. Ще до навчання спеціальний метод підрахував, які послідовності символів часто трапляються у великих обсягах тексту, і зробив із них токени. Поширений метод для цього називається **Byte Pair Encoding** (кодування пар байтів). В обробці мови він утвердився завдяки праці 2016 року про машинний переклад. Він крок за кроком об’єднує найчастіші сусідні пари в нові складники. Часті послідовності символів через таке повторюване об’єднання стають більшими токенами. Рідкісніші слова токенізатор і далі складає з менших складників.

Звідси випливає, що різні моделі рахують по-різному. Старіший токенізатор того самого постачальника розбиває «Gewächshaus» на «G | ew | äch | sh | aus», тобто на п’ять токенів замість трьох, а «Tomatenpflanze» — на шість замість чотирьох. Обидва поділи правильні, вони просто з різних наборів штампів. Отже, кількість токенів завжди дійсна для певного токенізатора.

### Німецька може потребувати більше токенів

Для англійської один великий постачальник як практичне правило вказує, що токен відповідає приблизно чотирьом символам або трьом чвертям слова. Він сам додає, що в інших мовах співвідношення інші. Власний тест із реченням і його перекладом показує, наскільки великою може бути різниця:

| Речення | Новіший токенізатор | Старіший токенізатор |
| --- | --- | --- |
| «Die Gärtnerei liefert jeden Morgen frische Tomatenpflanzen an die Wochenmärkte in der Umgebung.» (Садівниче господарство щоранку постачає свіжу розсаду помідорів на тижневі ринки околиць.) | 23 токени | 30 токенів |
| «The nursery delivers fresh tomato plants to the weekly markets in the area every morning.» (те саме англійською) | 16 токенів | 16 токенів |

У цій парі речень німецька потребує помітно більше токенів. Це приклад, а не статистика для всіх текстів і токенізаторів. Дослідження 2023 року систематично виміряло це для багатьох мов: той самий зміст залежно від мови потребував аж у 15 разів більше токенів. Автори називають три наслідки, які ти знайдеш у наступних розділах: вищі витрати, довший час відповіді й менше місця в контексті. Де саме опиняється німецька, залежить від токенізатора. Те саме стосується й української з її кирилицею: перш ніж робити висновки, порахуй сам (вправа 2).

> **Приклад-довідка, станом на 14.10.2026: токенізатори цього розділу.** Підраховано токенізаторами o200k_base (новіший) і cl100k_base (старіший) від OpenAI за допомогою програмного пакета gpt-tokenizer 4.0.0. Публічні лічильники токенів пропонують кілька постачальників. Для тих самих слів вони показують різні розбиття залежно від моделі.

---

## 2. Контекстне вікно: стіл для пересаджування

Ти стоїш біля столу для пересаджування. Усе, з чим ти зараз працюєш, має лежати на стільниці: доручення, горщики, земля, етикетка. Чого немає на столі, ти використати не можеш, навіть якщо воно десь стоїть на складі. І стільниця має сталий розмір.

У мовній моделі ця стільниця називається **контекстним вікном**: найбільша кількість токенів, яку модель може одночасно врахувати за один виклик. На столі в чат-асистента лежить значно більше, ніж твоє останнє повідомлення:

- **Інструкції постачальника або оператора**, яких ти здебільшого навіть не бачиш.
- **Твої постійні інструкції** та вимоги проєкту (A2, A7).
- **Попередня історія розмови**, тобто твої повідомлення й відповіді.
- **Переданий матеріал**: файли, зображення, результати пошуку, результати роботи інструментів.
- **Відповідь, яка саме зараз створюється.** Кожен новий згенерований токен теж займає місце.

Останній пункт часто не помічають. Документація одного великого постачальника прямо зараховує згенеровану відповідь до контекстного вікна, а в моделей із кроками міркування — і ці кроки (D7). Якщо ти заповнюєш майже повне вікно матеріалом, для відповіді лишається мало місця. Крім того, багато моделей мають окрему верхню межу довжини відповіді.

Розмір вікна вказують у токенах, і він залежить від моделі. Він коливається від порівняно малих вікон до мільйонів. Один виробник навіть указує для однієї зі своїх моделей десять мільйонів токенів. Це рекламована верхня межа моделі, і окремі сервіси можуть пропонувати менше. Точні значення постійно змінюються, принцип лишається. Скільки це тексту, залежить від токенізатора та мови (розділ 1). Контекстне вікно — це не те саме, що знання з навчання (E1): навчання сформувало ваги (weights), а контекстне вікно — це робоча зона для цього одного запиту. Один постачальник у своїй документації описує його як своєрідну робочу пам’ять.

Де образ не підходить: за справжнім столом ти однаково добре бачиш усе. Мовна модель використовує не кожне місце вікна однаково надійно. Докладніше про це в розділі 4.

---

## 3. Чому моделі «забувають»

Уяви помічника, який щоранку починає заново й нічого не пам’ятає з учорашнього дня. Щоб він однаково міг працювати далі, хтось перед початком роботи кладе йому на стіл усі нотатки: що вчора обговорили, що зроблено, чого бракує. Помічник рівно настільки добрий, наскільки добрі нотатки на столі.

Так працює розмова з чат-асистентом. Мовна модель між двома викликами не має власної пам’яті про розмову. Щоб вона могла продовжити, програмне забезпечення має з кожним новим повідомленням знову надавати потрібний контекст. У простому випадку воно надсилає моделі попередню історію разом із твоїм новим повідомленням. Документація одного постачальника описує для його інтерфейсу (API) саме це: кожен раунд містить попередню розмову плюс нове повідомлення. Отже, «пам’ять» у розмові — це текст, який надсилається разом із запитом.

Поки стіл достатньо великий, усе гаразд. Але колись історія стає довшою за контекстне вікно. Тоді щось має статися, і що саме, вирішує програмне забезпечення навколо моделі:

- **Старіші частини випадають.** Чат-інтерфейси можуть за принципом «хто перший прийшов, той перший іде» відрізати початок розмови. Твоєї вимоги з першого повідомлення тоді вже немає на столі.
- **Старіші частини підсумовуються.** Деякі системи замінюють ранню історію підсумком. Це заощаджує місце, але коштує подробиць, а помилки в підсумку переходять далі (E3).
- **З’являється повідомлення про помилку.** Хто звертається до моделі напряму через інтерфейс (P2), за надто довгого введення залежно від постачальника отримує помилку замість відповіді.

Цим частково пояснюється сцена з початку. Якщо твоя вимога «без маркованих списків» випала з вікна, модель не може її виконати. Під час останнього виклику її просто вже не було на столі.

Межа цього образу: функції пам’яті (memory) та постійні інструкції (E3, A2) діють як записка, яку щоранку знову кладуть зверху. Вони теж потрапляють у контекстне вікно й займають там місце. Це форма контексту, якою для тебе керує програмне забезпечення, а не пам’ять у моделі.

---

## 4. Чому довгі розмови дрейфують

Іноді твоя вимога ще лежить на столі, а розмова однаково дрейфує. Окрім випадання, для цього є інші причини.

**Позиція має значення.** Дослідження «Lost in the Middle» («Загублене посередині») ти знаєш з E3. Інформацію на початку й наприкінці довгих вхідних даних там використовували краще, ніж ту, що посередині. Вимога з твого першого повідомлення при цьому лишається близько до початку, бо нові повідомлення додаються в кінець. Посередині радше опиняються речі, які ви з’ясували по ходу, як-от рішення двадцятиповідомленнєвої давності зі сцени на початку. Дослідження показує, що позиція може впливати на надійність. Наскільки сильно, залежить від моделі.

**Більше тексту — менше надійності.** Технічний звіт 2025 року перевірив 18 моделей на простих завданнях із вхідними даними різної довжини. Зі зростанням довжини результати ставали менш надійними, навіть коли завдання лишалося так само простим. Звіт походить від постачальника пошукових технологій для застосунків ШІ, який має комерційний інтерес до цієї теми. Він має назву **Context Rot** («гниття контексту»), і цей термін використовує також документація одного постачальника моделей: поступове зниження точності й пригадування що більше токенів у контексті. Це назва з практики, а не стандартизоване фахове визначення. Цей ефект залежить від загальної довжини, тому може зачепити й вимоги з початку.

**Ранні припущення закріплюються.** Дослідження, опубліковане 2026 року на великій фаховій конференції, порівняло 15 моделей. Кожне завдання ставили один раз в одному повному повідомленні, а один раз розподіленим на кілька повідомлень. Розмови були змодельовані, дані завдання надходили поступово. У змодельованих розмовах усі моделі показали гірші результати, у середньому на 39 відсотків. Здатність при цьому знизилася лише трохи, а надійність — помітно. Як причину автори описують те, що моделі рано роблять припущення, поспіхом дають розв’язок і потім надто сильно спираються на цю власну ранню відповідь.

Це збігається з механізмом, який ти знаєш з розділу 3. Відповіді моделі з наступного раунду самі лежать на столі. Помилка у відповіді три з раунду чотири є частиною контексту й може забарвити все подальше. В A7 ти познайомився з дослідженням, у якому контекст, виведений з попередніх розмов, у трьох із п’яти моделей помітно підвищив схильність погоджуватися.

**Стіл заповнюється дрібницями.** Кожна відкинута ідея, кожна виправлена версія і кожен обхідний шлях лишаються в історії. Релевантне лежить серед дедалі більшої кількості застарілого. Це «уривок замість цілої теки» з A2, тільки цього разу тека росте сама.

---

## 5. Чому контекст коштує пам’яті й обчислювального часу

Повернімося до столу для пересаджування. Для кожної нової етикетки помічникові, власне, довелося б перечитувати всі нотатки з самого початку. Це довго. Тож під час першого читання він пише до кожної записки коротку позначку на полях, а для наступної етикетки дивиться вже тільки на позначки. Це заощаджує час, але позначки займають місце, і для кожної нової записки додається ще одна.

Мовна модель робить так само. Під час зчитування вона обчислює для кожного токена проміжні результати, які знову знадобляться їй для генерування кожного наступного токена. Щоб не обчислювати їх щоразу заново, вона кладе їх у **проміжне сховище**. У технічних текстах воно називається **KV-кешем** (KV cache), за двома видами проміжних значень — ключами й значеннями (англійською keys і values). Ці поняття пояснює D3.

В A9 ти вже розрахував це проміжне сховище для тамтешньої моделі-прикладу: 57 344 байти на токен, тобто близько 1,75 ГіБ для 32 768 токенів. Інші моделі отримують інші значення, бо в розрахунок входять шари, голови, розмір голови й формат зберігання. Технічна фахова стаття одного виробника відеокарт описує формулу за цим і зазначає, що потреба росте лінійно з довжиною вхідних даних. Удвічі більше тексту — удвічі більше позначок на полях. Ця пам’ять додається до ваг моделі, і це стосується як дата-центру, так і твого комп’ютера.

Обчислення коштують ще трохи дорожче. Під час зчитування модель зіставляє кожен токен з усіма попередніми токенами. Для цього обчислення, механізму самоуваги (self-attention), оригінальна праця про нині поширену архітектуру вказує обсяг роботи на шар як квадрат довжини. Якщо подвоїш вхідні дані, ця частина роботи зросте приблизно вчетверо. Як виникають ці зв’язки, розглядає D3.

Відмінність від образу: позначки на полях у помічника — це короткі ключові слова. Проміжне сховище натомість складається з чисел, причому з цілого ряду для кожного токена в кожному шарі. Воно заощаджує обчислення, але не підсумовує зміст. Спершу воно допомагає під час генерування однієї відповіді. Чи використовуються проміжні значення повторно й між окремими викликами, залежить від програмного забезпечення.

---

## 6. Чому токени коштують грошей

Якщо ти використовуєш модель через інтерфейс (P2), постачальник здебільшого виставляє рахунок за токени. Ціни зазвичай вказують за мільйон токенів, окремо для вхідних і вихідних. У прайс-листі з прикладу-довідки вихід дорожчий за вхід, але точне співвідношення залежить від постачальника й моделі.

Тепер у гру вступає розділ 3. Оскільки вся історія в кожному раунді надсилається заново, ти щоразу знову платиш за неї як за вхідні дані. Невелика програма на Python розраховує розмову з 20 раундів. Припустимо 500 токенів інструкцій, 200 токенів на запитання і 400 токенів на відповідь. Кожен раунд містить повну попередню історію, кешування промптів (prompt caching) не використовується. Ціни відповідають моделі з прикладу-довідки в кінці розділу (назви змінних у коді німецькою: frage — запитання, antwort — відповідь, runden — раунди, eingabe — вхід, ausgabe — вихід, kosten — вартість):

```python
system, frage, antwort, runden = 500, 200, 400, 20
eingabe_gesamt = 0
for runde in range(1, runden + 1):
    eingabe = system + (runde - 1) * (frage + antwort) + frage
    eingabe_gesamt += eingabe
    if runde in (1, 10, 20):
        print("Раунд", runde, "->", eingabe, "токенів на вході")
ausgabe_gesamt = runden * antwort
print("Вхід усього:", eingabe_gesamt, "токенів")
print("Вихід усього:", ausgabe_gesamt, "токенів")
preis_ein, preis_aus = 2.00, 10.00   # доларів за 1 мільйон токенів
kosten = eingabe_gesamt / 1e6 * preis_ein + ausgabe_gesamt / 1e6 * preis_aus
print("Вартість:", round(kosten, 2), "доларів")
```

```text
Раунд 1 -> 700 токенів на вході
Раунд 10 -> 6100 токенів на вході
Раунд 20 -> 12100 токенів на вході
Вхід усього: 128000 токенів
Вихід усього: 8000 токенів
Вартість: 0.34 доларів
```

Нового тексту в цій розмові написано лише 12 500 токенів: інструкції, 20 запитань і 20 відповідей. Як вхід оплачено 128 000 токенів, тобто понад удесятеро більше, ніж нового тексту. Вихід додається ще за власною ціною. Вхід останнього раунду в сімнадцять разів довший за вхід першого. У цьому прикладі це близько 34 центів США, але важить закономірність: загальна кількість росте з кожним раундом дедалі швидше, бо історія щоразу їде разом із запитом.

Постачальники можуть пом’якшувати це за допомогою **кешування промптів** (prompt caching). Тоді незмінна початкова частина вхідних даних зберігається в проміжному сховищі, якщо виконано умови відповідного методу, наприклад точно однаковий початок і обмежений час життя. За пізнішого влучання ця частина оплачується дешевше. Це знижує витрати, але нічого не змінює щодо місця. Токени з кешу займають контекстне вікно так само.

А якщо ти користуєшся підпискою, а не інтерфейсом? Тоді ти платиш не за токени, але й підписки мають ліміти використання. Як їх розраховують, кожен постачальник визначає сам. Те, що довгі розмови з великими файлами спричиняють більше обчислень, ніж короткі, діє в будь-якому разі (розділ 5).

> **Приклад-довідка, станом на 14.10.2026: ціни й вікна одного постачальника.** Anthropic для Claude Sonnet 5.5 вказує за мільйон токенів 2 долари за вхід і 10 доларів за вихід. Вхід із проміжного сховища коштує 0,10 долара, контекстне вікно охоплює 1 мільйон токенів за стандартною ціною. Вікно на десять мільйонів із розділу 2 Meta вказує для Llama 4 Scout як верхню межу моделі. Ціни, моделі й розміри вікон часто змінюються. Перед розрахунком зазирни в актуальний прайс-лист.

---

## 7. Що з цього робити

З розділів 1–6 випливає кілька звичок. Деякі ти вже знаєш з E3 та A2, тепер знаєш, чому вони діють.

**Нова тема — нова розмова.** Нова розмова має порожній стіл. Візьми з собою те, що потрібно, у вигляді короткого, самостійно перевіреного підсумку (E3, A2).

**Важливе — на початок або в кінець.** Вимоги, які мають діяти весь час, належать на початок або в постійні інструкції. Якщо рішення, ухвалене по ходу, згодом знову стає важливим, коротко повтори його безпосередньо перед запитанням. Посередині довгої історії таке часто враховується менш надійно (розділ 4).

**Питати повністю, а не частинами.** Якщо ти вже знаєш завдання, дай його одним повідомленням з усіма даними. Це зменшує ризик, що ранні припущення закріпляться (розділ 4, A2).

**Не лишати хибне.** Помилка в історії діє далі. Якщо відповідь спирається на хибне уявлення, перезапуск із виправленим стартовим контекстом часто кращий за третє виправлення. Конкретно: відкрити нову розмову, вставити виправлений підсумок і актуальне запитання. Деякі інструменти також дозволяють відредагувати попереднє повідомлення й почати звідти заново.

**Уривок замість цілої теки.** Кожна сторінка матеріалу займає місце, коштує обчислювального часу, а за оплати за токени — і грошей (A2, розділи 5 і 6).

**Обмежувати вивід, де це доречно.** Відповідь із п’яти речень займає менше місця й швидша, ніж відповідь на п’ять сторінок. Для огляду часто вистачає кількох рядків.

**Рахувати, а не вгадувати.** Багато постачальників надають лічильники токенів, а через інтерфейс витрата вказана в кожній відповіді. Погляд на неї швидше за будь-яке практичне правило покаже тобі, наскільки повний стіл.

---

## Типові помилки

- **«Модель пам’ятає нашу розмову».** Вона щоразу отримує історію заново, і лише доти, доки та вміщається у вікно (розділ 3).
- **«Велике контекстне вікно розв’язує проблему».** Більше місця запобігає випаданню, але не зниженню точності за довгого контексту (розділ 4).
- **Ототожнювати токен зі словом чи складом.** Токени — статистичні складники, і кожен токенізатор ріже по-своєму (розділ 1).
- **Переносити англійське практичне правило на інші мови.** Німецька може потребувати помітно більше токенів, ніж англійська (розділ 1).
- **Забувати про відповідь, рахуючи місце.** Вихід і кроки міркування теж займають контекстне вікно (розділ 2).
- **Дивитися в інтерфейсах лише на ціну за токен.** Довгі розмови щоразу знову надсилають історію, обсяг росте з кожним раундом (розділ 6).
- **Очікувати від моделі надійного підрахунку літер.** Текст обробляється в токенах, а не літера за літерою. Для точних завдань на підрахунок надійніша невелика програма, а A5 показує, як перевіряти такий код.

---

## Спробуй сам

1. Відкрий публічний лічильник токенів одного з постачальників і введи «Gewächshaus», «Erdbeere» та назву свого міста. Запиши, скільки токенів потребує кожне слово і де проходять межі. Порівняй із розділом 1. Яке з твоїх слів розпадається найсильніше?
2. Візьми абзац зі свого тексту та його переклад англійською, зроблений тобою або інструментом. Порахуй обидва в тому самому лічильнику. Запиши співвідношення. Якщо хочеш, додай третю мову, наприклад українську або німецьку.
3. У програмі з розділу 6 спершу зміни лише кількість раундів із 20 на 40 і запиши загальний вхід. Потім поверни 20 раундів і зміни лише довжину відповіді з 400 на 100 токенів. Що сильніше змінює суму і чому?
4. Проведи з чат-асистентом розмову щонайменше з 15 повідомлень на тему на твій вибір. У першому повідомленні дай чітку вимогу щодо формату, наприклад «Завжди відповідай щонайбільше трьома реченнями». Запиши, чи і з якого повідомлення вимога слабшає. Цілком можливо, що її дотримуватимуться весь час, і одне порушення ще не доводить, що контекстне вікно було повне. Потім постав те саме останнє запитання в новій розмові з коротким підсумком і вимогою на початку. Порівняй обидві відповіді.
5. Зафіксуй результат вправи 4 трьома реченнями: що ти спостеріг, які пояснення з розділу 3 або 4 можуть підходити і що ти хотів би надалі спробувати інакше.

Наприкінці в тебе будуть власні підрахунки токенів, спостереження за поведінкою твого інструмента в довгих розмовах і невеликий розрахунок, яким ти заздалегідь оцінюватимеш витрати через інтерфейс.

---

## Підсумок

Мовна модель обробляє текст у токенах, і все, що вона має використати для відповіді, повинно одночасно вміститися в контекстне вікно, включно з самою відповіддю. Власної пам’яті про розмову вона не має, тому історію щоразу надають заново, доки старіші частини не випадуть або не будуть підсумовані. Те, що щось є у вікні, ще не означає, що воно надійно використовується, а довгий контекст коштує пам’яті, обчислювального часу й грошей. Для тебе це означає: короткі, охайні розмови, важливе — на початок, перезапуск замість безкінечних виправлень. Далі в D2 йдеться про ембедінги — ряди чисел, на які модель перетворює кожен токен, і про те, чому вони є основою для пошуку та RAG.

```yaml
dokument: ki-d1-tokens-und-kontextfenster
typ: C
ausfuehrung: ausfuehrlich
reihe: ki-im-wiki
block: dahinter
status: final
stand: 2026-10-14
quellen_fachlich:
  - "Eigene Tokenzählung am 2026-10-14 mit dem npm-Paket gpt-tokenizer 4.0.0 (Tokenizer o200k_base und cl100k_base, Vokabular im Paket enthalten). o200k_base: Gewächshaus 3 (Gew|äch|shaus), Erdbeere 4 (E|rd|be|ere), Tomatenpflanze 4 (Tom|aten|pfl|anze), 192.168.178.1 7; cl100k_base: Gewächshaus 5 (G|ew|äch|sh|aus), Erdbeere 4, Tomatenpflanze 6 (Tom|aten|p|fl|an|ze). Satzpaar DE/EN: o200k 23/16, cl100k 30/16"
  - "OpenAI Help Center: What are tokens and how to count them. https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them (Zugriff 2026-10-14): Englisch etwa 4 Zeichen bzw. drei Viertel Wort pro Token, Schätzwerte; andere Sprachen haben andere Verhältnisse; Kontextfenster begrenzt Tokens pro Anfrage, zusätzlich eigene Ausgabegrenze"
  - "Petrov, La Malfa, Torr, Bibi: Language Model Tokenizers Introduce Unfairness Between Languages. NeurIPS 2023, arXiv:2305.15425. https://arxiv.org/abs/2305.15425 (Zugriff 2026-10-14): Tokenisierungslänge desselben Inhalts unterscheidet sich je nach Sprache bis zum 15-Fachen; Folgen für Kosten, Verarbeitungszeit und Menge an Kontext"
  - "Anthropic Docs: Context windows. https://platform.claude.com/docs/en/build-with-claude/context-windows (Zugriff 2026-10-14): Kontextfenster umfasst allen Text inkl. der Antwort selbst und der Denkschritte; Arbeitsgedächtnis, verschieden vom Trainingskorpus; jede Runde enthält den gesamten bisherigen Verlauf; Chat-Oberflächen können nach 'first in, first out' verwalten; zu lange Eingabe über die API ergibt Fehler; Compaction fasst frühere Teile zusammen; 'context rot': Genauigkeit und Erinnerung lassen mit wachsender Tokenzahl nach; zwischengespeicherte Präfixe belegen weiterhin das Kontextfenster"
  - "Liu, Lin, Hewitt, Paranjape, Bevilacqua, Petroni, Liang: Lost in the Middle: How Language Models Use Long Contexts. TACL 12 (2024), S. 157-173, DOI 10.1162/tacl_a_00638 (Zugriff 2026-10-14): Leistung oft am höchsten bei relevanter Information am Anfang oder Ende, deutlich schlechter in der Mitte langer Kontexte, auch bei Langkontext-Modellen"
  - "Hong, Troynikov, Huber (Chroma): Context Rot: How Increasing Input Tokens Impacts LLM Performance (2025-07-14). https://www.trychroma.com/research/context-rot (Zugriff 2026-10-14): 18 Modelle, Leistung mit wachsender Eingabelänge zunehmend unzuverlässig, auch bei einfachen Aufgaben; Anbieter mit geschäftlichem Interesse; Bewertung teils durch Sprachmodell als Richter"
  - "Laban, Hayashi, Zhou, Neville: LLMs Get Lost In Multi-Turn Conversation. ICLR 2026 (Oral), https://iclr.cc/virtual/2026/oral/10009147; zuvor arXiv:2505.06120 (2025-05-09), https://arxiv.org/abs/2505.06120 (Zugriff jeweils 2026-10-14): großangelegte Simulationsexperimente mit schrittweise nachgereichten Aufgabenangaben; 15 Modelle, mehrrundige Aufgaben im Mittel 39 % schlechter als einrundige über sechs Aufgabentypen; geringer Verlust an Fähigkeit, deutlicher Anstieg der Unzuverlässigkeit; frühe Annahmen und vorschnelle Lösungen, auf die sich Modelle danach zu stark stützen"
  - "NVIDIA Developer Blog: Mastering LLM Techniques: Inference Optimization. https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/ (Zugriff 2026-10-14): Formel KV-Cache pro Token = 2 × Schichten × (Köpfe × Kopfgröße) × Bytes; Bedarf wächst linear mit Batchgröße und Sequenzlänge; Prefill verarbeitet Eingabe parallel, Decode erzeugt Tokens einzeln und ist speichergebunden"
  - "Sennrich, Haddow, Birch: Neural Machine Translation of Rare Words with Subword Units. ACL 2016, S. 1715-1725. https://aclanthology.org/P16-1162/ (Zugriff 2026-10-14): Metadaten gelesen; Teilwort-Tokenisierung mit Byte Pair Encoding für seltene Wörter, laut ACL-Würdigung (Test of Time Award 2026) heute Standard-Tokenisierung vieler großer Sprachmodelle. Abstract selbst nicht auf der Seite, Beschreibung im Text bewusst vereinfacht"
  - "Meta AI Blog: The Llama 4 herd (2025-04-05). https://ai.meta.com/blog/llama-4-multimodal-intelligence/ (Zugriff 2026-10-14): Llama 4 Scout mit Kontextfenster von 10 Millionen Tokens (Herstellerangabe)"
  - "Vaswani et al.: Attention Is All You Need (2017), arXiv:1706.03762, Tabelle 1. https://arxiv.org/html/1706.03762v7 (Zugriff 2026-10-14): Komplexität pro Schicht Self-Attention O(n²·d), n = Sequenzlänge; Umwandlung der Tokens in gelernte Embeddings vor der Verarbeitung"
  - "Anthropic Docs: Pricing. https://platform.claude.com/docs/en/about-claude/pricing (Zugriff 2026-10-14): Claude Sonnet 5.5 Eingabe 2 $/MTok, Cache-Lesen 0,10 $/MTok, Ausgabe 10 $/MTok, 1M Kontext zum Standardpreis; Ausgabe bei allen gelisteten Modellen das Fünffache der Eingabe, auch bei Claude Haiku 5.5 über 100.000 Tokens (0,50 $ Eingabe, 2,50 $ Ausgabe)"
  - "Anthropic Docs: Prompt caching. https://platform.claude.com/docs/en/build-with-claude/prompt-caching (Zugriff 2026-10-14): Cache-Lesen 0,1-fach des Eingabepreises (modellabhängige Ausnahmen), Standard-Lebensdauer 5 Minuten, Treffer nur bei identischem Präfix"
  - "Eigene Artikel der Reihe: E1 (Token, Training und Inferenz), E3 (Kontext, Kontextfenster, Lost in the Middle, Memory), A2 (Kontext-Paket, Auszug statt Aktenordner, Gespräch pflegen), A5 (Code prüfen), A7 (aus früheren Gesprächen abgeleiteter Kontext erhöhte Zustimmungsneigung bei drei von fünf Modellen), A9 (Zwischenspeicher 57.344 Byte pro Token, 1,75 GiB bei 32.768 Token); Vorwärtsverweise auf D2, D3, D7, P2"
  - "Rechnung in Abschnitt 6 am 2026-10-14 mit Python ausgeführt: 20 Runden, 500/200/400 Token: Eingabe Runde 1 700, Runde 10 6.100, Runde 20 12.100, gesamt 128.000; Ausgabe 8.000; 0,34 $ bei 2 $ und 10 $ pro Million; neuer Text 12.500 Token"
verifikation_offen:
  - "Tokenzählungen gelten nur für die zwei genannten Tokenizer; andere Anbieter zählen anders. Satzpaar ist eine Einzelmessung mit eigener Übersetzung, keine Statistik; die Aussage zum Aufschlag für Deutsch stützt sich auf diese Messung und die Petrov-Studie, deren deutsche Einzelwerte (Repo-CSV) nicht gelesen wurden"
  - "Aussage zu Buchstabenzählen ('Erdbeere') ist eine Erklärung aus der Tokenisierung, keine gemessene Fehlerquote; im Text vorsichtig formuliert ('je nach Modell', 'oft schwächer')"
  - "Spanne der Fenstergrößen: A9-Beispielmodell (32.768), Anthropic (1M), Meta Llama 4 Scout (10M, Herstellerangabe als Obergrenze des Modells, Angebote einzelner Dienste nicht geprüft); untere Grenze im Text bewusst ohne Zahl ('vergleichsweise kleine Fenster')"
  - "Verhalten bei vollem Fenster (Abschneiden, Zusammenfassen, Fehler) aus der Dokumentation eines Anbieters; andere Chat-Oberflächen nicht geprüft, im Text als 'kann' und 'je nach Anbieter' formuliert"
  - "NVIDIA-Formel nutzt die Zahl der Köpfe; bei gruppierten Schlüssel-Wert-Köpfen (A9-Beispiel) stehen dort die KV-Köpfe. Rechenaufwand quadratisch gilt für die Self-Attention pro Schicht laut Originalarbeit; 'grob auf das Vierfache' bezieht sich nur auf diesen Teil, nicht auf die gesamte Rechenzeit"
  - "Preisangabe 'Ausgabe das Fünffache der Eingabe' an der Anthropic-Preisliste geprüft (alle gelisteten Modelle); eine weitere Preisliste eines zweiten Anbieters wurde abgerufen, ließ sich aber nicht unabhängig bestätigen und wird nicht zitiert"
  - "Tipp 'frühere Nachricht bearbeiten' ist allgemein formuliert ('manche Werkzeuge'), einzelne Produkte nicht geprüft"
  - "A9-Pflegehinweis: In A9 steht die Zwischenspeicher-Formel unter verifikation_offen als 'nicht wörtlich belegt'. Der NVIDIA-Blog nennt sie wörtlich (Zugriff 2026-10-14). Kann in A9 nachgetragen werden, Entscheidung bei David"
review_historie:
  - runde: 0
    datum: 2026-10-14
    ergebnis: "Erster Draft in der Zielstimme (Stilblatt und lockeres-lernmaterial). Tokenzählungen mit echtem Tokenizer gemessen, Kostenrechnung per Python ausgeführt, Studien und Anbieterdokumentation an der Quelle gelesen. Abgrenzung: E3 und A2 liefern die Praxis, D1 das Warum."
  - runde: 1
    datum: 2026-10-14
    ergebnis: "Eigene Reviews (Fach und Stil): drei Verneinungs-Gegensätze aufgelöst, zwei lange Sätze geteilt, A7-Verweis auf den tatsächlichen Befund eingeengt (drei von fünf Modellen, abgeleiteter Kontext), Buchstabenebene und Preisvergleich vorsichtiger bzw. konkret formuliert. Code aus dem Artikel erneut ausgeführt, Ausgabe identisch. Beim Gegenlesen korrigiert: 'Erdbeere' enthält zwei r, nicht drei (per Python gezählt); unbelegte Einordnung von Deutsch im Sprachvergleich durch Verweis auf den eigenen Test ersetzt."
  - runde: 2
    datum: 2026-10-14
    ergebnis: "Drei externe Reviews, Behauptungen gegengeprüft. Übernommen: Token-IDs werden vor der Verarbeitung zu Embeddings (Vorbereitung D2), Buchstaben-Erklärung entschärft; 'kein eigenes Gesprächsgedächtnis' statt 'behält nichts'; Fenstergrößen bis in den Millionenbereich (Meta nennt 10 Mio. für Llama 4 Scout); Mehrrunden-Studie inzwischen ICLR 2026, simulierte Gespräche benannt; Kostenrechnung ohne Caching und mit vollständigem Verlauf gekennzeichnet; Tokenizer-Box in Abschnitt 1, Preisbox ans Ende von Abschnitt 6; Überschrift 'Deutsch kann mehr Tokens brauchen'; Übungen 3 bis 5 entflochten und vorsichtiger ausgewertet; Fazit gekürzt; BPE-Quelle ergänzt. Nicht übernommen: Haiku-5.5-Preise als Gegenbeispiel zum Preisverhältnis (nicht bestätigt, Reviewer mischte zwei Preisstufen; Text trotzdem an die Beispielbox gebunden), Größenvergleich KV-Cache mit Foto (neues, unbelegtes Bild), Tokenizer-Namen im Fließtext (Stilregel: Produktnamen nur in Beispielboxen, stattdessen eigene Box in Abschnitt 1)."
  - runde: 3
    datum: 2026-10-14
    ergebnis: "Drei Re-Reviews. Übernommen: Abschnitt 4 trennt Positionseffekt (Lost in the Middle, betrifft eher zwischendurch Geklärtes, da neue Nachrichten hinten angehängt werden) und Längeneffekt (Context Rot); Abschnitt 7 entsprechend abgeschwächt; BPE-Satz präzisiert; Fenstergrößen ohne unbelegte Untergrenze, Scout als Modellobergrenze; KV-Cache gegen Prompt Caching abgegrenzt, Caching an Bedingungen gebunden; Haiku-Satz aus der Box gestrichen (wirkte wie Gegenbeispiel). Haiku- und Scout-Angaben waren in Runde 2 an den Originalquellen bestätigt; ein Reviewer hat seine Haiku-Beanstandung zurückgenommen. Nicht übernommen: Tokenizer-Namen und Konferenzname im Fließtext sowie eigener Quellenabschnitt mit Links (Entscheidung zur Reihe vom 01.10.2026: Typ C ohne Quellenzitate im Fließtext und ohne Linkliste, Quellen im YAML)."
  - runde: 4
    datum: 2026-10-14
    ergebnis: "Freigabe durch David am 2026-10-14 nach Runde 3. Kopfzeile und YAML-Status gemeinsam auf final. Abschluss-Sweep ohne Befund. Offen bleiben die Punkte unter verifikation_offen, darunter der A9-Pflegehinweis zur Zwischenspeicher-Formel."
```
