# KI-D2 · Ембедінги: значення як місце на мапі

*Необов’язковий сайдквест · Серія «ШІ у вікі» · Блок «Під капотом», стаття D2 · Тип C (докладно) · Фінальна версія · Станом на 2026 рік*

---

## Про що йдеться

Ти шукаєш у своїх конспектах «комп’ютер не вмикається». Пошук нічого не знаходить. Хоча потрібний розділ там є, тільки називається він «ноутбук не запускається». Ключові слова не збігаються, і простий пошук за ключовими словами через це може не знайти розділ. Пошук, який враховує подібність за змістом, однаково може знайти це місце.

Це уможливлюють **ембедінги** (embeddings): ряди чисел, які зберігають значення так, що подібне лежить близько одне від одного. Наприкінці цієї статті ти зможеш пояснити, що таке ембедінг і як виміряти близькість між двома ембедінгами. Ти знатимеш, де ембедінги сидять у мовній моделі і як із ними працює семантичний пошук. І ти знатимеш місця, де близькість вводить в оману.

Передбачається, що ти знаєш D1, передусім ідентифікатори токенів із розділу 1. Корисні A3 (пошук із перевіркою джерел) та E7 (захист даних). Python потрібен лише тоді, коли хочеш сам запускати приклади.

---

## 1. Мапа для рослин

У садівничому господарстві на стіні висить мапа. Праворуч — від тіні до повного сонця, вгору — від сухого до вологого. Кожна рослина має там своє місце. Помідор і огірок стоять поруч угорі праворуч: багато сонця, багато води. Папороть стоїть угорі ліворуч у вологій тіні, кактус унизу праворуч на сухому сонці. Хто шукає рослину для певного місця, просто дивиться в потрібний кут.

Приблизно так можна уявити **ембедінг**. Це список чисел, **вектор** (vector), який призначає фрагменту тексту місце в просторі. Числа вивчені, і залежно від мети навчання там близько лежать слова чи тексти, які модель навчилася вважати подібними. Кількість чисел називається **розмірністю** (dimension). Мапа рослин має два виміри: світло й воду.

Де образ не підходить: справжні ембедінги мають замість двох вимірів сотні або тисячі. Ніхто не називав і не визначав ці осі. Вони виникають під час навчання, і окрема вісь, як правило, не означає нічого, що можна було б так чисто назвати, як «світло». Значення криється у взаємодії всіх чисел.

---

## 2. Як виміряти близькість

На мапі ти одним поглядом бачиш, що близько. Програмі для цього потрібен розрахунок, і способів є кілька. Дуже поширена **косинусна подібність** (cosine similarity). Вона порівнює напрям двох векторів, їхня довжина ролі не грає. Уяви для цього центр мапи як нульову точку, від якої до кожної рослини йде стрілка. Вимірюється кут між двома стрілками, а не відстань між двома рослинами.

- **1** означає: точно той самий напрям, навіть якщо стрілки різної довжини.
- **0** означає: стрілки стоять під прямим кутом.
- **−1** означає: точно протилежний напрям.

Що ці значення означають за змістом, залежить від моделі. 0 не означає автоматично, що дві речі не мають нічого спільного, а від’ємне значення ще не робить два слова протилежностями.

Невелика програма на Python розраховує це для мапи рослин. Значення вигадані. Кожна координата лежить між −1 і +1. Для світла шкала йде від тіні до повного сонця, для води — від сухого до вологого. Значення 0 щоразу означає «середнє»:

```python
from math import sqrt

def kosinus(a, b):
    skalar = sum(x * y for x, y in zip(a, b))
    laenge_a = sqrt(sum(x * x for x in a))
    laenge_b = sqrt(sum(y * y for y in b))
    return skalar / (laenge_a * laenge_b)

# (світло, вода) від -1 (тінь, сухо) до +1 (повне сонце, волого), вигадано
roslyny = {
    "Помідор": (0.8, 0.5),
    "Огірок":  (0.7, 0.7),
    "Папороть": (-0.7, 0.6),
    "Кактус": (0.9, -0.8),
}

for name in ("Огірок", "Папороть", "Кактус"):
    print("Помідор і", name, round(kosinus(roslyny["Помідор"], roslyny[name]), 2))
```

