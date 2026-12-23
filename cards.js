// Kartalar. Har qator bitta karta: o'zbekcha|ruscha. Qator qo'shsangiz, o'yinga o'zi tushadi.
const pairs=s=>s.trim().split("\n").map(x=>x.trim().split("|"));
const CAT=pairs(`Kasb|Профессия
Jins|Пол
Sog'liq|Здоровье
Hobbi|Хобби
Katta yuk|Крупный багаж
Sir|Секрет
Tana|Тело
Xarakter|Характер
Qo'rquv|Страх
Ryukzak|Рюкзак
Maxsus 1|Особая 1
Maxsus 2|Особая 2`);

const KASB=pairs(`Jarroh|Хирург
Terapevt|Терапевт
Tez yordam shifokori|Врач скорой
Hamshira|Медсестра
Akusher|Акушер
Ginekolog|Гинеколог
Urolog|Уролог
Proktolog|Проктолог
Seksolog|Сексолог
Venerolog|Венеролог
Psixiatr|Психиатр
Psixolog|Психолог
Narkolog|Нарколог
Stomatolog|Стоматолог
Farmatsevt|Фармацевт
Virusolog|Вирусолог
Patologoanatom|Патологоанатом
Veterinar|Ветеринар
Massajchi|Массажист
Kimyogar|Химик
Fizik|Физик
Biolog|Биолог
Geolog|Геолог
Agronom|Агроном
Fermer|Фермер
Cho'pon|Пастух
Asalarichi|Пасечник
Baliqchi|Рыбак
Ovchi|Охотник
O'rmonchi|Лесник
Oshpaz|Повар
Novvoy|Пекарь
Qassob|Мясник
Barmen|Бармен
Ofitsiant|Официант
Elektrik|Электрик
Santexnik|Сантехник
Payvandchi|Сварщик
Quruvchi|Строитель
Duradgor|Столяр
Avtomexanik|Автомеханик
Muhandis|Инженер
Arxitektor|Архитектор
Konchi|Шахтёр
Dasturchi|Программист
Xaker|Хакер
Radist|Радист
Harbiy|Военный
Snayper|Снайпер
Sapyor|Сапёр
Politsiyachi|Полицейский
Tergovchi|Следователь
Qamoqxona nazoratchisi|Тюремный надзиратель
O't o'chiruvchi|Пожарный
Qutqaruvchi|Спасатель
Uchuvchi|Пилот
Kapitan|Капитан корабля
Kosmonavt|Космонавт
Taksist|Таксист
Yuk mashinasi haydovchisi|Дальнобойщик
Tikuvchi|Швея
Sartarosh|Парикмахер
Tatu ustasi|Тату-мастер
O'qituvchi|Учитель
Maktab direktori|Директор школы
Tarixchi|Историк
Advokat|Адвокат
Sudya|Судья
Notarius|Нотариус
Soliqchi|Налоговик
Deputat|Депутат
Prezident|Президент
Diktator|Диктатор
Qirol|Король
Qul|Раб
Josus|Шпион
Yollanma qotil|Киллер
Jallod|Палач
Bank o'g'risi|Грабитель банков
Cho'ntak kesar|Карманник
Firibgar|Мошенник
Narkobaron|Наркобарон
Kontrabandachi|Контрабандист
Kollektor|Коллектор
Sutenyor|Сутенёр
Striptizchi|Стриптизёр
Eskortchi|Эскортница
Pornoaktyor|Порноактёр
Vebkam modeli|Вебкам-модель
Seks-shop sotuvchisi|Продавец секс-шопа
Bloger|Блогер
Aktyor|Актёр
Qo'shiqchi|Певец
Stendapchi|Стендапер
Masxaraboz|Клоун
Tamada|Тамада
Sovchi|Сваха
Folbin|Гадалка
Go'rkov|Могильщик
Sekta rahbari|Лидер секты
Farrosh|Уборщица
Qorovul|Сторож
Talaba|Студент
Ishsiz|Безработный
Nafaqaxo'r|Пенсионер`);

