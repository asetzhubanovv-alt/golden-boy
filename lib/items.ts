import { getSupabaseClient } from "@/lib/supabase";

export type ItemType = "lost" | "found";
export type ItemStatus = "searching" | "found" | "returned";
export type ItemLocation = {
  address: string;
  latitude: number | null;
  longitude: number | null;
};

export type Item = {
  id: string;
  title: string;
  category: string;
  type: ItemType;
  place: string;
  latitude?: number | null;
  longitude?: number | null;
  date?: string;
  createdAt?: string;
  daysAgo: number;
  time: string;
  status: ItemStatus;
  art: string;
  symbol: string;
  details: string;
  imageDataUrl?: string;
  imageDataUrls?: string[];
  price?: number | null;
  rewardAmount?: number | null;
  ownerId?: string;
  ownerUsername?: string;
  ownerFullName?: string;
  ownerVerified?: boolean;
};

export type ItemReport = {
  id: string;
  itemId: string;
  reason: string;
  createdAt: string;
};

export const ITEM_CATEGORIES = [
  "Документы",
  "Телефон",
  "Ключи",
  "Наушники",
  "Одежда",
  "Сумки",
  "Другое",
  "Электроника",
  "Книги",
] as const;

export const DEMO_ITEMS: Item[] = [
  {
    id: "adcf2e70-dd58-418d-8553-5f7777b4b2eb",
    title: "Смарт-часы с белым ремешком",
    category: "Другое",
    type: "lost",
    place: "Коворкинг, 2 этаж",
    daysAgo: 0,
    time: "14:20",
    status: "searching",
    art: "art-rose",
    symbol: "○",
    imageDataUrl: "/demo-items/lost-smartwatch.jpg",
    rewardAmount: 10000,
    details:
      "Потерял(а) серебристые смарт-часы с белым ремешком. Возможно, оставил(а) на столе у окна. Буду благодарен(на) за помощь!",
  },
  {
    id: "fed58e5d-21e1-4fbb-a7bd-104d11a71222",
    title: "Тёмно-синий рюкзак",
    category: "Сумки",
    type: "found",
    place: "Столовая, у окна",
    daysAgo: 0,
    time: "13:45",
    status: "searching",
    art: "art-lilac",
    symbol: "▣",
    imageDataUrl: "/demo-items/found-backpack.jpg",
    details:
      "Нашёл(ла) тёмно-синий рюкзак у окна в столовой. Внутри тетради и зарядное устройство. Передал(а) сотруднику на кассе.",
  },
  {
    id: "7bf215eb-8807-4bb4-85b7-723570507c91",
    title: "Солнцезащитные очки в тонкой оправе",
    category: "Другое",
    type: "lost",
    place: "Аудитория 214",
    daysAgo: 1,
    time: "16:10",
    status: "searching",
    art: "art-rose",
    symbol: "○",
    imageDataUrl: "/demo-items/lost-sunglasses.jpg",
    details:
      "Оставил(а) круглые солнцезащитные очки с тонкой золотистой оправой после лекции. Если нашли, пожалуйста, напишите.",
  },
  {
    id: "059d4bde-c76e-4aaf-9363-05e037a7224a",
    title: "Фотоаппарат с чёрным ремешком",
    category: "Электроника",
    type: "found",
    place: "Библиотека, стойка выдачи",
    daysAgo: 1,
    time: "11:30",
    status: "searching",
    art: "art-blue",
    symbol: "♫",
    imageDataUrl: "/demo-items/found-camera.jpg",
    details:
      "Нашёл(ла) фотоаппарат в читальном зале. Чтобы забрать, опишите модель и снимок на экране заставки — вещь оставлена у администратора.",
  },
  {
    id: "8c977ea2-204f-49d8-b077-b517678a12f1",
    title: "Красная сумка через плечо",
    category: "Сумки",
    type: "found",
    place: "Спортивный зал, раздевалка",
    daysAgo: 2,
    time: "19:05",
    status: "searching",
    art: "art-lilac",
    symbol: "▣",
    imageDataUrl: "/demo-items/found-red-bag.jpg",
    details:
      "Сумку нашли после тренировки в раздевалке. Внутри личных документов нет. Передал(а) дежурному администратору спортзала.",
  },
  {
    id: "1e024545-4602-4dd6-80c1-db0f2acc1e22",
    title: "Красный кроссовок, левый",
    category: "Одежда",
    type: "lost",
    place: "Стадион, беговая дорожка",
    daysAgo: 2,
    time: "18:25",
    status: "searching",
    art: "art-lilac",
    symbol: "◈",
    imageDataUrl: "/demo-items/lost-red-sneaker.jpg",
    details:
      "После тренировки не нашёл(ла) один красный кроссовок. Возможно, остался возле беговой дорожки или трибун.",
  },
  {
    id: "23ce0803-507d-4e80-b611-a828b90eb7aa",
    title: "Серебристый ноутбук в чехле",
    category: "Электроника",
    type: "lost",
    place: "Коворкинг, стол у окна",
    daysAgo: 3,
    time: "15:50",
    status: "searching",
    art: "art-blue",
    symbol: "♫",
    imageDataUrl: "/demo-items/lost-laptop.jpg",
    rewardAmount: 20000,
    details:
      "Забыл(а) ноутбук в сером тканевом чехле. На крышке маленькая наклейка-звезда. За возврат предусмотрено вознаграждение.",
  },
  {
    id: "5e271b86-9d99-48dc-b7c8-5ccc5378354c",
    title: "Зелёная бутылка для воды",
    category: "Другое",
    type: "found",
    place: "Главный корпус, аудитория 105",
    daysAgo: 3,
    time: "12:15",
    status: "searching",
    art: "art-rose",
    symbol: "○",
    imageDataUrl: "/demo-items/found-water-bottle.jpg",
    details:
      "Зелёную многоразовую бутылку оставили после занятия. Она у охраны главного корпуса — назовите аудиторию и примерное время.",
  },
  {
    id: "cd59bf49-0acb-40ab-85d3-be7e10bbbe80",
    title: "Чёрные накладные наушники",
    category: "Наушники",
    type: "lost",
    place: "Остановка у университета",
    daysAgo: 4,
    time: "09:40",
    status: "searching",
    art: "art-blue",
    symbol: "♫",
    imageDataUrl: "/demo-items/lost-headphones.jpg",
    rewardAmount: 5000,
    details:
      "Потерял(а) чёрные беспроводные наушники. Последний раз видел(а) их в автобусе по дороге в университет. Чехол без наклеек.",
  },
  {
    id: "9b296a92-8256-4eb9-b660-49a85579cbcd",
    title: "Клетчатая тетрадь с конспектами",
    category: "Книги",
    type: "found",
    place: "Кафетерий, стол у входа",
    daysAgo: 5,
    time: "14:05",
    status: "searching",
    art: "art-yellow",
    symbol: "✎",
    imageDataUrl: "/demo-items/found-notebook.jpg",
    details:
      "Нашёл(ла) тетрадь в клетку с конспектами лекций. На первой странице есть подпись — для проверки назовите её сотруднику кафетерия.",
  },
  {
    id: "blue-headphones",
    title: "Наушники Sony",
    category: "Электроника",
    type: "lost",
    place: "Библиотека, 2 этаж",
    daysAgo: 0,
    time: "12:40",
    status: "searching",
    art: "art-blue",
    symbol: "♫",
    details:
      "Синие беспроводные наушники в чехле. Последний раз видел(а) в читальном зале.",
  },
  {
    id: "student-card",
    title: "Студенческий билет",
    category: "Документы",
    type: "found",
    place: "Главный корпус, холл",
    daysAgo: 0,
    time: "11:15",
    status: "searching",
    art: "art-peach",
    symbol: "ID",
    details:
      "Нашёл(ла) студенческий билет у входа в главный корпус. Передал(а) на стойку охраны.",
  },
  {
    id: "keychain",
    title: "Связка ключей с брелоком",
    category: "Ключи",
    type: "found",
    place: "Корпус Б, аудитория 204",
    daysAgo: 1,
    time: "16:20",
    status: "searching",
    art: "art-green",
    symbol: "✳",
    details:
      "Три ключа на кольце и небольшой зелёный брелок. Оставил(а) у охраны корпуса.",
  },
  {
    id: "black-backpack",
    title: "Чёрный рюкзак",
    category: "Сумки",
    type: "lost",
    place: "Спортивный зал",
    daysAgo: 2,
    time: "18:05",
    status: "searching",
    art: "art-lilac",
    symbol: "▣",
    details:
      "Небольшой чёрный рюкзак с нашивкой. Внутри были конспекты и зарядка.",
  },
  {
    id: "chemistry-notes",
    title: "Тетрадь по химии",
    category: "Книги",
    type: "found",
    place: "Кафетерий",
    daysAgo: 3,
    time: "13:30",
    status: "returned",
    art: "art-yellow",
    symbol: "✎",
    details:
      "Клетчатая тетрадь с записями по органической химии. Уже ждёт владельца у администратора.",
  },
  {
    id: "silver-ring",
    title: "Серебряное кольцо",
    category: "Другое",
    type: "found",
    place: "Корпус А, аудитория 108",
    daysAgo: 5,
    time: "10:10",
    status: "searching",
    art: "art-rose",
    symbol: "○",
    details:
      "Небольшое серебристое кольцо найдено после пары. Напишите, если это ваша вещь.",
  },
];