```text
Помідор і Огірок 0.97
Помідор і Папороть -0.3
Помідор і Кактус 0.28
```

Огірок майже точно відповідає помідору. Кактус принаймні поділяє сонце, папороть вказує в інший бік. З тисячами вимірів розрахунок лишається точно таким самим, лише списки стають довшими.

---

## 3. Справжні вектори слів: близькість із вживання

Тепер зі справжніми числами. Для німецької є вільно доступні **вектори слів** (word vectors), у яких слова відображаються на вектори з 300 вимірами. Їх вивчено з великих обсягів тексту з інтернету та з однієї онлайн-енциклопедії (приклад-довідка в кінці розділу). Виміряно косинусною подібністю (слова німецькі, бо модель німецька):

| Пара слів | Подібність |
| --- | --- |
| Tomate, Gurke (помідор, огірок) | 0,56 |
| Tomate, Rose (помідор, троянда) | 0,24 |
| Tomate, Laptop (помідор, ноутбук) | 0,05 |
| Router, Switch (маршрутизатор, комутатор) | 0,61 |
| Hund, Katze (собака, кішка) | 0,68 |
| heiß, kalt (гарячий, холодний) | 0,69 |
| sicher, unsicher (безпечний, небезпечний) | 0,74 |

Перші рядки виглядають так, як очікувалося: овочі лежать біля овочів, мережеві пристрої біля мережевих пристроїв, а між помідором і ноутбуком майже нічого спільного. Останні два рядки дивують. «Гарячий» і «холодний» лежать ближче один до одного, ніж помідор і огірок, а «безпечний» і «небезпечний» — ще ближче.

Це пов’язано з тим, як виникають такі вектори. Метод учиться на словах, які в текстах стоять навколо слова. Слова, що трапляються в подібному оточенні, отримують подібні вектори. Ця провідна ідея в мовознавстві має вже кілька десятиліть: слово впізнаєш за товариством, у якому воно з’являється. А протилежності трапляються в тих самих реченнях. «Вода гаряча» і «Вода холодна» різняться рівно одним словом.

Звідси найважливіше правило цього розділу: **у цих векторах слів близькість означає передусім «вживається в подібному оточенні». Близькі слова через це ще аж ніяк не є синонімами.** Ембедінг знає, що «безпечний» і «небезпечний» належать до одного тематичного поля. Що вони протилежні, в одному числі не видно.

> **Приклад-довідка, станом на 14.10.2026: вектори слів цього розділу.** Виміряно німецькою моделлю de_core_news_md 3.8.0 програмної бібліотеки spaCy. Вектори вивчено методом fastText (cbow) з OSCAR Common Crawl та Wikipedia. Модель містить 20 000 векторів для 500 000 слів, тобто рідкісніші слова ділять вектор із подібним словом. «Kennwort» (пароль), наприклад, отримує той самий вектор, що й «Passwort» (пароль), тому подібність становить рівно 1. Для власних вимірювань варто перевірити, чи два слова справді мають власні вектори. Як установити бібліотеку й модель, написано в їхній документації.
>
> ```python
> import spacy
>
> nlp = spacy.load("de_core_news_md")
> paare = [("Tomate", "Gurke"), ("Tomate", "Rose"), ("Tomate", "Laptop"),
>          ("Router", "Switch"), ("Hund", "Katze"),
>          ("heiß", "kalt"), ("sicher", "unsicher")]
> for a, b in paare:
>     print(a, b, round(float(nlp.vocab[a].similarity(nlp.vocab[b])), 2))
> ```

---

## 4. Де ембедінги сидять у мовній моделі

Пам’ятаєш набір штампів із D1? Кожен штамп мав номер, ідентифікатор токена, і модель на початку перетворює кожен ідентифікатор токена на ембедінг. Технічно це велика таблиця: для кожного токена в словнику є рядок, і в кожному рядку записано вектор. Ідентифікатор токена каже, який рядок читати.