// yoshi alohida, 18 dan 80 gacha tasodifiy tushadi
const JINS=pairs(`Erkak|Мужчина
Erkak, bo'ydoq|Мужчина, холостяк
Erkak, uylangan|Мужчина, женат
Erkak, 4 xotinli|Мужчина, 4 жены
Erkak, ajrashgan|Мужчина, разведён
Erkak, 3 marta ajrashgan|Мужчина, 3 развода
Erkak, beva|Мужчина, вдовец
Erkak, bokira|Мужчина, девственник
Erkak, bepusht|Мужчина, бесплоден
Erkak, 9 bolali|Мужчина, 9 детей
Erkak, xotinboz|Мужчина, бабник
Erkak, alfons|Мужчина, альфонс
Erkak, kuyovto'ra|Мужчина, жених
Erkak, qaynota|Мужчина, тесть
Ayol|Женщина
Ayol, turmush qurmagan|Женщина, не замужем
Ayol, turmushga chiqqan|Женщина, замужем
Ayol, 5 erli|Женщина, 5 мужей
Ayol, ajrashgan|Женщина, разведена
Ayol, 3 marta ajrashgan|Женщина, 3 развода
Ayol, beva|Женщина, вдова
Ayol, bokira|Женщина, девственница
Ayol, bepusht|Женщина, бесплодна
Ayol, 9 bolali|Женщина, 9 детей
Ayol, homilador|Женщина, беременна
Ayol, kelin|Женщина, невеста
Ayol, qaynona|Женщина, свекровь
Ayol, feministka|Женщина, феминистка
Gey|Гей
Lesbiyanka|Лесбиянка
Biseksual|Бисексуал
Panseksual|Пансексуал
Aseksual|Асексуал
Trans erkak|Транс-мужчина
Trans ayol|Транс-женщина
Nobinar|Небинарная персона
Transvestit|Трансвестит
Drag-qirolicha|Дрэг-квин
Germafrodit|Гермафродит
Evnux|Евнух
Gumanoid|Гуманоид
Android|Андроид
Kiborg|Киборг
Klon|Клон
Mutant|Мутант
O'zga sayyoralik|Инопланетянин
Vampir|Вампир
Bo'ri odam|Оборотень
Suv parisi|Русалка
Jodugar|Ведьма
Jin|Джинн
Shayton|Чёрт
Farishta|Ангел
Arvoh|Призрак
Mumiya|Мумия
Neandertal|Неандерталец`);

const SOG=pairs(`Butunlay sog'lom|Полностью здоров
Temirdek immunitet|Железный иммунитет
Ich ketishi|Понос
Qabziyat|Запор
Gemorroy|Геморрой
Gijja|Глисты
Gaz ko'pligi|Метеоризм
Oshqozon yarasi|Язва желудка
Siydik tuta olmaslik|Недержание
Prostatit|Простатит
Impotensiya|Импотенция
Nimfomaniya|Нимфомания
Gonoreya|Гонорея
Sifilis|Сифилис
Xlamidioz|Хламидиоз
Gerpes|Герпес
Qov biti|Лобковые вши
OIV|ВИЧ
Gepatit|Гепатит
Sil|Туберкулёз
O'lat|Чума
Moxov|Проказа
Qutirish|Бешенство
Qichima|Чесотка
Oyoq zamburug'i|Грибок стоп
Alkogolizm|Алкоголизм
Giyohvandlik|Наркомания
Kashandalik|Никотиновая зависимость
O'yinqaroqlik|Игромания
Shizofreniya|Шизофрения
Paranoya|Паранойя
Ikki shaxslilik|Раздвоение личности
Depressiya|Депрессия
Kleptomaniya|Клептомания
Piromaniya|Пиромания
Turett sindromi|Синдром Туретта
Demensiya|Деменция
Amneziya|Амнезия
Lunatizm|Лунатизм
Uyqusizlik|Бессонница
Narkolepsiya|Нарколепсия
Epilepsiya|Эпилепсия
Migren|Мигрень
Astma|Астма
Diabet|Диабет
Gipertoniya|Гипертония
Yurak xastaligi|Больное сердце
Bitta buyrak|Одна почка
Gemofiliya|Гемофилия
Yong'oqqa allergiya|Аллергия на орехи
Changga allergiya|Аллергия на пыль
Ko'rlik|Слепота
Karlik|Глухота
Soqovlik|Немота
Duduqlanish|Заикание
Daltonizm|Дальтонизм
Hid bilmaslik|Не чувствует запахов
Radikulit|Радикулит
Kuchli xurrak|Сильный храп
Rak, 1-bosqich|Рак, 1 стадия`);