type ItemRow = {
  id: string;
  user_id: string;
  title: string;
  category: string;
  type: ItemType;
  location: string;
  latitude: number | null;
  longitude: number | null;
  date: string;
  photos: string[];
  price: number | null;
  reward_amount: number | string | null;
  status: "active" | "returned" | "hidden";
  description: string;
  created_at: string;
  profiles: {
    username: string;
    full_name: string;
    is_verified: boolean;
  } | null;
};

function notifyItemsChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("foundly-items-updated"));
  }
}

function fromItemRow(row: ItemRow): Item {
  const { art, symbol } = getItemArt(row.category);
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    type: row.type,
    place: row.location,
    latitude: row.latitude,
    longitude: row.longitude,
    date: row.date,
    createdAt: row.created_at,
    daysAgo: getDaysAgo(row.date),
    time: new Intl.DateTimeFormat("ru-RU", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(row.created_at)),
    status: row.status === "returned" ? "returned" : "searching",
    art,
    symbol,
    details: row.description,
    ...(row.photos[0]
      ? { imageDataUrl: row.photos[0], imageDataUrls: row.photos }
      : {}),
    price: row.price,
    rewardAmount: row.reward_amount == null ? null : Number(row.reward_amount),
    ownerId: row.user_id,
    ownerUsername: row.profiles?.username,
    ownerFullName: row.profiles?.full_name,
    ownerVerified: row.profiles?.is_verified ?? false,
  };
}