У відкрито задокументованої моделі з 7 мільярдами параметрів, яку ти знаєш з A9, ця таблиця має 152 064 рядки по 3 584 числа. Це близько 545 мільйонів чисел лише на вході. Крім того, модель має другу, таку саму велику таблицю на виході, якою з результатів своїх обчислень рахує значення для можливих наступних токенів, з яких потім виходять імовірності (D4). Обидві таблиці разом за цими розмірами дають близько 1,09 мільярда з приблизно 7,6 мільярда параметрів загалом. Картка моделі округлює власні дані трохи інакше. Усі ці числа виникли під час навчання (D5), так само як і решта ваг.

Одна відмінність від векторів слів із розділу 3 важлива. Там німецьке «Bank» має рівно один вектор, байдуже, чи мається на увазі лавка в парку, чи банк. У мовній моделі ембедінг із таблиці — це лише відправна точка. Наступні шари змінюють вектор кожного токена залежно від того, які токени стоять навколо. Через кілька шарів «Bank» у реченні «Ich sitze auf der Bank im Park» (я сиджу на лавці в парку) лежить в іншому місці, ніж у «Ich zahle Geld bei der Bank ein» (я вношу гроші в банк). Як токени при цьому впливають один на одного, пояснює D3.

---

## 5. Ембедінги для пошуку

Повернімося до сцени з початку. Щоб пошук пов’язав «комп’ютер не вмикається» з «ноутбук не запускається», йому потрібен ембедінг для цілого речення або розділу.

Очевидна спроба: скласти всі вектори слів речення й узяти середнє значення. З векторами слів із розділу 3 це виглядає так (речення німецькі: «Як правильно поливати помідори?», «Помідорам потрібно більше води.», «Мій ноутбук не запускається.», «Пароль надійний.» / «Пароль не надійний.»; Verneinung — заперечення):

```python
import spacy

nlp = spacy.load("de_core_news_md")
frage = nlp("Wie gieße ich Tomaten richtig?")
for satz in ("Die Tomaten brauchen mehr Wasser.", "Mein Laptop startet nicht."):
    print(satz, round(float(frage.similarity(nlp(satz))), 2))
a, b = nlp("Das Passwort ist sicher."), nlp("Das Passwort ist nicht sicher.")
print("Verneinung:", round(float(a.similarity(b)), 2))
```

```text
Die Tomaten brauchen mehr Wasser. 0.29
Mein Laptop startet nicht. 0.46
Verneinung: 0.98
```

Це цілковито провалюється. Запитання про полив опиняється ближче до ноутбука, ніж до спраглих помідорів. Просте середнє не враховує цілеспрямовано, які слова важливі для запитання. Крім того, використані вектори слів не навчали спеціально для подібності цілих речень. А два речення з протилежним змістом майже збігаються, бо різняться лише одним словом.

Тому існують **моделі ембедінгів** (embedding models), спеціально навчені давати вектор цілим реченням або розділам. Одна часто цитована праця 2019 року порівняла це на англійських тестових даних, у яких люди оцінювали подібність пар речень. Усереднені класичні вектори слів (GloVe) досягли там у середньому близько 61 бала, найкраща спеціально навчена модель речень — близько 77. Вимірювали, наскільки добре порядок оцінок моделі збігається з порядком оцінок людей. Вищі значення кращі. Це не відсотки. Велика різниця була й у швидкості. Знайти найподібнішу пару речень у збірці з 10 000 речень моделлю речень тривало близько 5 секунд. Велика модель, яка обробляє кожну пару разом, за оцінкою авторів потребувала б близько 65 годин. Це значення тогочасного порівняння, а не час роботи сучасних моделей.

**Семантичний пошук** (semantic search) тоді відбувається в три кроки:

1. **Підготувати.** Документи розбивають на фрагменти, кожен фрагмент отримує свій ембедінг, і всі вектори зберігаються. Спеціальні бази даних для цього називаються **векторними базами даних** (vector databases).
2. **Запитати.** Пошуковий запит тією самою моделлю теж отримує ембедінг.
3. **Знайти.** Фрагменти, вектори яких лежать найближче до запиту, повертаються як результат.

На мапі рослин це виглядало б так: хтось питає про рослину для вологої тіні, і ти дивишся в кут угорі ліворуч. Шукають місце. Як рослина називається, ролі не грає.