const HOB=pairs(`Baliq ovi|Рыбалка
Ovchilik|Охота
Bog'dorchilik|Огород
Qo'ziqorin terish|Сбор грибов
Dorivor o'tlar|Лекарственные травы
Ovqat pishirish|Кулинария
Aroq haydash|Самогоноварение
Pivo tayyorlash|Пивоварение
Nasha o'stirish|Выращивание травки
Tikuvchilik|Шитьё
To'qish|Вязание
Duradgorlik|Работа по дереву
Mashina tuzatish|Ремонт машин
Radio yasash|Сборка радио
3D-bosma|3D-печать
Bomba yasash|Изготовление бомб
Qulf ochish|Взлом замков
Mashina o'g'irlash|Угон машин
Xakerlik|Хакерство
Qurol yig'ish|Коллекция оружия
Kamondan otish|Стрельба из лука
Pichoq otish|Метание ножей
Boks|Бокс
Karate|Карате
Kurash|Борьба
Parkur|Паркур
Tog'ga chiqish|Скалолазание
G'orga tushish|Спелеология
G'avvoslik|Дайвинг
Suzish|Плавание
Yoga|Йога
Fitnes|Фитнес
Futbol|Футбол
Shaxmat|Шахматы
Poker|Покер
Kazino|Казино
Stol o'yinlari|Настольные игры
Kompyuter o'yinlari|Компьютерные игры
Anime|Аниме
Kosplay|Косплей
Gitara chalish|Игра на гитаре
Karaoke|Караоке
Rep o'qish|Рэп
Stendap|Стендап
Fokus ko'rsatish|Фокусы
Gipnoz|Гипноз
Taro|Таро
Ruh chaqirish|Вызов духов
Vudu|Вуду
G'iybat|Сплетни
Tinder|Тиндер
Pikap|Пикап
Sobig'iga yozish|Писать бывшим
Qo'shnilarni kuzatish|Подглядывать за соседями
Nudizm|Нудизм
BDSM|БДСМ
Striptiz raqsi|Танцы на пилоне
Erotik massaj|Эротический массаж
Porno ko'rish|Просмотр порно
Orgiya tashkil qilish|Организация оргий
Ichki kiyim yig'ish|Коллекция чужого белья
Qabriston kezish|Прогулки по кладбищу
Uxlash|Сон`);