const itemSelection =
  "id,user_id,title,category,type,location,latitude,longitude,date,photos,price,reward_amount,status,description,created_at,profiles!items_user_profile_fkey(username,full_name,is_verified)";

function isValidCoordinates(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
): latitude is number {
  return (
    typeof latitude === "number" &&
    typeof longitude === "number" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

function validateCoordinates(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
): void {
  if (!isValidCoordinates(latitude, longitude)) {
    throw new Error("Выберите корректное местоположение на карте.");
  }
}

function normalizePrice(price: number | null | undefined): number | null {
  if (price === null || price === undefined) return null;
  if (
    !Number.isFinite(price) ||
    price < 0 ||
    price > 9_999_999_999.99 ||
    Number(price.toFixed(2)) !== price
  ) {
    throw new Error("Цена должна быть неотрицательной и содержать не более двух знаков после запятой.");
  }
  return price;
}

function normalizeRewardAmount(
  amount: number | null | undefined,
  type: ItemType,
): number | null {
  if (amount === null || amount === undefined) return null;
  if (type !== "lost") {
    throw new Error("Вознаграждение можно указать только для потерянной вещи.");
  }
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 999_999_999_999) {
    throw new Error("Сумма вознаграждения должна быть целым числом от 1 до 999 999 999 999 ₸.");
  }
  return amount;
}

export async function getStoredItems(): Promise<Item[]> {
  const { data, error } = await getSupabaseClient()
    .from("items")
    .select(itemSelection)
    .neq("status", "hidden")
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Не удалось загрузить объявления: ${error.message}`);
  return (data as unknown as ItemRow[]).map(fromItemRow);
}

export function getAllItems(storedItems: Item[] = []): Item[] {
  const storedIds = new Set(storedItems.map((item) => item.id));
  return [
    ...storedItems,
    ...DEMO_ITEMS.filter((item) => !storedIds.has(item.id)),
  ];
}

export async function saveItem(item: Item): Promise<void> {
  validateCoordinates(item.latitude, item.longitude);
  const supabase = getSupabaseClient();
  const photos: string[] = [];
  const uploadedPaths: string[] = [];

  try {
    for (const [index, imageDataUrl] of (item.imageDataUrls ??
      (item.imageDataUrl ? [item.imageDataUrl] : [])
    ).entries()) {
      if (!imageDataUrl.startsWith("data:image/")) {
        photos.push(imageDataUrl);
        continue;
      }
      const response = await fetch(imageDataUrl);
      if (!response.ok) throw new Error("Не удалось обработать фотографию.");
      const blob = await response.blob();
      const path = `${item.ownerId}/${item.id}-${index}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from("item-photos")
        .upload(path, blob, { contentType: blob.type, upsert: false });
      if (uploadError) throw new Error(`Не удалось загрузить фотографию: ${uploadError.message}`);
      uploadedPaths.push(path);
      photos.push(supabase.storage.from("item-photos").getPublicUrl(path).data.publicUrl);
    }

    const { error } = await supabase.from("items").insert({
    id: item.id,
    title: item.title,
    category: item.category,
    type: item.type,
    location: item.place,
    latitude: item.latitude,
    longitude: item.longitude,
    date: item.date ?? new Date().toISOString().slice(0, 10),
    status: item.status === "returned" ? "returned" : "active",
    description: item.details,
    photos,
    price: normalizePrice(item.price),
    reward_amount: normalizeRewardAmount(item.rewardAmount, item.type),
    user_id: item.ownerId,
    });

    if (error) throw new Error(`Не удалось сохранить объявление: ${error.message}`);
  } catch (saveError) {
    if (uploadedPaths.length) {
      const { error: cleanupError } = await supabase.storage
        .from("item-photos")
        .remove(uploadedPaths);
      if (cleanupError) {
        throw new Error(
          `${saveError instanceof Error ? saveError.message : "Не удалось сохранить объявление."} Также не удалось удалить загруженные фото: ${cleanupError.message}`,
        );
      }
    }
    throw saveError;
  }
  notifyItemsChanged();
}

