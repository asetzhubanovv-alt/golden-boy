import type { Language } from "@/lib/messages";
import { categoryTranslationKey } from "@/lib/messages";
import type { Item } from "@/lib/items";

type LocalizedText = Record<Language, string>;

type LocalizedDemoItem = {
  id: string;
  title: LocalizedText;
  categoryKey: string;
  place: LocalizedText;
  details: LocalizedText;
};

const localizedDemoItems: LocalizedDemoItem[] = [
  {
    id: "adcf2e70-dd58-418d-8553-5f7777b4b2eb",
    title: {
      ru: "Смарт-часы с белым ремешком",
      kk: "Ақ баулы смарт-сағат",
      en: "Smartwatch with a white band",
    },
    categoryKey: "other",
    place: {
      ru: "Коворкинг, 2 этаж",
      kk: "Коворкинг, 2-қабат",
      en: "Coworking space, 2nd floor",
    },
    details: {
      ru: "Потерял(а) серебристые смарт-часы с белым ремешком. Возможно, оставил(а) на столе у окна. Буду благодарен(на) за помощь!",
      kk: "Ақ бауы бар күміс түсті смарт-сағатымды жоғалтып алдым. Терезе жанындағы үстелде қалдыруым мүмкін. Көмектескеніңізге рақмет!",
      en: "I lost a silver smartwatch with a white band, possibly on the table by the window. I'd be grateful for any help!",
    },
  },
  {
    id: "fed58e5d-21e1-4fbb-a7bd-104d11a71222",
    title: {
      ru: "Тёмно-синий рюкзак",
      kk: "Қою көк арқа сөмке",
      en: "Navy backpack",
    },
    categoryKey: "bags",
    place: {
      ru: "Столовая, у окна",
      kk: "Асхана, терезе жанында",
      en: "Cafeteria, by the window",
    },
    details: {
      ru: "Нашёл(ла) тёмно-синий рюкзак у окна в столовой. Внутри тетради и зарядное устройство. Передал(а) сотруднику на кассе.",
      kk: "Асханадағы терезе жанынан қою көк арқа сөмке таптым. Ішінде дәптерлер мен қуаттағыш бар. Кассирге тапсырдым.",
      en: "I found a navy backpack by the cafeteria window. It contains notebooks and a charger. I handed it to the cashier.",
    },
  },
  {
    id: "7bf215eb-8807-4bb4-85b7-723570507c91",
    title: {
      ru: "Солнцезащитные очки в тонкой оправе",
      kk: "Жұқа жақтаулы күннен қорғайтын көзілдірік",
      en: "Sunglasses with a slim frame",
    },
    categoryKey: "other",
    place: {
      ru: "Аудитория 214",
      kk: "214-аудитория",
      en: "Room 214",
    },
    details: {
      ru: "Оставил(а) круглые солнцезащитные очки с тонкой золотистой оправой после лекции. Если нашли, пожалуйста, напишите.",
      kk: "Дәрістен кейін жұқа алтын түсті жақтауы бар дөңгелек көзілдірігімді қалдырып кеттім. Тапсаңыз, хабарласыңыз.",
      en: "I left round sunglasses with a slim gold-colored frame after a lecture. Please get in touch if you found them.",
    },
  },
  {
    id: "059d4bde-c76e-4aaf-9363-05e037a7224a",
    title: {
      ru: "Фотоаппарат с чёрным ремешком",
      kk: "Қара баулы фотоаппарат",
      en: "Camera with a black strap",
    },
    categoryKey: "electronics",
    place: {
      ru: "Библиотека, стойка выдачи",
      kk: "Кітапхана, кітап беру орны",
      en: "Library, circulation desk",
    },
    details: {
      ru: "Нашёл(ла) фотоаппарат в читальном зале. Чтобы забрать, опишите модель и снимок на экране заставки — вещь оставлена у администратора.",
      kk: "Оқу залынан фотоаппарат таптым. Алу үшін моделін және экрандағы суретті сипаттаңыз — зат әкімшіде.",
      en: "I found a camera in the reading room. To claim it, describe the model and the image on its screen. It's with the librarian.",
    },
  },
  {
    id: "8c977ea2-204f-49d8-b077-b517678a12f1",
    title: {
      ru: "Красная сумка через плечо",
      kk: "Қызыл иық сөмкесі",
      en: "Red shoulder bag",
    },
    categoryKey: "bags",
    place: {
      ru: "Спортивный зал, раздевалка",
      kk: "Спорт залы, киім ауыстыратын бөлме",
      en: "Gym, changing room",
    },
    details: {
      ru: "Сумку нашли после тренировки в раздевалке. Внутри личных документов нет. Передал(а) дежурному администратору спортзала.",
      kk: "Жаттығудан кейін киім ауыстыратын бөлмеден сөмке табылды. Ішінде жеке құжаттар жоқ. Спорт залының әкімшісіне тапсырдым.",
      en: "This bag was found in the changing room after a workout. It has no personal documents inside. I handed it to the gym attendant.",
    },
  },
  {
    id: "1e024545-4602-4dd6-80c1-db0f2acc1e22",
    title: {
      ru: "Красный кроссовок, левый",
      kk: "Қызыл кроссовка, сол аяқтікі",
      en: "Red left sneaker",
    },
    categoryKey: "clothes",
    place: {
      ru: "Стадион, беговая дорожка",
      kk: "Стадион, жүгіру жолы",
      en: "Stadium, running track",
    },
    details: {
      ru: "После тренировки не нашёл(ла) один красный кроссовок. Возможно, остался возле беговой дорожки или трибун.",
      kk: "Жаттығудан кейін бір қызыл кроссовкамды таба алмадым. Жүгіру жолының немесе мінбердің жанында қалуы мүмкін.",
      en: "I couldn't find one red sneaker after a workout. It may be near the running track or the stands.",
    },
  },
  {
    id: "23ce0803-507d-4e80-b611-a828b90eb7aa",
    title: {
      ru: "Серебристый ноутбук в чехле",
      kk: "Қаптағы күміс түсті ноутбук",
      en: "Silver laptop in a sleeve",
    },
    categoryKey: "electronics",
    place: {
      ru: "Коворкинг, стол у окна",
      kk: "Коворкинг, терезе жанындағы үстел",
      en: "Coworking space, table by the window",
    },
    details: {
      ru: "Забыл(а) ноутбук в сером тканевом чехле. На крышке маленькая наклейка-звезда. За возврат предусмотрено вознаграждение.",
      kk: "Сұр матадан тігілген қаптағы ноутбугымды ұмытып кеттім. Қақпағында кішкентай жұлдыз жапсырмасы бар. Қайтарғаны үшін сыйақы беріледі.",
      en: "I left a laptop in a gray fabric sleeve. There's a small star sticker on the lid. A reward is offered for its return.",
    },
  },
  {
    id: "5e271b86-9d99-48dc-b7c8-5ccc5378354c",
    title: {
      ru: "Зелёная бутылка для воды",
      kk: "Жасыл су бөтелкесі",
      en: "Green water bottle",
    },
    categoryKey: "other",
    place: {
      ru: "Главный корпус, аудитория 105",
      kk: "Бас корпус, 105-аудитория",
      en: "Main building, room 105",
    },
    details: {
      ru: "Зелёную многоразовую бутылку оставили после занятия. Она у охраны главного корпуса — назовите аудиторию и примерное время.",
      kk: "Сабақтан кейін жасыл көп рет қолданылатын бөтелке қалды. Ол бас корпустың күзетінде — аудитория мен уақытын айтыңыз.",
      en: "A green reusable bottle was left after class. It's with security at the main building; mention the room and approximate time to claim it.",
    },
  },
  {
    id: "cd59bf49-0acb-40ab-85d3-be7e10bbbe80",
    title: {
      ru: "Чёрные накладные наушники",
      kk: "Қара үлкен құлаққап",
      en: "Black over-ear headphones",
    },
    categoryKey: "headphones",
    place: {
      ru: "Остановка у университета",
      kk: "Университет жанындағы аялдама",
      en: "Bus stop by the university",
    },
    details: {
      ru: "Потерял(а) чёрные беспроводные наушники. Последний раз видел(а) их в автобусе по дороге в университет. Чехол без наклеек.",
      kk: "Қара сымсыз құлаққаптарымды жоғалтып алдым. Университетке бара жатқан автобуста көрдім. Қабында жапсырма жоқ.",
      en: "I lost black wireless headphones, last seen on the bus on my way to campus. The case has no stickers.",
    },
  },
  {
    id: "9b296a92-8256-4eb9-b660-49a85579cbcd",
    title: {
      ru: "Клетчатая тетрадь с конспектами",
      kk: "Дәріс жазбалары бар торкөз дәптер",
      en: "Grid notebook with lecture notes",
    },
    categoryKey: "books",
    place: {
      ru: "Кафетерий, стол у входа",
      kk: "Кафетерий, кіреберіс жанындағы үстел",
      en: "Cafeteria, table by the entrance",
    },
    details: {
      ru: "Нашёл(ла) тетрадь в клетку с конспектами лекций. На первой странице есть подпись — для проверки назовите её сотруднику кафетерия.",
      kk: "Дәріс жазбалары бар торкөз дәптер таптым. Бірінші бетінде аты-жөні жазылған — кафетерий қызметкеріне айтып тексеріңіз.",
      en: "I found a grid notebook with lecture notes. There's a name on the first page; tell it to the cafeteria staff to claim it.",
    },
  },
  {
    id: "blue-headphones",
    title: { ru: "Наушники Sony", kk: "Sony құлаққаптары", en: "Sony headphones" },
    categoryKey: "electronics",
    place: { ru: "Библиотека, 2 этаж", kk: "Кітапхана, 2-қабат", en: "Library, 2nd floor" },
    details: {
      ru: "Синие беспроводные наушники в чехле. Последний раз видел(а) в читальном зале.",
      kk: "Көк түсті сымсыз құлаққап қаптамасында. Соңғы рет оқу залында көрдім.",
      en: "Blue wireless headphones in a case. Last seen in the reading room.",
    },
  },
  {
    id: "student-card",
    title: { ru: "Студенческий билет", kk: "Студенттік куәлік", en: "Student ID" },
    categoryKey: "documents",
    place: { ru: "Главный корпус, холл", kk: "Бас корпус, кіреберіс", en: "Main building, lobby" },
    details: {
      ru: "Нашёл(ла) студенческий билет у входа в главный корпус. Передал(а) на стойку охраны.",
      kk: "Бас корпустың кіреберісінен студенттік куәлікті таптым. Күзет орнына тапсырдым.",
      en: "Found a student ID by the main entrance. I left it at the security desk.",
    },
  },
  {
    id: "keychain",
    title: { ru: "Связка ключей с брелоком", kk: "Салпыншақты кілттер", en: "Key ring with charm" },
    categoryKey: "keys",
    place: { ru: "Корпус Б, аудитория 204", kk: "Б корпусы, 204-аудитория", en: "Building B, room 204" },
    details: {
      ru: "Три ключа на кольце и небольшой зелёный брелок. Оставил(а) у охраны корпуса.",
      kk: "Сақинаға үш кілт және кішкентай жасыл салпыншақ тағылған. Корпус күзетіне қалдырдым.",
      en: "Three keys on a ring and a small green charm. Left with the building security.",
    },
  },
  {
    id: "black-backpack",
    title: { ru: "Чёрный рюкзак", kk: "Қара арқа сөмке", en: "Black backpack" },
    categoryKey: "bags",
    place: { ru: "Спортивный зал", kk: "Спорт залы", en: "Gym" },
    details: {
      ru: "Небольшой чёрный рюкзак с нашивкой. Внутри были конспекты и зарядка.",
      kk: "Жапсырмасы бар шағын қара арқа сөмке. Ішінде дәріс жазбалары мен қуаттағыш бар.",
      en: "A small black backpack with a patch. It had notes and a charger inside.",
    },
  },
  {
    id: "chemistry-notes",
    title: { ru: "Тетрадь по химии", kk: "Химия дәптері", en: "Chemistry notebook" },
    categoryKey: "books",
    place: { ru: "Кафетерий", kk: "Асхана", en: "Cafeteria" },
    details: {
      ru: "Клетчатая тетрадь с записями по органической химии. Уже ждёт владельца у администратора.",
      kk: "Тор көз дәптерде органикалық химия жазбалары бар. Дәптер әкімшіде, иесін күтуде.",
      en: "A graph notebook with organic chemistry notes. It is waiting with the administrator.",
    },
  },
  {
    id: "silver-ring",
    title: { ru: "Серебряное кольцо", kk: "Күміс сақина", en: "Silver ring" },
    categoryKey: "other",
    place: { ru: "Корпус А, аудитория 108", kk: "А корпусы, 108-аудитория", en: "Building A, room 108" },
    details: {
      ru: "Небольшое серебристое кольцо найдено после пары. Напишите, если это ваша вещь.",
      kk: "Шағын күміс түсті сақина сабақтан кейін табылды. Сіздікі болса, жазыңыз.",
      en: "A small silver ring was found after class. Write if it’s yours.",
    },
  },
];

export function localizeDemoItem(item: Item, language: Language) {
  const demoItem = localizedDemoItems.find((entry) => entry.id === item.id);

  return {
    title: demoItem?.title[language] ?? item.title,
    place: demoItem?.place[language] ?? item.place,
    details: demoItem?.details[language] ?? item.details,
    categoryKey:
      demoItem?.categoryKey ??
      categoryTranslationKey(item.category)?.replace("category.", ""),
  };
}