const YUK=pairs(`Generator|Генератор
Quyosh paneli|Солнечная панель
Benzin bochkasi|Бочка бензина
Suv bochkasi|Бочка воды
Katta suv filtri|Большой фильтр для воды
Kislorod ballonlari|Баллоны с кислородом
Temir pechka|Печка-буржуйка
Bir mashina o'tin|Машина дров
Bir qop guruch|Мешок риса
Bir qop un|Мешок муки
Bir qop kartoshka|Мешок картошки
Bir quti konserva|Ящик консервов
50 kilo qazi|50 кило казы
Osh qozoni|Казан для плова
Muzlatgich|Холодильник
Samogon apparati|Самогонный аппарат
Bir quti aroq|Ящик водки
Bir quti pivo|Ящик пива
Asboblar sandig'i|Ящик инструментов
Payvandlash apparati|Сварочный аппарат
Qurilish materiallari|Стройматериалы
Tikuv mashinasi|Швейная машинка
Operatsiya stoli|Операционный стол
Tug'ruq kreslosi|Гинекологическое кресло
Nogironlar aravachasi|Инвалидная коляска
Pulemyot|Пулемёт
Bir quti granata|Ящик гранат
Dinamit|Динамит
Harbiy ratsiya|Армейская рация
Server|Сервер
Velosiped|Велосипед
Mototsikl|Мотоцикл
Rezina qayiq|Резиновая лодка
Chodir|Палатка
Tirik qo'y|Живая овца
Sigir|Корова
Echki|Коза
10 ta tovuq|10 куриц
Asalari uyasi|Улей
Eshak|Осёл
Piton|Питон
Rezina qo'g'irchoq|Резиновая кукла
Striptiz ustuni|Пилон
Seks belanchagi|Секс-качели
BDSM to'plami|Набор для БДСМ
Jakuzi|Джакузи
Karavot|Кровать
Divan|Диван
Pianino|Пианино
Karaoke apparati|Караоке-система
Televizor|Телевизор
Kinoproyektor|Кинопроектор
Tobut|Гроб
Skelet|Скелет
Muzlatilgan murda|Замороженный труп
Seyf, kodi noma'lum|Сейф, код неизвестен
Oltin quyma|Слиток золота
Bir chamadon pul|Чемодан денег
O'z haykali|Собственная статуя
Ko'chma hojatxona|Биотуалет`);

const SIR=pairs(`Odam o'ldirgan|Убил человека
Odam go'shti yegan|Ел человечину
Qamoqda 10 yil o'tirgan|Отсидел 10 лет
Qamoqdan qochgan|Сбежал из тюрьмы
Jinnixonadan qochgan|Сбежал из психушки
Qidiruvda|В розыске
Bank o'margan|Ограбил банк
Mafiyadan qarzi bor|Должен мафии
Sobiq josus|Бывший шпион
Sobiq politsiyachi|Бывший полицейский
Sobiq mafiya a'zosi|Бывший мафиози
Urushda qatnashgan|Воевал
Orolda yolg'iz yashagan|Жил один на острове
Bir yil o'rmonda yashagan|Год жил в лесу
Kosmosda bo'lgan|Был в космосе
Shu bunkerni qurgan|Строил этот бункер
Bunkerning kodini biladi|Знает код бункера
Pora berib kelgan|Попал сюда за взятку
Birinchi yordamni biladi|Знает первую помощь
Jarohatni tika oladi|Умеет зашивать раны
5 ta til biladi|Знает 5 языков
Morze alifbosini biladi|Знает азбуку Морзе
Har qanday motorni tuzatadi|Чинит любой мотор
Hamma narsadan aroq qiladi|Гонит самогон из всего
Fotografik xotira|Фотографическая память
Kelajakni ko'radi|Видит будущее
Arvoh ko'radi|Видит призраков
Hayvonlar tilini biladi|Понимает язык зверей
Klinik o'limdan qaytgan|Пережил клиническую смерть
O'z o'limini soxtalashtirgan|Подделал свою смерть
Uni o'zga sayyoraliklar o'g'irlagan|Его похищали пришельцы
Uni yashin urgan|В него била молния
Soxta diplom olgan|Купил диплом
Soxta ism bilan yuradi|Живёт под чужим именем
Diktatorning farzandi|Ребёнок диктатора
Asrab olingan|Приёмный ребёнок
Egizagi bor|Есть близнец
Yashirin bolasi bor|Есть тайный ребёнок
Yashirin oilasi bor|Есть вторая семья
Eng yaqin do'stini sotgan|Предал лучшего друга
Do'stining sevgilisi bilan yotgan|Спал с девушкой друга
Do'stining onasi bilan yotgan|Спал с мамой друга
Boshlig'i bilan yotgan|Спал с начальством
To'yidan qochgan|Сбежал со своей свадьбы
Pornoga tushgan|Снимался в порно
Intim videosi tarqalgan|Интимное видео слили
Eskort bo'lib ishlagan|Работал в эскорте
Hech qachon o'pishmagan|Ни разу не целовался
Jinsini o'zgartirgan|Сменил пол
Buyragini sotgan|Продал почку
Sekta a'zosi|Состоит в секте
Shaytonga sig'inadi|Поклоняется дьяволу
Lotereya yutgan|Выиграл в лотерею
Sobiq millioner|Бывший миллионер
Uysiz yashagan|Был бездомным
Bir oy yuvinmagan|Месяц не мылся
Dushda siyadi|Писает в душе
Yalang'och uxlaydi|Спит голым
Kechasi ovqat o'g'irlaydi|Ворует еду по ночам
Hammaning sirini yozib yuradi|Записывает чужие секреты
Vegan|Веган`);

