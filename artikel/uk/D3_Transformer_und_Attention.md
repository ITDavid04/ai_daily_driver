# KI-D3 · Трансформер і механізм уваги: як токени дослухаються один до одного

*Необов’язковий сайдквест · Серія «ШІ у вікі» · Блок «Під капотом», стаття D3 · Тип C (докладно) · Фінальна версія · Станом на 2026 рік*

---

## Про що йдеться

«Ich zahle Geld bei der Bank ein» (я вношу гроші в банк). «Ich sitze im Park auf der Bank» (я сиджу в парку на лавці). Ти читаєш обидва речення й одразу знаєш, яка «Bank» мається на увазі. Мовна модель на початку цього не знає. У D2 ти бачив, що «Bank» з таблиці ембедінгів в обох реченнях отримує той самий стартовий вектор. Отже, десь між входом і відповіддю модель має з’ясувати, які слова стоять навколо і що вони означають для «Bank». (Українською ту саму роль могли б зіграти «ключ» від дверей і «ключ» як джерело.)

Це робить механізм під назвою **увага** (attention), а архітектура, яка ставить його в центр, називається **трансформером** (transformer). Багато поширених сьогодні великих мовних моделей ґрунтуються на цій архітектурі, поряд існують інші та змішані. Наприкінці цієї статті ти зможеш пояснити, як увага працює із запитом, ключем і значенням. Ти знатимеш, чому мовна модель під час писання дивиться лише назад і навіщо потрібно багато голів і шарів. Ти зрозумієш, звідки модель знає порядок слів і чому ця архітектура така успішна й водночас така дорога.

Передбачається, що ти знаєш D1 (токени, контекстне вікно, проміжне сховище) та D2 (ембедінги, косинусна подібність). Математика стоїть в окремій рамці для всіх, хто хоче знати точно. Для решти статті вона не потрібна.

---

## 1. Одне слово, багато значень

Одного стартового вектора на токен недостатньо, це показує вже «Bank». Те саме стосується «Schloss» (замок у дверях або замок-будівля), «Bus» (автобус або шина даних) і багатьох фахових слів, які залежно від оточення означають різне. Модель має вміти зіставляти кожен токен з іншими токенами в тексті.

Багато старіших мовних моделей були так званими рекурентними мережами (recurrent networks). Вони обробляли текст крок за кроком і при цьому переносили внутрішній стан, своєрідний підсумок прочитаного. Це працювало, але мало два недоліки. Під час навчання кожен крок мав чекати на попередній, тож роботу було важко розподілити на багато обчислювальних блоків. І було складно надійно зберігати інформацію з далекого початку тексту доступною аж до поточного місця.

2017 року вийшла праця, яка представила нині звичну архітектуру. Її підхід: кожен токен бере інформацію безпосередньо з інших позицій у тексті, без обхідного шляху через підсумок. Які позиції досяжні, залежить від архітектури. Кодувальник (encoder), який лише зчитує текст, може залучати всі позиції. А в мовній моделі, яка пише текст токен за токеном, кожен токен може дивитися лише на себе й на попередні токени (розділ 3). Саме про цей другий вид ідеться в статті. Як це відбувається, показує наступний розділ.

---

## 2. Увага на ранковій нараді

Понеділок, ранок у садівничому господарстві. Усі стоять колом, і кожен приносить три речі. **Запитання**, на яке сьогодні потрібна відповідь: колега з поливу хоче знати, чи буде дощ. **Бейдж**, на якому написано, про що людина може щось сказати: «Погода», «Поставки», «Каса». І свої **нотатки**, тобто те, що вона справді передає, коли її слухають. Кожен порівнює своє запитання з усіма бейджами. Хто добре підходить, отримує багато уваги, хто не підходить — мало. Наприкінці кожен має в голові суміш нотаток усіх, включно з власними, зважену за цією увагою.

Саме так працює **увага**. З вектора кожного токена модель обчислює три нові вектори:

- **запит** (англійською query): що цей токен шукає,
- **ключ** (key): до чого цей токен може щось додати,
- **значення** (value): що цей токен передає, коли інші звертають на нього увагу.