Часте застосування семантичного пошуку — **RAG** (Retrieval-Augmented Generation, генерація з доповненням пошуком). При цьому відповідні фрагменти з більшої збірки документів знаходять і кладуть на стіл для пересаджування з D1, тобто в контекстне вікно. Мовна модель формулює з ними свою відповідь. Пошук може йти через ембедінги, через пошук за ключовими словами або через їх поєднання. Менші документи натомість часто цілком потрапляють у контекстне вікно взагалі без пошуку. Як побудувати таке самому, розглядає P4.

---

## 6. Де близькість вводить в оману

**Протилежності й заперечення.** Розділи 3 і 5 це показали: «безпечний» і «не безпечний» лежать тісно поруч. Навчені моделі ембедінгів теж мають із цим проблеми. Дослідження, опубліковане 2024 року, перевірило пошукові системи на парах документів, які різняться лише запереченням. Багато систем, зокрема тогочасні провідні, впорядковували ці пари не краще за випадковість. Більші й цілеспрямовано донавчені моделі показали кращі результати, але помітно відставали від людей.

**Подібне не означає правильне.** Семантичний пошук видає те, що подібне до запитання. Чи відповідає знайдений фрагмент на запитання і чи він взагалі правильний, пошук не перевіряє. Це лишається твоїм завданням, як в A3: відкрити знайдене місце, прочитати, перевірити.

**Кожна модель має власну мапу.** Вектори з двох різних моделей ембедінгів зазвичай не можна порівнювати напряму, так само як координати з двох мап із різними осями. Існують, щоправда, методи, які згодом вирівнюють два такі простори один відносно одного. Але за звичайної заміни моделі ембедінгів збережені документи вбудовують заново.

**Упередження теж усередині.** Ембедінги вчаться з текстів, як уживаються слова, а отже, й упереджень, що є в цих текстах. Відоме дослідження 2016 року знайшло у векторах слів, навчених на новинних текстах, виразні гендерні стереотипи щодо професій. Звідки беруться такі викривлення і що з цього випливає, розглядає D9.

**Ембедінги не є автоматично анонімними.** Напрошується думка, що з ряду чисел текст уже не відновити. Дослідження 2023 року показало, що за певних умов це все ж можливо. У своїй експериментальній схемі автори точно відновили 92 відсотки досліджених вхідних даних довжиною 32 токени. В іншому експерименті вони відновили повні імена зі збірки клінічних нотаток. Це не загальний показник успіху для будь-яких моделей ембедінгів, але він показує, що ембедінги можуть розкривати конфіденційні дані. Для тебе це означає: конфіденційні документи належать лише до дозволених для цього середовищ, навіть якщо там зберігаються «лише» ембедінги (E7, R1).

---

## 7. Що з цього робити

**Під час пошуку у власних документах змінюй слова.** Семантичний пошук прощає синоніми, але не завжди. Якщо перший запит нічого не знаходить, переформулюй його, а не здавайся.

**Цілеспрямовано перевіряй заперечення.** Якщо в запитанні є «не», «жоден» або «без», читай знайдені місця особливо уважно. Пошук, можливо, знайшов протилежне.

**Відкривай знайдені місця.** Те, що знаходить пошук чи чат-асистент із доступом до документів, — це кандидат, а ще не доказ (A3, A8).

**Поєднуй ключові слова й значення.** Для точних понять, як-от коди помилок, параграфи чи номери продуктів, класичний пошук за ключовими словами часто влучніший. Для описових формулювань допомагає семантичний пошук. Деякі інструменти поєднують обидва.

**Конфіденційне вбудовувати лише в дозволених середовищах.** Ембедінги можуть розкрити про текст більше, ніж ти, можливо, думаєш. Діють ті самі правила, що й під час вставлення в чат (E7).

---

## Типові помилки

- **«Близько означає синонім».** У векторах слів «близько» означає передусім «подібно вживається», а протилежності часто лежать поруч (розділ 3).
- **Намагатися тлумачити вісь.** Окремі виміри, як правило, не мають значення, яке можна назвати (розділ 1).
- **Замінювати ембедінги речень середніми значеннями.** Для пошуку спеціально навчені моделі ембедінгів годяться значно краще (розділ 5).
- **Змішувати вектори різних моделей.** Кожна модель має власну мапу (розділ 6).
- **Вірити влучанню, бо воно пасує.** Пошук вимірює близькість, а не істину (розділ 6).
- **Вважати ембедінги анонімними.** За певних умов із них можна відновити вихідні тексти або конфіденційні дані (розділ 6).

