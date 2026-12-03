"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { getSimilarFoundItems } from "@/lib/item-matching";
import { getStoredItems, type Item } from "@/lib/items";
import { getSupabaseClient } from "@/lib/supabase";
import { useDemoAuth } from "@/lib/use-demo-auth";
import { useLanguage } from "@/components/providers/language-provider";
import { localizedError, translate } from "@/lib/messages";

type ItemMatchNotification = {
  kind: "match";
  id: string;
  lostItemId: string;
  lostTitle: string;
  foundItemId: string;
  foundTitle: string;
  foundPlace: string;
  createdAt: string;
  read: boolean;
};

type OwnershipClaimNotification = {
  kind: "ownership_claim";
  id: string;
  itemId: string;
  itemTitle: string;
  message: string;
  createdAt: string;
  read: boolean;
};

type ItemSightingNotification = {
  kind: "sighting";
  id: string;
  sightingId: string;
  itemId: string;
  itemTitle: string;
  senderId: string;
  latitude: number;
  longitude: number;
  observedAt: string;
  comment: string;
  createdAt: string;
  read: boolean;
};

export type ItemNotification =
  | ItemMatchNotification
  | OwnershipClaimNotification
  | ItemSightingNotification;

export type ItemSubscription = {
  itemId: string;
  title: string;
  createdAt: string;
};

type UserNotificationRow = {
  notification_id: string;
  kind: string;
  payload: unknown;
  is_read: boolean;
  created_at: string;
};

const NOTIFICATIONS_EVENT = "foundly-notifications-updated";
const PERMISSION_EVENT = "foundly-notification-permission-changed";
const STORAGE_ERROR = "__foundly_notifications_storage_error__";

function storageKey(userId: string) {
  return `foundly-item-notifications-v1:${userId}`;
}

function subscriptionsStorageKey(userId: string) {
  return `foundly-item-subscriptions-v1:${userId}`;
}