Далі йдуть три кроки. По-перше, запит токена порівнюють із ключами всіх токенів, і кожне порівняння дає бал. По-друге, бали перераховують у частки, які разом дають рівно 1. Цей крок називається **softmax**. Вищі бали отримують більші частки, і що більші різниці між балами, то сильніше вага зосереджується на небагатьох токенах. По-третє, зі значень усіх токенів утворюють суміш, зважену цими частками. Результат спершу є виходом однієї голови уваги (розділ 4). У повному трансформері виходи всіх голів об’єднують, ще раз перераховують і потім додають до попереднього вектора токена.

Коли токени того самого тексту так дивляться один на одного, це називається **самоувагою** (self-attention). Це те обчислення, про обсяг якого йшлося в D1, розділ 5.

Невелика програма на Python програє це для «Bank». Вектори мають лише два виміри, (гроші, природа), і всі числа вигадані. Слова в коді німецькі, як у реченнях вище: ich — я, zahle — плачу, Geld — гроші, sitze — сиджу, Park — парк:

```python
from math import exp, sqrt

# Два виміри, вигадано: (гроші, природа)
schluessel = {
    "ich":   (0.0, 0.0),
    "zahle": (2.0, 0.0),
    "Geld":  (3.0, 0.0),
    "sitze": (0.0, 1.5),
    "Park":  (0.0, 3.0),
    "Bank":  (1.0, 1.0),
}
werte = schluessel                 # для простоти ті самі числа
frage_von_bank = (1.0, 1.0)        # "Хто підкаже, яка Bank мається на увазі?"

def aufmerksamkeit(frage, woerter):
    punkte = [sum(f * s for f, s in zip(frage, schluessel[w])) / sqrt(2) for w in woerter]
    summe = sum(exp(p) for p in punkte)
    gewichte = [exp(p) / summe for p in punkte]
    neu = [sum(g * werte[w][i] for g, w in zip(gewichte, woerter)) for i in range(2)]
    return gewichte, neu

for satz in (["ich", "zahle", "Geld", "Bank"], ["ich", "sitze", "Park", "Bank"]):
    gewichte, neu = aufmerksamkeit(frage_von_bank, satz)
    print(" ".join(satz))
    print("  Ваги:", {w: round(g, 2) for w, g in zip(satz, gewichte)})
    print("  Суміш уваги для Bank (гроші, природа):", tuple(round(x, 2) for x in neu))
```

```text
ich zahle Geld Bank
  Ваги: {'ich': 0.06, 'zahle': 0.23, 'Geld': 0.47, 'Bank': 0.23}
  Суміш уваги для Bank (гроші, природа): (2.13, 0.23)
ich sitze Park Bank
  Ваги: {'ich': 0.06, 'sitze': 0.18, 'Park': 0.51, 'Bank': 0.25}
  Суміш уваги для Bank (гроші, природа): (0.25, 2.05)
```

У першому реченні «Bank» найбільше зважає на «Geld» (гроші), у другому — на «Park». З того самого вихідного стану в іграшковій програмі так виходить один раз суміш, що вказує в бік грошей, а другий раз — у бік природи. Це в мініатюрі той зсув, який D2 анонсувала в розділі 4.

Де образ не підходить: у програмі ключі й значення — ті самі числа, а запит задано вручну. У справжній моделі всі три обчислюються з вектора токена, кожен із власними вагами, вивченими під час навчання (D5). Ніхто не казав моделі, що для «Bank» треба питати про гроші чи природу. І на відміну від ранкової наради, тут немає наміру: це числа, які обчислюються з числами.

---

## 3. Дивитися лише назад

На ранковій нараді всі можуть слухати всіх. Для мовної моделі, яка пише текст, діє обмеження: кожен токен може дивитися лише на себе й на токени перед собою. У програмі з розділу 2 «Bank» щоразу стоїть у кінці, тому там ще не потрібне блокування. Якби запит стояв далі спереду, пізніші токени треба було б приховати.

Причина — писання токен за токеном (D1). Під час навчання модель має в кожному місці передбачати наступний токен. Якби вона могла дивитися вперед, вона б просто списала розв’язок. Тому погляд уперед приховують. Для цього є **маска** (mask). Оригінальна праця описує її так, що жодна інформація не тече від пізніших токенів до ранніших. Під час навчання модель однаково обробляє цілий текст за раз, маска лише гарантує, що жодне місце не дивиться в майбутнє.