---

## Спробуй сам

1. Візьми програму з розділу 2 і додай дві знайомі тобі рослини, наприклад базилік і плющ. Оціни їхні значення для світла й води і порахуй подібність до помідора. Чи збігається результат із твоїм досвідом?
2. У тій самій програмі зменш удвічі значення огірка, тобто `(0.35, 0.35)`. На мапі він цим зсувається до центру, відстань до помідора зростає. Що при цьому однаково відбувається з косинусною подібністю і чому? Підказка: косинусна подібність вимірює напрям. Не лишай жодної рослини в `(0, 0)`, інакше програма ділитиме на нуль.
3. Якщо користуєшся Python: установи бібліотеку й модель із прикладу-довідки в розділі 3. Виміряй три власні пари слів, зокрема одну пару протилежностей. Для україномовних слів потрібна була б інша модель; запиши, який результат тебе здивував.
4. Дай чат-асистентові з доступом до документів (E8) власний конспект і запитай про тему описовим формулюванням, якого в тексті дослівно немає. Потім попроси точне місце і перевір його в оригіналі.
5. У тій самій розмові постав запитання із запереченням, наприклад «Яким пристроям не потрібна фіксована IP-адреса?». Перевір, чи знайдені місця справді підтверджують заперечене твердження, чи протилежне.

Наприкінці в тебе буде власна невелика мапа рослин, кілька справжніх вимірювань і спостереження, наскільки добре пошук у твоєму інструменті справляється з описовими формулюваннями й запереченнями.

---

## Підсумок

Ембедінг — це ряд чисел, який дає фрагменту тексту місце в просторі. Що там лежить близько, залежить від того, на що модель навчали. Подібність часто вимірюють за напрямом, косинусною подібністю. У мовній моделі кожен токен починається як рядок вивченої таблиці, а для пошуку є окремі моделі, які дають вектор цілим фрагментам. На цьому будуються семантичний пошук і RAG. Але близькість — не тотожність значень: протилежності й заперечення часто лежать поруч, упередження подорожують разом, а ембедінги не є автоматично анонімними. Далі в D3 йдеться про трансформери та механізм уваги (attention): як зі стартового вектора токена виходить вектор, який знає свій контекст.