const TANA=pairs(`Atlet|Атлет
Bodibilder|Бодибилдер
Baquvvat|Крепкий
Chidamli|Выносливый
Egiluvchan|Гибкий
Chaqqon|Ловкий
Oriq|Худой
Teri va suyak|Кожа да кости
Zaif|Хилый
To'la|Полный
Semiz, 150 kilo|Толстый, 150 кило
Pivo qorin|Пивной живот
Bo'yi 2 metr|Рост 2 метра
Bo'yi 1 metr 30|Рост 130 см
Bukri|Горбатый
Oqsoq|Хромой
Yog'och oyoq|Деревянная нога
Bitta qo'l|Одна рука
Temir qo'l|Железная рука
Shisha ko'z|Стеклянный глаз
G'ilay|Косоглазый
Kal|Лысый
Beligacha soch|Волосы до пояса
Beligacha soqol|Борода до пояса
Mo'ylovli|Усатый
Jun bosgan|Волосатый
Qoshi yo'q|Без бровей
Tishi yo'q|Беззубый
Tilla tishli|Золотые зубы
Katta burun|Большой нос
Katta quloq|Большие уши
Yuzida chandiq|Шрам на лице
Boshdan oyoq tatu|Весь в татуировках
Yuzida tatu|Татуировка на лице
Hamma joyida pirsing|Пирсинг везде
Katta dumba|Большая задница
Dumbasi yo'q|Плоская задница
Katta ko'krak|Большая грудь
Silikon ko'krak|Силиконовая грудь
Uchinchi ko'krak|Третья грудь
Silikon lab|Силиконовые губы
Botoks, yuzi qimirlamaydi|Ботокс, лицо не двигается
Gigant penis|Гигантский пенис
Mikropenis|Микропенис
Dumi bor|Есть хвост
Shoxi bor|Есть рога
Olti barmoq|Шесть пальцев
Baliq hidi keladi|Пахнет рыбой
Doim terlaydi|Всегда потный
Oyog'i sasiydi|Воняют ноги
Og'zidan hid keladi|Пахнет изо рта
48-razmer oyoq|48 размер ноги
Albinos|Альбинос
Juda chiroyli|Очень красивый
Juda xunuk|Очень страшный
Yosh ko'rinadi|Выглядит моложе
Bolalar ovozi|Детский голос`);