Це обмеження пояснює дещо з D1, а саме під час писання, коли готова модель відповідає токен за токеном. Оскільки ранні токени ніколи не дивляться на пізніші, їхні ключі й значення вже не змінюються, коли додаються нові токени. Тому модель може обчислити їх один раз і зберегти. Це саме ті позначки на полях із D1, розділ 5: **KV-кеш** зберігає для кожного шару ключі (K) і значення (V) попередніх токенів. Для нового токена модель обчислює новий запит, новий ключ і нове значення. Запит порівнюють зі збереженими ключами і з власним, після цього новий ключ і значення теж потрапляють у кеш. Для старіших токенів нічого перераховувати не треба.

---

## 4. Багато голів, багато шарів

Одного запитання на токен було б замало. «Bank» хоче, можливо, водночас знати, яке значення мається на увазі, хто в реченні діє і чи йдеться про минуле. Тому увага працює в кількох **головах** (heads) одночасно. Кожна голова має власні вивчені ваги для запиту, ключа й значення. Оригінальна праця описує це так, що модель завдяки цьому може водночас звертати увагу на інформацію з різних точок зору. Її базова модель мала 8 голів.

Після уваги в кожному **шарі** (layer) іде невелика нейронна мережа, **мережа прямого поширення** (feed-forward network). Вона обробляє кожен токен окремо далі, не дивлячись на інші. Потім іде наступний шар, знову з увагою і знову з цією мережею. Так шар за шаром вектор кожного токена дедалі збагачується. До цього додаються два складники, які стаття лише називає: **залишкові з’єднання** (residual connections) додають вхід часткового етапу до його виходу, щоб попередній вектор зберігся. **Нормалізація шару** (layer normalization) приводить числа до однакового порядку величини. Базова модель 2017 року мала 6 шарів у **кодувальнику** (encoder), частині, яка зчитує текст, і ще 6 у частині, яка пише переклад.

Відкрито задокументована модель з A9 має 28 шарів по 28 голів для запитів. Але для ключів і значень вона має лише 4 голови, які голови запитів ділять між собою групами по 7. Цей варіант називається **Grouped-Query Attention** (увага з груповими запитами). Праця 2023 року описує його як середній шлях. У її експериментах якість була близькою до варіанту з повними головами ключів і значень, а швидкість — близькою до варіанту лише з однією. Проміжне сховище при цьому менше, бо воно має зберігати лише ключі й значення 4 спільних голів. Тому в розрахунку з A9 «голови ключів і значень» мали значення 4.

Де образ не підходить: звучить так, ніби кожна голова має стале завдання, яке можна назвати, наприклад «голова 3 шукає значення слів». Що голова справді робить, випливає з навчання, і часто це не вдається чисто описати словами.

> **Для допитливих: формула.** Оригінальна праця підсумовує увагу в одному рядку:
>
> ```text
> Attention(Q, K, V) = softmax(Q · Kᵀ / √d_k) · V
> ```
>
> Q, K і V — це запити, ключі й значення всіх токенів, кожне у вигляді таблиці з одним рядком на токен, тобто матриці. Q · Kᵀ порівнює кожен запит із кожним ключем одним махом. Це множення матриць, і воно відповідає рядку з `punkte` у програмі з розділу 2. d_k — кількість вимірів ключа, у програмі 2. Ділення на √d_k тримає бали малими. Без нього бали за великої кількості вимірів були б дуже великими, і softmax, за оригінальною працею, потрапила б в область, де навчання майже не просувається. softmax робить із кожного рядка частки, які разом дають 1, а множення на V утворює зважені суміші. Маска з розділу 3 перед softmax встановлює бали для всіх пізніших токенів на мінус нескінченність, і їхні частки стають 0.
>
> Почитати далі: як оцінювати обсяг обчислень, показує стаття про основну теорему (master theorem) в теці «Математика» у вікі. Там ти принагідно познайомишся з теоретично швидшим методом множення матриць.

---

## 5. Звідки модель знає порядок?

«Der Hund beißt den Mann» (собака кусає чоловіка). «Der Mann beißt den Hund» (чоловік кусає собаку). Обидва речення складаються з точно тих самих слів, але розповідають зовсім різні історії. Різницю робить лише порядок.