export async function updateStoredItem(
  id: string,
  ownerId: string,
  updates: Partial<Pick<Item, "status" | "title" | "category" | "type" | "place" | "latitude" | "longitude" | "date" | "details" | "price" | "rewardAmount">>,
): Promise<Item> {
  const databaseUpdates: Record<string, string | number | null> = {};
  if (updates.status) {
    databaseUpdates.status = updates.status === "returned" ? "returned" : "active";
  }
  if (updates.title !== undefined) databaseUpdates.title = updates.title.trim();
  if (updates.category !== undefined) databaseUpdates.category = updates.category;
  if (updates.type !== undefined) databaseUpdates.type = updates.type;
  if (updates.place !== undefined) databaseUpdates.location = updates.place.trim();
  if (updates.latitude !== undefined || updates.longitude !== undefined) {
    if (
      typeof updates.latitude !== "number" ||
      typeof updates.longitude !== "number"
    ) {
      throw new Error("Выберите корректное местоположение на карте.");
    }
    validateCoordinates(updates.latitude, updates.longitude);
    databaseUpdates.latitude = updates.latitude;
    databaseUpdates.longitude = updates.longitude;
  }
  if (updates.date !== undefined) databaseUpdates.date = updates.date;
  if (updates.details !== undefined) databaseUpdates.description = updates.details.trim();
  if (updates.price !== undefined) databaseUpdates.price = normalizePrice(updates.price);
  if (updates.type === "found") {
    if (updates.rewardAmount != null) {
      throw new Error("Вознаграждение можно указать только для потерянной вещи.");
    }
    databaseUpdates.reward_amount = null;
  } else if (updates.rewardAmount !== undefined) {
    if (updates.rewardAmount === null) {
      databaseUpdates.reward_amount = null;
    } else if (updates.type !== "lost") {
      throw new Error("Чтобы изменить вознаграждение, укажите объявление о потерянной вещи.");
    } else {
      databaseUpdates.reward_amount = normalizeRewardAmount(updates.rewardAmount, updates.type);
    }
  }
  const { data, error } = await getSupabaseClient()
    .from("items")
    .update(databaseUpdates)
    .eq("id", id)
    .eq("user_id", ownerId)
    .select(itemSelection)
    .maybeSingle();

  if (error) throw new Error(`Не удалось обновить объявление: ${error.message}`);
  if (!data) throw new Error("Объявление не найдено или у тебя нет прав на изменение.");
  notifyItemsChanged();
  return fromItemRow(data as unknown as ItemRow);
}