const XAR=pairs(`Rahbar|Лидер
Mehribon|Добрый
Sovuqqon|Хладнокровный
Jasur|Смелый
Qo'rqoq|Трус
Vahimachi|Паникёр
Jahldor|Вспыльчивый
Urushqoq|Драчун
Shafqatsiz|Жестокий
Qasoskor|Мстительный
Rashkchi|Ревнивый
Xudbin|Эгоист
Ziqna|Жадный
Saxiy|Щедрый
Dangasa|Лентяй
Mehnatkash|Трудоголик
Yolg'onchi|Врун
Rostgo'y|Правдоруб
Ayyor|Хитрый
Laqma|Наивный
Ikkiyuzlamachi|Двуличный
Sotqin|Предатель
Sodiq|Верный
Xushomadgo'y|Подлиза
Manipulyator|Манипулятор
Diplomat|Дипломат
G'iybatchi|Сплетник
Maqtanchoq|Хвастун
Mahmadona|Всезнайка
Ezma|Болтун
Indamas|Молчун
Hazilkash|Шутник
Zerikarli|Зануда
Yig'loqi|Плакса
Injiq|Капризный
Qaysar|Упрямый
Sabrli|Терпеливый
Optimist|Оптимист
Pessimist|Пессимист
Romantik|Романтик
Shahvatparast|Похотливый
Uyatchan|Стеснительный
Uyatsiz|Бесстыжий
Mutaassib|Фанатик
Tartibli|Чистюля
Iflos|Грязнуля
Parishonxotir|Рассеянный
Tentak|Чокнутый
Dono|Мудрый
Ahmoq|Тупой
Onasining erkasi|Маменькин сынок
Psixopat|Психопат`);

const QOR=pairs(`Hech narsadan qo'rqmaydi|Ничего не боится
Tor joy|Тесные места
Qorong'i|Темнота
Balandlik|Высота
Suv|Вода
Olov|Огонь
Qon|Кровь
Ukol|Уколы
Shifokorlar|Врачи
Mikroblar|Микробы
O'lim|Смерть
Murdalar|Трупы
Arvohlar|Призраки
Qabriston|Кладбище
Tiriklayin ko'milish|Быть похороненным заживо
Yolg'izlik|Одиночество
Olomon|Толпа
Begonalar|Незнакомцы
Sukunat|Тишина
Baland ovoz|Громкие звуки
Momaqaldiroq|Гроза
Qurol|Оружие
Itlar|Собаки
Mushuklar|Кошки
Kalamushlar|Крысы
Suvaraklar|Тараканы
O'rgimchaklar|Пауки
Ilonlar|Змеи
Qushlar|Птицы
Asalarilar|Пчёлы
Masxarabozlar|Клоуны
Qo'g'irchoqlar|Куклы
Ko'zgular|Зеркала
Robotlar|Роботы
O'zga sayyoraliklar|Инопланетяне
Erkaklar|Мужчины
Ayollar|Женщины
Chiroyli odamlar|Красивые люди
Bolalar|Дети
Homiladorlik|Беременность
Nikoh|Брак
Seks|Секс
Yalang'och odamlar|Голые люди
Quchoqlash|Объятия
Qaynona|Тёща
Sobiqlar|Бывшие
Politsiya|Полиция
Soliqchilar|Налоговики
Ish|Работа
Sovun|Мыло
Hojatxona|Туалет
O'z hidi|Собственный запах
Qarish|Старость
13 raqami|Число 13
Telefonsiz qolish|Остаться без телефона`);

const RYU=pairs(`Aptechka|Аптечка
Antibiotik|Антибиотики
Og'riq qoldiruvchi|Обезболивающее
Jarroh asboblari|Хирургические инструменты
Protivogaz|Противогаз
Dozimetr|Дозиметр
Fonar|Фонарь
Shamlar|Свечи
Gugurt|Спички
Ratsiya|Рация
Kompas va xarita|Компас и карта
Noutbuk|Ноутбук
Powerbank|Пауэрбанк
Internetsiz telefon|Телефон без интернета
Asboblar|Инструменты
Bolta|Топор
Arqon|Верёвка
Skotch|Скотч
Otmichkalar|Отмычки
O't o'chirgich|Огнетушитель
Pichoq|Нож
To'pponcha|Пистолет
Avtomat|Автомат
Granata|Граната
Elektroshoker|Электрошокер
Kamon|Лук со стрелами
Qarmoq|Удочка
Qopqon|Капкан
Sabzavot urug'lari|Семена овощей
Nasha urug'i|Семена травки
Shokolad|Шоколад
Bir kilo qurt|Кило курта
Choy va qand|Чай и сахар
Qahva|Кофе
Aroq|Водка
Bir blok sigaret|Блок сигарет
Bir qop kokain|Мешок кокаина
Mushuk|Кот
Kuchuk bola|Щенок
Kalamush|Крыса
Ilon|Змея
Prezervativ|Презервативы
Viagra|Виагра
Vibrator|Вибратор
Naruchnik|Наручники
Qamchi|Плётка
Porno jurnal|Порножурнал
Homiladorlik testi|Тест на беременность
Klizma|Клизма
Tualet qog'ozi|Туалетная бумага
Pampers|Подгузники
Eski trusik|Старые трусы
Sovun|Мыло
Karta kolodasi|Колода карт
Vudu qo'g'irchog'i|Кукла вуду
Kesilgan barmoq|Отрезанный палец
Kimningdir kuli|Чей-то прах
Soxta pasport|Поддельный паспорт
Qalin adyol|Тёплое одеяло
Omon qolish kitobi|Книга о выживании
Bo'sh|Пустой`);