У чистому порівнянні запитів і ключів немає явної вказівки, на якому місці стоїть токен. Маска з розділу 3, щоправда, обмежує погляд попередніми токенами, і дослідження 2022 року показало, що моделі можуть навіть самі дещо з цього дізнатися про позиції. Проте багато архітектур явно додають інформацію про позицію, щоб порядок і відстані цілеспрямовано входили в порівняння. Оригінальна праця для цього додавала до стартових векторів сталі шаблони, для кожної позиції інший.

Багато сучасних моделей роблять це інакше. Метод, представлений 2021 року, повертає вектори запитів і ключів на певний кут залежно від позиції. Під час порівняння двох токенів через це автоматично враховується відстань між ними. Модель з A9 за своєю конфігурацією теж використовує цей поворот.

Де образ із розділу 2 не підходить: на ранковій нараді ти бачиш, хто стоїть біля кого. У моделях, описаних тут, позицію явно вбудовують у числа.

---

## 6. Чому це був прорив і скільки це коштує

Оскільки кожен токен дивиться безпосередньо на досяжні позиції, а не чекає на попередній крок, роботу під час навчання можна розподілити на дуже багато обчислювальних блоків одночасно. Оригінальна праця навчила так модель перекладу англійська–французька за 3,5 дня на восьми відеокартах і встановила новий рекорд для окремих моделей. Для англійська–німецька вона навіть перевершила попередні рекорди комбінованих моделей. Ця паралельність — важлива причина, чому архітектуру згодом вдалося масштабувати до моделей із мільярдами параметрів і величезними обсягами тексту.

Ціна вже стоїть у D1: під час зчитування кожен токен порівнює свій запит із ключами всіх токенів аж до себе включно. Тому кількість порівнянь росте з квадратом довжини, причому в кожній голові й кожному шарі. Грубо, як довжина на довжину, тобто всі клітинки повної таблиці порівнянь:

- 1 000 токенів дають близько мільйона порівнянь.
- 10 000 токенів дають близько ста мільйонів.
- 100 000 токенів дають близько десяти мільярдів.

Оскільки дивляться лише назад, дозволено лише приблизно половину з них, точно n · (n + 1) / 2. Деякі програми економлять на заблокованій половині. На квадратичному зростанні це нічого не змінює.

Удесятеро більше тексту означає приблизно в сто разів більше порівнянь. Тому так багато досліджень спрямовано на те, щоб зробити увагу для довгих текстів дешевшою. Деякі методи працюють із порівняннями, інші — з пам’яттю. Grouped-Query Attention з розділу 4 зменшує проміжне сховище, але квадратичного зростання порівнянь не усуває.

---

## 7. Чим увага не є

Назва спокушає. «Увага» звучить як зосередженість і розуміння, а ваги з розділу 2 виглядають як пояснення: «Bank стала банком, бо звертала увагу на гроші».

Не все так просто. Дослідження 2019 року виявило в досліджених моделях обробки мови, що ваги часто не збігаються з іншими вимірюваннями того, які вхідні дані були важливими для результату. Крім того, помітно інші розподіли ваг давали те саме передбачення. Тому автори радять не трактувати ваги уваги як пояснення. Протилежна позиція того самого року стверджувала, що все залежить від того, що розуміти під поясненням, і що ваги уваги цілком можуть бути корисними. Обидві праці досліджували певні моделі й завдання, вони не вирішують нічого щодо кожної сучасної мовної моделі. Для тебе з цього випливає: ваги показують, як змішувалося. Чому модель зрештою дає певну відповідь, вони не доводять.

До цього додається розділ 4: модель має сотні голів у десятках шарів, і результат виникає з усіх разом. Окрема вага окремої голови мало що каже про ціле.

---

## Типові помилки

- **«Увага означає, що модель розуміє текст».** Вона змішує вектори за вивченими вагами. Чи вийде з цього правильна відповідь, залежить від набагато більшого (D4, D8).
- **«Модель читає зліва направо, як людина».** Під час зчитування вона обробляє всі токени одночасно. Лише погляд обмежено попередніми токенами (розділ 3).
- **Читати ваги уваги як обґрунтування.** Вони показують суміш, а не причину відповіді (розділ 7).
- **Приписувати кожній голові стале завдання.** Що роблять голови, вивчено, і часто це не вдається чисто назвати (розділ 4).
- **Недооцінювати роль інформації про позицію.** Описані тут моделі явно вбудовують позиції, щоб порядок і відстані враховувалися під час порівняння (розділ 5).
- **Очікувати за подвоєння довжини вдвічі більше порівнянь уваги.** Вони ростуть із квадратом довжини (розділ 6).