export async function deleteStoredItem(id: string, ownerId: string): Promise<void> {
  const { data, error } = await getSupabaseClient()
    .from("items")
    .delete()
    .eq("id", id)
    .eq("user_id", ownerId)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(`Не удалось удалить объявление: ${error.message}`);
  if (!data) throw new Error("Объявление не найдено или у тебя нет прав на удаление.");
  notifyItemsChanged();
}

export async function saveItemReport(
  itemId: string,
  reason: string,
): Promise<void> {
  const supabase = getSupabaseClient();
  const { data: userData, error: authError } = await supabase.auth.getUser();
  if (authError) throw new Error(`Не удалось проверить аккаунт: ${authError.message}`);
  if (!userData.user) throw new Error("Чтобы отправить жалобу, войди в аккаунт.");

  const { error } = await supabase
    .from("reports")
    .insert({ item_id: itemId, reason, user_id: userData.user.id });

  if (error) throw new Error(`Не удалось отправить жалобу: ${error.message}`);
}

export function getItemArt(category: string): { art: string; symbol: string } {
  switch (category) {
    case "Электроника":
      return { art: "art-blue", symbol: "♫" };
    case "Документы":
      return { art: "art-peach", symbol: "ID" };
    case "Ключи":
      return { art: "art-green", symbol: "✳" };
    case "Одежда":
      return { art: "art-lilac", symbol: "◈" };
    case "Сумки":
      return { art: "art-lilac", symbol: "▣" };
    case "Книги":
      return { art: "art-yellow", symbol: "✎" };
    default:
      return { art: "art-rose", symbol: "○" };
  }
}

export function formatItemDate(
  daysAgo: number,
  time: string,
  language: "ru" | "kk" | "en" = "ru",
): string {
  if (daysAgo === 0) {
    return language === "en"
      ? `Today, ${time}`
      : language === "kk"
        ? `Бүгін, ${time}`
        : `Сегодня, ${time}`;
  }
  if (daysAgo === 1) {
    return language === "en"
      ? `Yesterday, ${time}`
      : language === "kk"
        ? `Кеше, ${time}`
        : `Вчера, ${time}`;
  }
  if (language === "en") return `${daysAgo} day${daysAgo > 1 ? "s" : ""} ago, ${time}`;
  if (language === "kk") return `${daysAgo} күн бұрын, ${time}`;
  return `${daysAgo} ${daysAgo < 5 ? "дня" : "дней"} назад, ${time}`;
}

export function getDaysAgo(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  const selected = Date.UTC(year, month - 1, day);
  const today = new Date();
  const todayUtc = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  return Math.max(0, Math.floor((todayUtc - selected) / 86_400_000));
}

export function getDistanceInKm(
  first: { latitude: number; longitude: number },
  second: { latitude: number; longitude: number },
): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDifference = radians(second.latitude - first.latitude);
  const longitudeDifference = radians(second.longitude - first.longitude);
  const firstLatitude = radians(first.latitude);
  const secondLatitude = radians(second.latitude);
  const haversine = Math.min(1,
    Math.sin(latitudeDifference / 2) ** 2 +
      Math.cos(firstLatitude) *
        Math.cos(secondLatitude) *
        Math.sin(longitudeDifference / 2) ** 2,
  );
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function isStoredItem(
  id: string,
  storedItems: Item[],
  ownerId?: string,
): boolean {
  return storedItems.some(
    (item) =>
      item.id === id &&
      typeof ownerId === "string" &&
      item.ownerId === ownerId,
  );
}