/* ---- maxsus kartalar: hammasi o'zi ishlaydi ---- */
// kod, matn, matn(ru), o'yinchi tanlash kerakmi
const SP=[];
const spk=(c,ks,u,r,t)=>ks.forEach(k=>SP.push([c+k,u.replace("#",CAT[k][0]),r.replace("#",CAT[k][1]),t]));
spk("swap",[0,1,2,3,4,5,6,9],"Tanlagan o'yinchingiz bilan «#» kartasini almashasiz.","Обменяйтесь картой «#» с выбранным игроком.",1);
spk("shuf",[0,1,2,3,6,7,8],"Hammaning «#» kartasi aralashib ketadi.","Карты «#» у всех перемешиваются.",0);
spk("all",[0,1,2,5,7,8,9],"Hamma «#» kartasini ochadi.","Все открывают карту «#».",0);
spk("me",[0,2,3,6,9],"Sizning «#» kartangiz yangisiga almashadi.","Ваша карта «#» меняется на новую.",0);
spk("him",[0,2,4,6,9],"Tanlagan o'yinchingizning «#» kartasi yangisiga almashadi va ochiladi.","Карта «#» выбранного игрока меняется на новую и открывается.",1);
SP.push(
["take4","Tanlagan o'yinchingizning katta yukini o'g'irlaysiz.","Крадёте крупный багаж выбранного игрока.",1],
["take9","Tanlagan o'yinchingizning ryukzagini o'g'irlaysiz.","Крадёте рюкзак выбранного игрока.",1],
["show","Tanlagan o'yinchingizning ikkita yopiq kartasi hammaga ochiladi.","Две закрытые карты выбранного игрока открываются всем.",1],
["peek","Tanlagan o'yinchingizning hamma yopiq kartalarini faqat siz ko'rasiz.","Вы тайно видите все закрытые карты выбранного игрока.",1],
["shield","Keyingi ovozda sizga qarshi ovozlar sanalmaydi.","На ближайшем голосовании голоса против вас не считаются.",0],
["guard","Keyingi ovozda tanlagan o'yinchingizni chiqarib bo'lmaydi.","На ближайшем голосовании выбранного игрока выгнать нельзя.",1],
["dbl","Keyingi ovozda sizning ovozingiz 2 ta bo'ladi.","На ближайшем голосовании ваш голос считается за два.",0],
["mute","Tanlagan o'yinchingiz keyingi ovozda qatnashmaydi.","Выбранный игрок пропускает ближайшее голосование.",1],
["add1","Keyingi ovozda tanlagan o'yinchingizga 1 ta ovoz qo'shiladi.","На ближайшем голосовании выбранный игрок получает 1 лишний голос.",1],
["add2","Keyingi ovozda tanlagan o'yinchingizga 2 ta ovoz qo'shiladi.","На ближайшем голосовании выбранный игрок получает 2 лишних голоса.",1],
["minus","Keyingi ovozda sizdan 2 ta ovoz olib tashlanadi.","На ближайшем голосовании с вас снимаются 2 голоса.",0],
["cancel","Ovoz natijasi bekor bo'ladi va hamma qayta ovoz beradi. Ovozlar sanalganda ishlaydi.","Итог голосования отменяется, все голосуют заново. Работает при подсчёте голосов.",0],
["back","Oxirgi chiqarilgan o'yinchi bunkerga qaytadi.","Последний изгнанный возвращается в бункер.",0],
["more","Bahsga yana 1 daqiqa qo'shiladi. Bahs paytida ishlaydi.","К спору добавляется минута. Работает во время спора.",0],
["less","Bahs 10 soniyadan keyin tugaydi. Bahs paytida ishlaydi.","Спор закончится через 10 секунд. Работает во время спора.",0],
["fix","Bunkerdagi buzilgan xona tuzaladi.","Сломанная комната бункера снова работает.",0],
["sing","Tanlagan o'yinchingiz o'zini qo'shiq aytib himoya qiladi.","Выбранный игрок защищает себя песней.",1],
["true","Tanlagan o'yinchingizga bitta savol bering, u rostini aytadi.","Задайте выбранному игроку вопрос, он ответит честно.",1],
["hush","Tanlagan o'yinchingiz shu raund oxirigacha jim turadi.","Выбранный игрок молчит до конца раунда.",1],
["love","Tanlagan o'yinchingiz sizni 30 soniya maqtaydi.","Выбранный игрок 30 секунд вас хвалит.",1],
["text","Tanlagan o'yinchingiz oxirgi yozgan xabarini ovoz chiqarib o'qiydi.","Выбранный игрок читает вслух своё последнее сообщение.",1],
["sit","Tanlagan o'yinchingiz 10 marta o'tirib-turadi.","Выбранный игрок приседает 10 раз.",1],
["kiss","Tanlagan o'yinchingiz sobig'i haqida 1 ta sir aytadi.","Выбранный игрок рассказывает один секрет о бывших.",1]);
const DECK=[KASB,JINS,SOG,HOB,YUK,SIR,TANA,XAR,QOR,RYU,SP,SP];