function subscribeToNotifications(callback: () => void) {
  window.addEventListener(NOTIFICATIONS_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(NOTIFICATIONS_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getNotificationSnapshot(userId: string | null) {
  if (!userId) return "[]";
  try {
    return window.localStorage.getItem(storageKey(userId)) ?? "[]";
  } catch {
    return STORAGE_ERROR;
  }
}

function getSubscriptionSnapshot(userId: string | null) {
  if (!userId) return "[]";
  try {
    return window.localStorage.getItem(subscriptionsStorageKey(userId)) ?? "[]";
  } catch {
    return STORAGE_ERROR;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isOwnershipClaimNotification(value: unknown): value is OwnershipClaimNotification {
  return isRecord(value) &&
    value.kind === "ownership_claim" &&
    typeof value.id === "string" &&
    typeof value.itemId === "string" &&
    typeof value.itemTitle === "string" &&
    typeof value.message === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.read === "boolean";
}

function isItemSightingNotification(value: unknown): value is ItemSightingNotification {
  return isRecord(value) &&
    value.kind === "sighting" &&
    typeof value.id === "string" &&
    typeof value.sightingId === "string" &&
    typeof value.itemId === "string" &&
    typeof value.itemTitle === "string" &&
    typeof value.senderId === "string" &&
    typeof value.latitude === "number" &&
    Number.isFinite(value.latitude) &&
    typeof value.longitude === "number" &&
    Number.isFinite(value.longitude) &&
    typeof value.observedAt === "string" &&
    typeof value.comment === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.read === "boolean";
}

function isLegacyOrMatchNotification(
  value: unknown,
): value is Omit<ItemMatchNotification, "kind"> | ItemMatchNotification {
  return isRecord(value) &&
    (value.kind === undefined || value.kind === "match") &&
    typeof value.id === "string" &&
    typeof value.lostItemId === "string" &&
    typeof value.lostTitle === "string" &&
    typeof value.foundItemId === "string" &&
    typeof value.foundTitle === "string" &&
    typeof value.foundPlace === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.read === "boolean";
}

function parseNotifications(snapshot: string): { notifications: ItemNotification[]; error: string } {
  if (snapshot === STORAGE_ERROR) {
    return { notifications: [], error: "Браузер не разрешил доступ к уведомлениям." };
  }
  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (!Array.isArray(parsed)) throw new Error();
    const notifications = parsed.map((value): ItemNotification => {
      if (isOwnershipClaimNotification(value)) return value;
      if (isItemSightingNotification(value)) return value;
      if (isLegacyOrMatchNotification(value)) return { ...value, kind: "match" };
      throw new Error();
    });
    return { notifications, error: "" };
  } catch {
    return {
      notifications: [],
      error: "Сохранённые уведомления повреждены. Очистите данные сайта и войдите снова.",
    };
  }
}

function writeNotifications(userId: string, notifications: ItemNotification[]) {
  window.localStorage.setItem(storageKey(userId), JSON.stringify(notifications));
  window.dispatchEvent(new Event(NOTIFICATIONS_EVENT));
}

function toUserNotificationRow(userId: string, notification: ItemNotification) {
  const { id, kind, read, createdAt, ...payload } = notification;
  return {
    user_id: userId,
    notification_id: id,
    kind,
    payload,
    is_read: read,
    created_at: createdAt,
  };
}

function fromUserNotificationRow(row: UserNotificationRow): ItemNotification {
  if (!isRecord(row.payload)) {
    throw new Error("Сохранённое уведомление имеет неверный формат.");
  }
  const notification = {
    ...row.payload,
    id: row.notification_id,
    kind: row.kind,
    read: row.is_read,
    createdAt: row.created_at,
  };
  if (isOwnershipClaimNotification(notification)) return notification;
  if (isItemSightingNotification(notification)) return notification;
  if (isLegacyOrMatchNotification(notification)) {
    return { ...notification, kind: "match" };
  }
  throw new Error("Сохранённое уведомление имеет неверный формат.");
}

function parseSubscriptions(snapshot: string): { subscriptions: ItemSubscription[]; error: string } {
  if (snapshot === STORAGE_ERROR) {
    return { subscriptions: [], error: "Браузер не разрешил доступ к подпискам." };
  }
  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (!Array.isArray(parsed)) throw new Error();
    const subscriptions = parsed.filter((value): value is ItemSubscription =>
      typeof value === "object" &&
      value !== null &&
      "itemId" in value &&
      typeof value.itemId === "string" &&
      "title" in value &&
      typeof value.title === "string" &&
      "createdAt" in value &&
      typeof value.createdAt === "string",
    );
    if (subscriptions.length !== parsed.length) throw new Error();
    return { subscriptions, error: "" };
  } catch {
    return {
      subscriptions: [],
      error: "Сохранённые подписки повреждены. Очистите данные сайта и войдите снова.",
    };
  }
}

function writeSubscriptions(userId: string, subscriptions: ItemSubscription[]) {
  window.localStorage.setItem(subscriptionsStorageKey(userId), JSON.stringify(subscriptions));
  window.dispatchEvent(new Event(NOTIFICATIONS_EVENT));
}

function subscribeToPermission(callback: () => void) {
  window.addEventListener("focus", callback);
  window.addEventListener(PERMISSION_EVENT, callback);
  return () => {
    window.removeEventListener("focus", callback);
    window.removeEventListener(PERMISSION_EVENT, callback);
  };
}

function getPermissionSnapshot(): NotificationPermission | "unsupported" {
  return "Notification" in window ? window.Notification.permission : "unsupported";
}

type ItemNotificationsState = {
  notifications: ItemNotification[];
  subscriptions: ItemSubscription[];
  unreadCount: number;
  permission: NotificationPermission | "unsupported";
  isConnected: boolean;
  error: string;
  markRead: (notificationId: string) => void;
  markAllRead: () => void;
  isSubscribed: (itemId: string) => boolean;
  subscribeToItem: (item: Pick<Item, "id" | "title">) => Promise<boolean>;
  unsubscribeFromItem: (itemId: string) => Promise<boolean>;
  enableBrowserNotifications: () => Promise<void>;
};

const ItemNotificationsContext = createContext<ItemNotificationsState | null>(null);

function useItemNotificationsClient(userId: string | null): ItemNotificationsState {
  const router = useRouter();
  const { language } = useLanguage();
  const [syncError, setSyncError] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [cloudReadyFor, setCloudReadyFor] = useState<string | null>(null);
  const [cloudBootstrapError, setCloudBootstrapError] = useState("");
  const snapshot = useSyncExternalStore(
    subscribeToNotifications,
    () => getNotificationSnapshot(userId),
    () => "[]",
  );
  const subscriptionsSnapshot = useSyncExternalStore(
    subscribeToNotifications,
    () => getSubscriptionSnapshot(userId),
    () => "[]",
  );
  const permission = useSyncExternalStore<NotificationPermission | "unsupported">(
    subscribeToPermission,
    getPermissionSnapshot,
    () => "default",
  );
  const parsed = useMemo(() => parseNotifications(snapshot), [snapshot]);
  const parsedSubscriptions = useMemo(
    () => parseSubscriptions(subscriptionsSnapshot),
    [subscriptionsSnapshot],
  );

  useEffect(() => {
    if (!userId) {
      return;
    }

    let active = true;
    const supabase = getSupabaseClient();

    void (async () => {
      try {
        const localNotifications = parseNotifications(getNotificationSnapshot(userId));
        if (localNotifications.error) throw new Error(localNotifications.error);
        const localSubscriptions = parseSubscriptions(getSubscriptionSnapshot(userId));
        if (localSubscriptions.error) throw new Error(localSubscriptions.error);

        if (localNotifications.notifications.length) {
          const { error } = await supabase
            .from("user_notifications")
            .upsert(
              localNotifications.notifications.map((notification) =>
                toUserNotificationRow(userId, notification),
              ),
              { onConflict: "user_id,notification_id", ignoreDuplicates: true },
            );
          if (error) throw new Error(`Не удалось перенести уведомления: ${error.message}`);
        }

        let validSubscriptions = localSubscriptions.subscriptions;
        if (validSubscriptions.length) {
          const { data: items, error: itemsError } = await supabase
            .from("items")
            .select("id")
            .in("id", validSubscriptions.map((subscription) => subscription.itemId));
          if (itemsError) throw new Error(`Не удалось проверить подписки: ${itemsError.message}`);
          const existingItemIds = new Set((items ?? []).map((item) => item.id));
          validSubscriptions = validSubscriptions.filter((subscription) =>
            existingItemIds.has(subscription.itemId),
          );
          const { error } = await supabase
            .from("item_subscriptions")
            .upsert(
              validSubscriptions.map((subscription) => ({
                user_id: userId,
                item_id: subscription.itemId,
                title: subscription.title,
                created_at: subscription.createdAt,
              })),
              { onConflict: "user_id,item_id", ignoreDuplicates: true },
            );
          if (error) throw new Error(`Не удалось перенести подписки: ${error.message}`);
        }

        const [
          { data: notifications, error: notificationsError },
          { data: subscriptions, error: subscriptionsError },
        ] = await Promise.all([
          supabase
            .from("user_notifications")
            .select("notification_id,kind,payload,is_read,created_at")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .limit(100),
          supabase
            .from("item_subscriptions")
            .select("item_id,title,created_at")
            .eq("user_id", userId)
            .order("created_at", { ascending: false }),
        ]);
        if (notificationsError) {
          throw new Error(`Не удалось загрузить уведомления: ${notificationsError.message}`);
        }
        if (subscriptionsError) {
          throw new Error(`Не удалось загрузить подписки: ${subscriptionsError.message}`);
        }

        const syncedNotifications = (notifications ?? []).map((row) =>
          fromUserNotificationRow(row),
        );
        const syncedSubscriptions = (subscriptions ?? []).map((row) => ({
          itemId: row.item_id,
          title: row.title,
          createdAt: row.created_at,
        }));
        if (!active) return;
        writeNotifications(userId, syncedNotifications);
        writeSubscriptions(userId, syncedSubscriptions);
        setCloudBootstrapError("");
      } catch (error) {
        if (active) {
          setCloudBootstrapError(
            error instanceof Error ? error.message : "Не удалось синхронизировать уведомления.",
          );
        }
      } finally {
        if (active) setCloudReadyFor(userId);
      }
    })();

    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!userId || cloudReadyFor !== userId) return;
    const activeUserId = userId;

    let active = true;
    let connected = false;
    let lostItems: Item[] = [];
    const queuedFoundIds = new Set<string>();
    const supabase = getSupabaseClient();

    async function refreshNotifications() {
      const { data, error } = await supabase
        .from("user_notifications")
        .select("notification_id,kind,payload,is_read,created_at")
        .eq("user_id", activeUserId)
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw new Error(`Не удалось обновить уведомления: ${error.message}`);
      if (!active) return;
      writeNotifications(
        activeUserId,
        (data ?? []).map((row) => fromUserNotificationRow(row)),
      );
    }

    async function refreshSubscriptions() {
      const { data, error } = await supabase
        .from("item_subscriptions")
        .select("item_id,title,created_at")
        .eq("user_id", activeUserId)
        .order("created_at", { ascending: false });
      if (error) throw new Error(`Не удалось обновить подписки: ${error.message}`);
      if (!active) return;
      writeSubscriptions(
        activeUserId,
        (data ?? []).map((row) => ({
          itemId: row.item_id,
          title: row.title,
          createdAt: row.created_at,
        })),
      );
    }

    function refreshAfterRemoteChange(refresh: () => Promise<void>) {
      void refresh().catch((error: unknown) => {
        if (active) {
          setSyncError(error instanceof Error ? error.message : "Не удалось обновить данные уведомлений.");
        }
      });
    }

    async function saveNotification(notification: ItemNotification) {
      const { data, error } = await supabase
        .from("user_notifications")
        .upsert(
          toUserNotificationRow(activeUserId, notification),
          { onConflict: "user_id,notification_id", ignoreDuplicates: true },
        )
        .select("notification_id,kind,payload,is_read,created_at")
        .maybeSingle();
      if (error) throw new Error(`Не удалось сохранить уведомление: ${error.message}`);
      if (!data) {
        await refreshNotifications();
        return null;
      }
      const saved = fromUserNotificationRow(data as UserNotificationRow);
      const current = parseNotifications(getNotificationSnapshot(activeUserId));
      if (current.error) throw new Error(current.error);
      writeNotifications(
        activeUserId,
        [saved, ...current.notifications.filter((entry) => entry.id !== saved.id)].slice(0, 100),
      );
      return saved;
    }

    async function addMatches(foundItem: Item, showBrowserNotification: boolean) {
      if (!active || foundItem.type !== "found" || foundItem.status === "returned") return;
      const current = parseNotifications(getNotificationSnapshot(activeUserId));
      const currentSubscriptions = parseSubscriptions(getSubscriptionSnapshot(activeUserId));
      if (current.error) {
        setSyncError(current.error);
        return;
      }
      if (currentSubscriptions.error) {
        setSyncError(currentSubscriptions.error);
        return;
      }

      const additions = lostItems
        .filter((lostItem) =>
          currentSubscriptions.subscriptions.some((subscription) =>
            subscription.itemId === lostItem.id &&
            foundItem.createdAt !== undefined &&
            new Date(foundItem.createdAt).getTime() >= new Date(subscription.createdAt).getTime(),
          ) && lostItem.status !== "returned",
        )
        .filter((lostItem) => getSimilarFoundItems(lostItem, [foundItem]).length > 0)
        .filter((lostItem) => !current.notifications.some(
          (notification) => notification.kind === "match" &&
            notification.lostItemId === lostItem.id &&
            notification.foundItemId === foundItem.id,
        ))
        .map((lostItem): ItemMatchNotification => ({
          kind: "match",
          id: `${lostItem.id}:${foundItem.id}`,
          lostItemId: lostItem.id,
          lostTitle: lostItem.title,
          foundItemId: foundItem.id,
          foundTitle: foundItem.title,
          foundPlace: foundItem.place,
          createdAt: new Date().toISOString(),
          read: false,
        }));

      for (const notification of additions) {
        let saved: ItemNotification | null;
        try {
          saved = await saveNotification(notification);
          setSyncError("");
        } catch (error) {
          setSyncError(error instanceof Error ? error.message : "Не удалось сохранить уведомление.");
          continue;
        }
        if (!saved || saved.kind !== "match") continue;
        if (showBrowserNotification && permission === "granted" && "Notification" in window) {
          const browserNotification = new window.Notification(
            translate(language, "notifications.browser.matchTitle").replace(
              "{title}",
              saved.foundTitle,
            ),
            {
              body: translate(language, "notifications.browser.matchBody").replace(
                "{place}",
                saved.foundPlace,
              ),
              icon: "/favicon.ico",
              tag: saved.id,
            },
          );
          browserNotification.onclick = () => {
            window.focus();
            router.push(`/item/${encodeURIComponent(saved.foundItemId)}`);
            browserNotification.close();
          };
        }
      }
    }

    const queuedClaimIds = new Set<string>();

    async function addOwnershipClaimNotification(
      claim: { id: string; itemId: string; message: string; createdAt: string },
      items: Item[],
      showBrowserNotification: boolean,
    ) {
      if (!active) return;
      const item = items.find(
        (storedItem) => storedItem.id === claim.itemId && storedItem.ownerId === activeUserId,
      );
      if (!item) return;

      const current = parseNotifications(getNotificationSnapshot(activeUserId));
      if (current.error) {
        setSyncError(current.error);
        return;
      }
      const notificationId = `ownership:${claim.id}`;
      if (current.notifications.some((notification) => notification.id === notificationId)) return;

      const notification: OwnershipClaimNotification = {
        kind: "ownership_claim",
        id: notificationId,
        itemId: claim.itemId,
        itemTitle: item.title,
        message: claim.message,
        createdAt: claim.createdAt,
        read: false,
      };
      let saved: ItemNotification | null;
      try {
        saved = await saveNotification(notification);
        setSyncError("");
      } catch (writeError) {
        setSyncError(
          writeError instanceof Error ? writeError.message : "Не удалось сохранить уведомление.",
        );
        return;
      }
      if (!saved || saved.kind !== "ownership_claim") return;

      if (showBrowserNotification && permission === "granted" && "Notification" in window) {
        const browserNotification = new window.Notification(
          translate(language, "notifications.browser.ownershipTitle"),
          {
            body: `${item.title}: ${saved.message.slice(0, 180)}`,
            icon: "/favicon.ico",
            tag: saved.id,
          },
        );
        browserNotification.onclick = () => {
          window.focus();
          router.push(`/item/${encodeURIComponent(claim.itemId)}`);
          browserNotification.close();
        };
      }
    }

    async function addSightingNotification(
      sighting: {
        id: string;
        itemId: string;
        userId: string;
        latitude: number;
        longitude: number;
        observedAt: string;
        comment: string;
        createdAt: string;
      },
      items: Item[],
      showBrowserNotification: boolean,
    ) {
      if (!active || sighting.userId === activeUserId) return;
      const item = items.find(
        (storedItem) =>
          storedItem.id === sighting.itemId &&
          storedItem.type === "lost" &&
          storedItem.ownerId === activeUserId,
      );
      if (!item) return;

      const current = parseNotifications(getNotificationSnapshot(activeUserId));
      if (current.error) {
        setSyncError(current.error);
        return;
      }
      const notificationId = `sighting:${sighting.id}`;
      if (current.notifications.some((notification) => notification.id === notificationId)) return;

      const notification: ItemSightingNotification = {
        kind: "sighting",
        id: notificationId,
        sightingId: sighting.id,
        itemId: sighting.itemId,
        itemTitle: item.title,
        senderId: sighting.userId,
        latitude: sighting.latitude,
        longitude: sighting.longitude,
        observedAt: sighting.observedAt,
        comment: sighting.comment,
        createdAt: sighting.createdAt,
        read: false,
      };
      let saved: ItemNotification | null;
      try {
        saved = await saveNotification(notification);
        setSyncError("");
      } catch (writeError) {
        setSyncError(
          writeError instanceof Error
            ? writeError.message
            : "Не удалось сохранить уведомление о наблюдении.",
        );
        return;
      }
      if (!saved || saved.kind !== "sighting") return;

      if (showBrowserNotification && permission === "granted" && "Notification" in window) {
        const browserNotification = new window.Notification(
          translate(language, "notifications.browser.sightingTitle").replace(
            "{title}",
            saved.itemTitle,
          ),
          {
            body: saved.comment || translate(language, "notifications.browser.mapPin").replace(
              "{date}",
              saved.observedAt,
            ),
            icon: "/favicon.ico",
            tag: saved.id,
          },
        );
        browserNotification.onclick = () => {
          window.focus();
          router.push(
            `/item/${encodeURIComponent(sighting.itemId)}?sighting=${encodeURIComponent(sighting.id)}#item-sightings`,
          );
          browserNotification.close();
        };
      }
    }

    const queuedSightingIds = new Set<string>();

    function onItemSightingInsert(payload: { new: Record<string, unknown> }) {
      const {
        id,
        item_id: itemId,
        user_id: senderId,
        latitude,
        longitude,
        observed_at: observedAt,
        comment,
        created_at: createdAt,
      } = payload.new;
      const parsedLatitude = typeof latitude === "number" ? latitude : Number(latitude);
      const parsedLongitude = typeof longitude === "number" ? longitude : Number(longitude);
      if (
        typeof id !== "string" ||
        typeof itemId !== "string" ||
        typeof senderId !== "string" ||
        senderId === activeUserId ||
        !Number.isFinite(parsedLatitude) ||
        !Number.isFinite(parsedLongitude) ||
        typeof observedAt !== "string" ||
        typeof comment !== "string" ||
        typeof createdAt !== "string" ||
        queuedSightingIds.has(id)
      ) {
        return;
      }

      queuedSightingIds.add(id);
      void getStoredItems()
        .then((items) => {
          return addSightingNotification(
            {
              id,
              itemId,
              userId: senderId,
              latitude: parsedLatitude,
              longitude: parsedLongitude,
              observedAt,
              comment,
              createdAt,
            },
            items,
            true,
          );
        })
        .catch((loadError: unknown) => {
          if (active) {
            queuedSightingIds.delete(id);
            setSyncError(
              loadError instanceof Error
                ? loadError.message
                : "Не удалось обработать новое наблюдение.",
            );
          }
        });
    }

    function onOwnershipClaimInsert(payload: { new: Record<string, unknown> }) {
      const { id, item_id: itemId, user_id: claimantId, message, created_at: createdAt } = payload.new;
      if (
        typeof id !== "string" ||
        typeof itemId !== "string" ||
        typeof claimantId !== "string" ||
        claimantId === activeUserId ||
        typeof message !== "string" ||
        typeof createdAt !== "string" ||
        payload.new.status !== "pending" ||
        queuedClaimIds.has(id)
      ) {
        return;
      }

      queuedClaimIds.add(id);
      void getStoredItems()
        .then((items) => {
          return addOwnershipClaimNotification(
            { id, itemId, message, createdAt },
            items,
            true,
          );
        })
        .catch((loadError: unknown) => {
          if (active) {
            queuedClaimIds.delete(id);
            setSyncError(
              loadError instanceof Error
                ? loadError.message
                : "Не удалось обработать запрос подтверждения владельца.",
            );
          }
        });
    }

    function onItemInsert(payload: { new: Record<string, unknown> }) {
      if (payload.new.type !== "found" && payload.new.user_id !== activeUserId) return;
      const id = payload.new.id;
      if (typeof id !== "string") return;
      if (payload.new.type === "found") {
        if (queuedFoundIds.has(id)) return;
        queuedFoundIds.add(id);
      }
      void getStoredItems()
        .then(async (items) => {
          if (!active) return;
          lostItems = items.filter(
              (item) => item.type === "lost" && item.status !== "returned",
          );
          if (payload.new.type !== "found") {
            for (const foundItem of items.filter(
              (item) => item.type === "found" && item.status !== "returned",
            )) {
              await addMatches(foundItem, false);
            }
            return;
          }
          const foundItem = items.find((item) => item.id === id);
          if (foundItem) await addMatches(foundItem, true);
        })
        .catch((loadError: unknown) => {
          if (active) {
            if (payload.new.type === "found") queuedFoundIds.delete(id);
            setSyncError(loadError instanceof Error ? loadError.message : "Не удалось проверить новые находки.");
          }
        });
    }

    const channel = supabase
      .channel(`foundly-item-notifications-${activeUserId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "items" },
        onItemInsert,
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "ownership_claims" },
        onOwnershipClaimInsert,
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "item_sightings" },
        onItemSightingInsert,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "user_notifications", filter: `user_id=eq.${activeUserId}` },
        () => refreshAfterRemoteChange(refreshNotifications),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "item_subscriptions", filter: `user_id=eq.${activeUserId}` },
        () => refreshAfterRemoteChange(refreshSubscriptions),
      )
      .subscribe((status, subscriptionError) => {
        if (!active) return;
        if (status === "SUBSCRIBED") {
          connected = true;
          setIsConnected(true);
          setSyncError("");
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          connected = false;
          setIsConnected(false);
          setSyncError(
            subscriptionError?.message ??
              "Не удалось подключить живые уведомления. Проверьте Supabase Realtime.",
          );
        } else if (status === "CLOSED" && connected) {
          connected = false;
          setIsConnected(false);
          setSyncError("Соединение уведомлений с Supabase закрыто.");
        }
      });

    void getStoredItems()
      .then(async (items) => {
        if (!active) return;
        lostItems = items.filter(
          (item) => item.type === "lost" && item.status !== "returned",
        );
        const foundItems = items.filter(
          (item) => item.type === "found" && item.status !== "returned",
        );
        for (const foundItem of foundItems) await addMatches(foundItem, false);

        const ownerLostItemIds = items
          .filter((item) => item.type === "lost" && item.ownerId === activeUserId)
          .map((item) => item.id);
        if (ownerLostItemIds.length) {
          const { data: sightings, error: sightingsError } = await supabase
            .from("item_sightings")
            .select("id,item_id,user_id,latitude,longitude,observed_at,comment,created_at")
            .in("item_id", ownerLostItemIds)
            .order("created_at", { ascending: false })
            .limit(100);
          if (sightingsError) {
            throw new Error(`Не удалось загрузить уведомления о наблюдениях: ${sightingsError.message}`);
          }
          for (const sighting of sightings ?? []) {
            if (queuedSightingIds.has(sighting.id)) continue;
            queuedSightingIds.add(sighting.id);
            await addSightingNotification({
              id: sighting.id,
              itemId: sighting.item_id,
              userId: sighting.user_id,
              latitude: Number(sighting.latitude),
              longitude: Number(sighting.longitude),
              observedAt: sighting.observed_at,
              comment: sighting.comment,
              createdAt: sighting.created_at,
            }, items, false);
          }
        }

        const ownerItemIds = items
          .filter((item) => item.type === "found" && item.ownerId === activeUserId)
          .map((item) => item.id);
        if (!ownerItemIds.length) return;

        const { data: claims, error: claimsError } = await supabase
          .from("ownership_claims")
          .select("id,item_id,user_id,message,created_at")
          .eq("status", "pending")
          .in("item_id", ownerItemIds);
        if (claimsError) {
          throw new Error(`Не удалось загрузить запросы владельца: ${claimsError.message}`);
        }
        for (const claim of claims ?? []) {
          if (claim.user_id === activeUserId || queuedClaimIds.has(claim.id)) continue;
          queuedClaimIds.add(claim.id);
          await addOwnershipClaimNotification({
            id: claim.id,
            itemId: claim.item_id,
            message: claim.message,
            createdAt: claim.created_at,
          }, items, false);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setSyncError(loadError instanceof Error ? loadError.message : "Не удалось загрузить совпадения.");
        }
      });

    return () => {
      active = false;
      setIsConnected(false);
      void supabase.removeChannel(channel);
    };
  }, [cloudReadyFor, language, permission, router, userId]);

  const markRead = useCallback((notificationId: string) => {
    if (!userId) return;
    const current = parseNotifications(getNotificationSnapshot(userId));
    if (current.error) {
      setSyncError(current.error);
      return;
    }

    void (async () => {
      const { error } = await getSupabaseClient()
        .from("user_notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .eq("notification_id", notificationId);
      if (error) {
        setSyncError(`Не удалось обновить уведомление: ${error.message}`);
        return;
      }
      const latest = parseNotifications(getNotificationSnapshot(userId));
      if (latest.error) {
        setSyncError(latest.error);
        return;
      }
      writeNotifications(
        userId,
        latest.notifications.map((notification) =>
          notification.id === notificationId ? { ...notification, read: true } : notification,
        ),
      );
    })().catch((writeError: unknown) => {
      setSyncError(
        writeError instanceof Error ? writeError.message : "Не удалось обновить уведомление.",
      );
    });
  }, [userId]);

  const markAllRead = useCallback(() => {
    if (!userId) return;
    const current = parseNotifications(getNotificationSnapshot(userId));
    if (current.error) {
      setSyncError(current.error);
      return;
    }

    void (async () => {
      const { error } = await getSupabaseClient()
        .from("user_notifications")
        .update({ is_read: true })
        .eq("user_id", userId);
      if (error) {
        setSyncError(`Не удалось отметить уведомления прочитанными: ${error.message}`);
        return;
      }
      const latest = parseNotifications(getNotificationSnapshot(userId));
      if (latest.error) {
        setSyncError(latest.error);
        return;
      }
      writeNotifications(
        userId,
        latest.notifications.map((notification) => ({ ...notification, read: true })),
      );
    })().catch((writeError: unknown) => {
      setSyncError(
        writeError instanceof Error ? writeError.message : "Не удалось обновить уведомления.",
      );
    });
  }, [userId]);

  const enableBrowserNotifications = useCallback(async () => {
    if (!("Notification" in window)) {
      setSyncError("Этот браузер не поддерживает системные уведомления.");
      return;
    }
    try {
      await window.Notification.requestPermission();
      window.dispatchEvent(new Event(PERMISSION_EVENT));
      setSyncError("");
    } catch (permissionError) {
      setSyncError(
        permissionError instanceof Error
          ? permissionError.message
          : "Не удалось включить системные уведомления.",
      );
    }
  }, []);

  const unreadCount = parsed.notifications.filter((notification) => !notification.read).length;
  const syncErrorMessage = syncError || cloudBootstrapError || parsed.error || parsedSubscriptions.error;
  const isSubscribed = useCallback(
    (itemId: string) => parsedSubscriptions.subscriptions.some((subscription) => subscription.itemId === itemId),
    [parsedSubscriptions.subscriptions],
  );
  const subscribeToItem = useCallback(async (item: Pick<Item, "id" | "title">) => {
    if (!userId) return false;
    const current = parseSubscriptions(getSubscriptionSnapshot(userId));
    if (current.error) {
      setSyncError(current.error);
      return false;
    }
    if (current.subscriptions.some((subscription) => subscription.itemId === item.id)) return true;
    const subscription = {
      itemId: item.id,
      title: item.title,
      createdAt: new Date().toISOString(),
    };
    try {
      const { error } = await getSupabaseClient()
        .from("item_subscriptions")
        .upsert(
          {
            user_id: userId,
            item_id: item.id,
            title: item.title,
            created_at: subscription.createdAt,
          },
          { onConflict: "user_id,item_id", ignoreDuplicates: true },
        );
      if (error) throw new Error(error.message);
      writeSubscriptions(userId, [subscription, ...current.subscriptions]);
      setSyncError("");
      return true;
    } catch (writeError) {
      setSyncError(writeError instanceof Error ? writeError.message : "Не удалось сохранить подписку.");
      return false;
    }
  }, [userId]);
  const unsubscribeFromItem = useCallback(async (itemId: string) => {
    if (!userId) return false;
    const current = parseSubscriptions(getSubscriptionSnapshot(userId));
    if (current.error) {
      setSyncError(current.error);
      return false;
    }
    try {
      const { error } = await getSupabaseClient()
        .from("item_subscriptions")
        .delete()
        .eq("user_id", userId)
        .eq("item_id", itemId);
      if (error) throw new Error(error.message);
      writeSubscriptions(
        userId,
        current.subscriptions.filter((subscription) => subscription.itemId !== itemId),
      );
      setSyncError("");
      return true;
    } catch (writeError) {
      setSyncError(writeError instanceof Error ? writeError.message : "Не удалось отменить подписку.");
      return false;
    }
  }, [userId]);

  return {
    notifications: parsed.notifications,
    subscriptions: parsedSubscriptions.subscriptions,
    unreadCount,
    permission,
    isConnected,
    error: syncErrorMessage
      ? localizedError(language, syncErrorMessage, "notifications.error.general")
      : "",
    markRead,
    markAllRead,
    isSubscribed,
    subscribeToItem,
    unsubscribeFromItem,
    enableBrowserNotifications,
  };
}

export function ItemNotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useDemoAuth();
  const state = useItemNotificationsClient(user?.id ?? null);
  return createElement(ItemNotificationsContext.Provider, { value: state }, children);
}

export function useItemNotifications() {
  const state = useContext(ItemNotificationsContext);
  if (!state) {
    throw new Error("useItemNotifications must be used within ItemNotificationsProvider.");
  }
  return state;
}