```yaml
dokument: ki-d2-embeddings
typ: C
ausfuehrung: ausfuehrlich
reihe: ki-im-wiki
block: dahinter
status: final
stand: 2026-10-14
quellen_fachlich:
  - "Eigene Messung am 2026-10-14 mit spaCy und dem Modell de_core_news_md 3.8.0 (Installation aus den GitHub-Releases von explosion/spacy-models). Meta-Daten des Modells: Vektoren 'Explosion fastText Vectors (cbow, OSCAR Common Crawl + Wikipedia)', Lizenz CC0, Breite 300, 20.000 Vektoren für 500.000 Schlüssel. Kosinus-Ähnlichkeiten: Tomate/Gurke 0,56, Tomate/Rose 0,24, Tomate/Laptop 0,05, Router/Switch 0,61, Hund/Katze 0,68, heiß/kalt 0,69, sicher/unsicher 0,74; Passwort/Kennwort 1,0, weil beide Schlüssel auf dieselbe Vektorzeile zeigen (geprüft über key2row). Satzvektoren als Mittelwert: Gießfrage zu Tomatensatz 0,29, zu Laptopsatz 0,46; Verneinungspaar 0,98"
  - "Pflanzenkarte in Abschnitt 2: ausgedachte Werte, Programm am 2026-10-14 ausgeführt: Tomate/Gurke 0,97, Tomate/Farn -0,3, Tomate/Kaktus 0,28"
  - "Qwen2.5-7B-Instruct, config.json: vocab_size 152064, hidden_size 3584, 28 Schichten, tie_word_embeddings false. https://huggingface.co/Qwen/Qwen2.5-7B-Instruct/raw/main/config.json; Modellkarte: 7,61 Mrd. Parameter, davon 6,53 Mrd. ohne Embedding. https://huggingface.co/Qwen/Qwen2.5-7B-Instruct (Zugriff jeweils 2026-10-14). Eigene Rechnung: 152.064 × 3.584 = 544.997.376 je Tabelle, zwei Tabellen 1.089.994.752, also rund 1,09 Mrd.; die Differenz der gerundeten Modellkartenwerte (7,61 - 6,53 = 1,08 Mrd.) weicht nur durch Rundung ab, im Text deshalb 'rund 7,6 Milliarden' und Hinweis auf die Rundung"
  - "Reimers, Gurevych: Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks (2019), arXiv:1908.10084. https://arxiv.org/abs/1908.10084 (Zugriff 2026-10-14): Abstract: ähnlichstes Paar unter 10.000 Sätzen mit BERT etwa 65 Stunden, mit SBERT etwa 5 Sekunden; Tabelle 1 (STS, Spearman-Rangkorrelation × 100, Mittel): gemittelte GloVe-Vektoren 61,32, gemittelte BERT-Vektoren 54,81, bestes SBERT-Modell 76,68 (SRoBERTa-NLI-large)"
  - "Weller, Lawrie, Van Durme: NevIR: Negation in Neural Information Retrieval. EACL 2024, https://aclanthology.org/2024.eacl-long.139; arXiv:2305.07614 (Zugriff 2026-10-14): die meisten Retrieval-Modelle, auch führende, berücksichtigen Verneinung nicht und ordnen gleich gut wie oder schlechter als eine Zufallsreihenfolge; Nachtraining auf Verneinungsdaten und größere Modelle helfen, großer Abstand zu Menschen bleibt"
  - "Bolukbasi, Chang, Zou, Saligrama, Kalai: Man is to Computer Programmer as Woman is to Homemaker? Debiasing Word Embeddings (2016), arXiv:1607.06520. https://arxiv.org/abs/1607.06520 (Zugriff 2026-10-14): mit Google-News-Texten trainierte Wortvektoren zeigen Geschlechterstereotype in beunruhigendem Ausmaß"
  - "Morris, Kuleshov, Shmatikov, Rush: Text Embeddings Reveal (Almost) As Much As Text. EMNLP 2023, https://aclanthology.org/2023.emnlp-main.765; arXiv:2310.06816 (Zugriff 2026-10-14): schrittweises Verfahren stellt 92 % der 32-Token-Eingaben exakt wieder her; in einem getrennten Versuch vollständige Namen aus einem Datensatz klinischer Notizen zurückgewonnen"
  - "Eigene Artikel der Reihe: D1 (Token-IDs, Embedding als Umwandlung, Kontextfenster als Pflanztisch), A9 (offen dokumentiertes 7-Milliarden-Modell), A3 und A8 (Fundstellen prüfen), E7 (Daten-Ampel), E8 (Dokumente); Vorwärtsverweise auf D3, D4, D5, D9, P4, R1"
verifikation_offen:
  - "Leitgedanke 'Ein Wort erkennt man an der Gesellschaft, in der es auftritt' (verteilte Bedeutung, Firth 1957, Harris 1954) ist Lehrbuchwissen (W), keine Primärquelle gelesen; im Text ohne Namen und Jahr formuliert ('Jahrzehnte alt')"
  - "Ursache für das Scheitern des Mittelwerts im konkreten Beispiel nicht gemessen (zum Beispiel ohne Funktionswörter); im Text nur allgemein begründet (keine Gewichtung, nicht für Sätze trainiert), keine Einzelursache behauptet"
  - "Aussage, dass einzelne Dimensionen in der Regel keine benennbare Bedeutung haben, ist Fachwissen (W) ohne Einzelquelle; vorsichtig formuliert"
  - "Kontextabhängige Verschiebung von 'Bank' über die Schichten ist Fachwissen (W) für Transformer, nicht an einem Modell gemessen; Details in D3"
  - "Vergleichbarkeit von Vektoren verschiedener Modelle: Fachwissen (W); Verfahren zur nachträglichen Ausrichtung von Vektorräumen im Text erwähnt, keine Einzelquelle gelesen"
  - "Hinweis, dass Stichwortsuche bei Fehlercodes oft treffsicherer ist und viele Werkzeuge beides bieten, ist Praxiswissen ohne Einzelquelle; einzelne Produkte nicht geprüft"
  - "SBERT-Vergleich bezieht sich auf englische STS-Daten von 2019; heutige Modelle und Deutsch nicht geprüft. 65 Stunden ist die Schätzung der Autoren"
  - "A9-Pflegehinweis: Die Modellkarte von Qwen2.5-7B-Instruct nennt eine volle Kontextlänge von 131.072 Tokens (mit Zusatzverfahren); A9 rechnet mit max_position_embeddings 32.768 aus der config.json und schreibt 'bei voller Länge von rund 32.000 Token'. Kann in A9 präzisiert werden, Entscheidung bei David"
review_historie:
  - runde: 0
    datum: 2026-10-14
    ergebnis: "Erster Draft in der Zielstimme (Stilblatt und lockeres-lernmaterial). Ähnlichkeiten mit echten deutschen Wortvektoren gemessen, Artefakt Passwort/Kennwort entdeckt und in die Beispielbox aufgenommen statt als Beleg verwendet. Studien zu Satz-Embeddings, Verneinung, Vorurteilen und Rückgewinnung an der Quelle gelesen. Modellzahlen aus config.json und Modellkarte gegengerechnet."
  - runde: 1
    datum: 2026-10-14
    ergebnis: "Eigene Reviews (Fach und Stil): Verneinungs-Gegensätze und man-Formulierungen aufgelöst, zwei lange Sätze geteilt, Rückgewinnungsstudie auf das untersuchte Modell begrenzt, SBERT-Zahlen als bestes Modell und Schätzung der Autoren präzisiert, Werkzeug-Aussage abgeschwächt, Installationsbefehl nicht ungeprüft genannt. Alle Programme aus dem Artikel erneut ausgeführt, Übung 2 nachgerechnet (verdoppelte Gurke bleibt bei 0,97). Einstieg und RAG-Satz entschärft: nicht jeder Chat-Assistent sucht per Embedding, kleinere Dokumente landen oft komplett im Kontext."
  - runde: 2
    datum: 2026-10-14
    ergebnis: "Drei externe Reviews, Behauptungen an Datei und Quellen bestätigt. Übernommen: Einstieg korrigiert (beide Sätze enthalten 'nicht'); Kosinus als Richtungsvergleich statt Kartenabstand, 0 und negative Werte nicht als 'nichts gemeinsam' bzw. Gegenteil; SBERT-Zeitvergleich als ähnlichstes Paar in einer Sammlung von 10.000 Sätzen, Werte als Übereinstimmung der Rangfolgen erklärt; Embedding-Definition und Nähe-Regel an Trainingsziel bzw. Wortvektoren gebunden; Rückgewinnungsstudie an Versuchsaufbau gebunden, Fehlgriff und Fazit angeglichen; Vektorräume 'normalerweise nicht direkt vergleichbar'; Parameterzahl einheitlich 1,09 Mrd. aus den Tabellen; Ausgangstabelle als Werte vor den Wahrscheinlichkeiten; Mittelwert ohne ungeprüfte Einzelursache; Übung 2 mit Halbierung innerhalb der Skala und Hinweis auf Nullvektor. Nicht übernommen: Quellenrubrik mit Links und Quellenverweise im Fließtext (Entscheidung zur Reihe vom 01.10.2026, wie bei D1)."
  - runde: 3
    datum: 2026-10-14
    ergebnis: "Drei Re-Reviews. Übernommen: RAG nicht an Embeddings gebunden (Abruf auch per Stichwort oder kombiniert); Rückgewinnungsquote und klinische Namen als getrennte Befunde; Datenschutzregel in Abschnitt 6 an Abschnitt 7 angeglichen (freigegebene Umgebungen); Parameterzahl mit Rundungshinweis, YAML angeglichen; GloVe als Vergleichswert benannt; Skala der Pflanzenkarte je Koordinate erklärt; Mittelwert-Erklärung präzisiert; Pointe von Übung 2 geschärft; zwei Stilglättungen. Kein Punkt abgelehnt."
  - runde: 4
    datum: 2026-10-14
    ergebnis: "Freigabe durch David am 2026-10-14 nach Runde 3. Kopfzeile und YAML-Status gemeinsam auf final. Offen bleiben die Punkte unter verifikation_offen, darunter der A9-Pflegehinweis zur Kontextlänge."
```