/* ---- bunker xonalari: nomi, ruscha, belgisi ---- */
const BUN=pairs(`Bitta keng krovat|Одна широкая кровать|bed
Eshiksiz hojatxona|Туалет без двери|wc
Ikki kishilik dush|Душ на двоих|wat
Issiqxona|Теплица|leaf
Konserva ombori|Склад консервов|food
Bir tonna grechka|Тонна гречки|food
It ovqati ombori|Склад собачьего корма|food
Sharob yerto'lasi|Винный погреб|bot
Aroq zavodi|Водочный завод|bot
Jarrohlik xonasi|Операционная|med
Dorixona|Аптека|med
Laboratoriya|Лаборатория|lab
Qurolxona|Оружейная|gun
Ustaxona|Мастерская|tool
Dizel generator|Дизельный генератор|pow
Velosiped-generator|Велосипед-генератор|pow
Quduq|Колодец|wat
Basseyn|Бассейн|wat
Sauna|Сауна|fire
Kutubxona|Библиотека|book
Kinozal|Кинозал|fun
Karaoke xonasi|Караоке-комната|fun
Striptiz zali|Стриптиз-зал|fun
Sport zali|Спортзал|tool
Bolalar xonasi|Детская|bed
Radioxona|Радиорубка|rad
Kuzatuv kameralari|Камеры наблюдения|eye
Tovuqxona|Курятник|leaf
Kalamushlar uyasi|Крысиное гнездо|skull
Eski murdalar xonasi|Комната со старыми трупами|skull
Qamoq kamerasi|Тюремная камера|lock
Qulflangan xona|Запертая комната|lock
Qizil tugma|Красная кнопка|eye
Yashirin chiqish|Тайный выход|lock
Notanish uysiz odam|Незнакомый бомж|bed
Kapsula: 1 kishini muzlatadi|Капсула: морозит 1 человека|med`);