---

## Спробуй сам

1. Додай у програму з розділу 2 слово «Zinsen» (відсотки) з ключем `(2.5, 0.0)` і постав його в першому реченні перед «Bank». Як змінюються ваги й суміш уваги?
2. Зміни запит «Bank» на `(1.0, 0.0)`, тобто запит, що шукає лише гроші. Що відбувається в реченні з парком і чому це погане запитання для багатозначного слова?
3. Зміни в програмі рядок із `punkte`: прибери ділення на `sqrt(2)` і натомість помнож суму на 3. Самі ключі не змінюй, бо `werte` вказує на ті самі числа. Запиши ваги. Що softmax робить з дуже великими балами? Порівняй з обґрунтуванням у рамці з формулою.
4. Порахуй, скільки порівнянь потребує текст із 2 000 і з 20 000 токенів в одній голові одного шару. Кожен токен при цьому порівнюють з усіма токенами перед ним і з самим собою. Підказка: для n токенів це n · (n + 1) / 2.
5. Дай чат-асистентові речення з багатозначним словом зі своєї фахової галузі, наприклад «Шина перевантажена» (шина даних або автомобільна шина). Запитай, яке значення мається на увазі і з чого це видно. Потім додай перед ним речення, яке підказує інше значення, і порівняй відповіді. Обґрунтування асистента — це опис, а не вимірювання його ваг уваги (розділ 7).

Наприкінці в тебе буде програма, що показує увагу в мініатюрі, розрахунок квадратичного зростання і спостереження, як контекст зсуває тлумачення слова.

---

## Підсумок

Трансформер дає кожному токену брати інформацію безпосередньо з інших досяжних позицій. Для цього він обчислює з кожного вектора запит, ключ і значення, порівнює запити з ключами, робить із цього за допомогою softmax частки й відповідно змішує значення. Мовна модель, яка пише текст, дивиться при цьому лише на себе й назад, і саме тому ключі й значення можна зберігати в проміжному сховищі. Багато голів і шарів збагачують кожен вектор, а порядок потрапляє туди через вбудовану інформацію про позицію. Цю архітектуру добре навчати паралельно, але на довгих текстах вона стає дорогою, бо порівняння ростуть квадратично. Ваги уваги показують суміш, вони не пояснюють відповіді. Далі в D4 йдеться про те, що виходить наприкінці всіх цих шарів: імовірність для кожного можливого наступного токена — і як із цього виникає текст.

```yaml
dokument: ki-d3-transformer-und-attention
typ: C
ausfuehrung: ausfuehrlich
reihe: ki-im-wiki
block: dahinter
status: final
stand: 2026-10-14
quellen_fachlich:
  - "Vaswani, Shazeer, Parmar, Uszkoreit, Jones, Gomez, Kaiser, Polosukhin: Attention Is All You Need (2017), arXiv:1706.03762. https://arxiv.org/html/1706.03762v7 (Zugriff 2026-10-14): Scaled Dot-Product Attention softmax(QKᵀ/√d_k)V; Skalierung, weil große Skalarprodukte die Softmax in Bereiche mit extrem kleinen Gradienten drücken; Multi-Head erlaubt gleichzeitiges Achten auf Informationen aus verschiedenen Repräsentations-Unterräumen, Grundmodell h = 8, d_k = 64; Positionsinformation muss eingefügt werden, da weder Rekurrenz noch Faltung; Maske im Decoder verhindert Informationsfluss nach links (autoregressiv); Encoder und Decoder je N = 6 Schichten; positionsweises Feed-Forward-Netz in jeder Schicht; Abstract: Training 3,5 Tage auf acht GPUs (Englisch-Französisch, BLEU 41,8, Bestwert für Einzelmodelle); Englisch-Deutsch über bisherige Bestwerte inklusive Ensembles"
  - "Qwen2.5-7B-Instruct, config.json: num_attention_heads 28, num_key_value_heads 4, hidden_size 3584, num_hidden_layers 28, rope_theta 1000000. https://huggingface.co/Qwen/Qwen2.5-7B-Instruct/raw/main/config.json (Zugriff 2026-10-14)"
  - "Ainslie, Lee-Thorp, de Jong, Zemlyanskiy, Lebrón, Sanghai: GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints (2023), arXiv:2305.13245. https://arxiv.org/abs/2305.13245 (Zugriff 2026-10-14): mittlere Zahl an Key-Value-Köpfen zwischen Multi-Query und Multi-Head; Qualität nahe Multi-Head bei Tempo vergleichbar mit Multi-Query"
  - "Su, Lu, Pan, Murtadha, Wen, Liu: RoFormer: Enhanced Transformer with Rotary Position Embedding (2021), arXiv:2104.09864. https://arxiv.org/abs/2104.09864 (Zugriff 2026-10-14): kodiert absolute Position mit einer Rotationsmatrix und bringt relative Positionsabhängigkeit in die Self-Attention"
  - "Haviv, Ram, Press, Izsak, Levy: Transformer Language Models without Positional Encodings Still Learn Positional Information (2022), arXiv:2203.16634. https://arxiv.org/abs/2203.16634 (Zugriff 2026-10-14): kausale Sprachmodelle ohne explizite Positionskodierung bleiben konkurrenzfähig und lernen Positionsinformation, weil die kausale Maske die Zahl der Vorgänger ableitbar macht"
  - "Jain, Wallace: Attention is not Explanation. NAACL 2019, S. 3543-3556. https://aclanthology.org/N19-1357/ (Zugriff 2026-10-14): Attention-Gewichte decken sich oft nicht mit gradientenbasierten Wichtigkeitsmaßen; deutlich andere Verteilungen liefern gleiche Vorhersagen; sollten nicht als Erklärung behandelt werden"
  - "Wiegreffe, Pinter: Attention is not not Explanation. EMNLP-IJCNLP 2019, S. 11-20. https://aclanthology.org/D19-1002/ (Zugriff 2026-10-14): Ergebnis hängt von der Definition von Erklärung ab; frühere Arbeit widerlegt den Nutzen von Attention für Erklärbarkeit nicht"
  - "Rechenbeispiel Abschnitt 2 am 2026-10-14 mit Python ausgeführt (ausgedachte 2D-Vektoren, Werte gleich Schlüssel, Skalierung durch √2): Geld-Satz Gewichte ich 0,06, zahle 0,23, Geld 0,47, Bank 0,23, Attention-Mischung (2,13, 0,23); Park-Satz ich 0,06, sitze 0,18, Park 0,51, Bank 0,25, Attention-Mischung (0,25, 2,05)"
  - "Eigene Artikel der Reihe: D1 (Schreiben Token für Token, KV-Cache als Randnotizen, quadratischer Aufwand), D2 (gleicher Startvektor für 'Bank', Kosinus), A9 (Modell mit 4 Schlüssel-Wert-Köpfen in der Zwischenspeicher-Rechnung); Mathe-Ordner: M6.1.2 Das Master-Theorem (Matrixmultiplikation nach Strassen); Vorwärtsverweise auf D4, D5, D8"
verifikation_offen:
  - "Beschreibung rekurrenter Netze (schrittweise Verarbeitung, schlecht parallelisierbar, weit zurückliegende Information schwer verfügbar zu halten) ist Lehrbuchwissen (W); die Originalarbeit begründet Parallelisierbarkeit und kürzere Wege zwischen weit entfernten Positionen"
  - "'Viele der heute verbreiteten großen Sprachmodelle basieren auf dieser Bauart' ist eine verbreitete Einschätzung (W) ohne Zählung; andere und gemischte Bauarten im Text nur erwähnt, nicht behandelt"
  - "Aussage, dass Köpfe oft keine sauber benennbare Aufgabe haben, ist Fachwissen (W) ohne Einzelquelle; bewusst vorsichtig formuliert"
  - "Hinweis 'viele heutige Modelle nutzen Drehung (RoPE)' nur am A9-Modell geprüft (rope_theta in der Konfiguration); Verbreitung nicht gezählt"
  - "'Kleinerer Zwischenspeicher durch GQA' folgt aus der Formel in A9 und D1 (Zahl der KV-Köpfe geht linear ein) und der Beschreibung im GQA-Paper; nicht separat gemessen"
  - "Zahl der Vergleiche im Text als n² ('Länge mal Länge') angegeben, mit Hinweis auf die Halbierung durch die Maske; exakt n·(n+1)/2, z. B. 500.500 bei 1.000 Tokens. Übung 4 nachgerechnet: 2.001.000 bzw. 200.010.000"
  - "Feed-Forward-Netz, Residualverbindungen und Schichtnormalisierung benannt, aber nicht im Detail erklärt; Zusammenführung der Köpfe nur als 'zusammengeführt und umgerechnet' beschrieben"
  - "Konfigurationslink zeigt auf den veränderlichen Zweig main; Werte am 2026-10-14 geprüft. Ein Link auf eine feste Revision wäre langfristig belastbarer, bewusst nicht umgestellt"
review_historie:
  - runde: 0
    datum: 2026-10-14
    ergebnis: "Erster Draft in der Zielstimme (Stilblatt und lockeres-lernmaterial). Originalarbeit, GQA, RoPE und die beiden Arbeiten zu Attention als Erklärung an der Quelle gelesen, Modellwerte aus der Konfiguration gelesen. Rechenbeispiel ausgeführt. Löst die Vorwärtsverweise aus D1 (Self-Attention, Schlüssel und Werte) und D2 (kontextabhängige Verschiebung von 'Bank') ein."
  - runde: 1
    datum: 2026-10-14
    ergebnis: "Eigene Reviews (Fach und Stil): Reihenfolge-Beispiel korrigiert (das erste Satzpaar hatte dieselbe Aussage), Vergleichszahlen in Abschnitt 6 einheitlich als n² mit Hinweis auf die Halbierung, 'fast alle' abgeschwächt, zwei lange Sätze geteilt. Programm erneut ausgeführt, Übungen 1 bis 4 nachgerechnet (Übung 3: ohne Skalierung und mit dreifachen unskalierten Punktzahlen fallen 0,91 auf 'Geld')."
  - runde: 2
    datum: 2026-10-14
    ergebnis: "Drei externe Reviews, Behauptungen an Datei und Quellen bestätigt. Übernommen: KV-Cache korrigiert (neues Token bekommt auch Schlüssel und Wert, Cache je Schicht, Training und Schreiben getrennt); Erreichbarkeit der Positionen nach Bauart schon in Abschnitt 1; Mischung als Ausgabe eines Kopfes, nicht als fertiger Tokenvektor; Self-Attention und Feed-Forward-Netz benannt, Encoder genannt; Positionsaussage abgeschwächt (Haviv et al. 2022: kausale Modelle lernen Positionen auch ohne Kodierung); GQA klar vom quadratischen Wachstum getrennt; Vergleichstabelle und erlaubte Paare unterschieden; Englisch-Deutsch-Ergebnis ergänzt; rekurrente Netze präziser; Softmax-Formulierung; Geltungsbereich der Studien von 2019; Übung 3 ohne Aliasing-Falle, Übung 5 als Verhaltenstest gekennzeichnet; Master-Theorem als Weiterlesen-Hinweis. Nicht übernommen: Maskenparameter im Code (Satz zur fehlenden Maske genügt), Quellenrubrik mit Links (Entscheidung zur Reihe), fester Revisionslink (in verifikation_offen vermerkt)."
  - runde: 3
    datum: 2026-10-14
    ergebnis: "Drei Re-Reviews, alle Punkte bestätigt und übernommen: Geltungsbereich autoregressives Sprachmodell in Abschnitt 1 und im Fazit (eigene Position eingeschlossen); Ausgabe im Programm als Attention-Mischung bezeichnet; Kopf-Ausgaben zusammengeführt, umgerechnet, addiert; Residualverbindungen und Schichtnormalisierung benannt; Positionsabschnitt ohne Rückfall ins Absolute; neuer statt bisheriger Bestwert (Englisch-Französisch); Selbstvergleich in Abschnitt 6; Frühbesprechung mit eigenen Notizen; Gegenposition 2019 sachlicher; YAML an den Text angeglichen."
  - runde: 4
    datum: 2026-10-14
    ergebnis: "Freigabe durch David am 2026-10-14 nach Runde 3. Kopfzeile und YAML-Status gemeinsam auf final. Offen bleiben die Punkte unter verifikation_offen."
```
