"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useDemoAuth } from "@/lib/use-demo-auth";
import { useLanguage } from "@/components/language-provider";
import { localizedError } from "@/lib/messages";
import { getSupabaseClient } from "@/lib/supabase";
import {
  clearLegacyFavorites,
  getFavoritesSnapshot,
  getLegacyFavoriteIds,
  parseFavoritesSnapshot,
  SERVER_FAVORITES_SNAPSHOT,
  setFavorite,
  subscribeToFavorites,
} from "@/lib/favorites";

type FavoritesContextValue = {
  favoriteIds: string[];
  error: string;
  isReady: boolean;
  toggleFavorite: (itemId: string) => void;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { language } = useLanguage();
  const { user, isReady: authReady } = useDemoAuth();
  const userId = authReady ? user?.id ?? null : null;
  const getSnapshot = useMemo(
    () => () => getFavoritesSnapshot(userId),
    [userId],
  );
  const snapshot = useSyncExternalStore(
    subscribeToFavorites,
    getSnapshot,
    () => SERVER_FAVORITES_SNAPSHOT,
  );
  const { favoriteIds: localFavoriteIds, snapshotError } = useMemo(() => {
    try {
      return { favoriteIds: parseFavoritesSnapshot(snapshot), snapshotError: "" };
    } catch (error) {
      return {
        favoriteIds: [],
        snapshotError:
          error instanceof Error
            ? error.message
            : "Не удалось загрузить избранное.",
      };
    }
  }, [snapshot]);
  const [actionError, setActionError] = useState("");
  const [cloudFavorites, setCloudFavorites] = useState<{
    userId: string;
    ids: string[];
  } | null>(null);
  const [cloudReadyFor, setCloudReadyFor] = useState<string | null>(null);
  const [cloudError, setCloudError] = useState<{ userId: string; message: string } | null>(null);
  const cloudFavoriteIdsRef = useRef<{ userId: string; ids: string[] } | null>(null);
  const pendingItemIdsRef = useRef(new Set<string>());

  useEffect(() => {
    if (!authReady || !userId) return;

    const activeUserId = userId;
    let active = true;
    const supabase = getSupabaseClient();

    async function loadFavorites() {
      const { data, error } = await supabase
        .from("favorites")
        .select("item_id")
        .eq("user_id", activeUserId)
        .order("created_at", { ascending: false });
      if (error) throw new Error(`Не удалось загрузить избранное: ${error.message}`);
      if (!active) return;
      const ids = (data ?? []).map((favorite) => favorite.item_id);
      const state = { userId: activeUserId, ids };
      cloudFavoriteIdsRef.current = state;
      setCloudFavorites(state);
    }

    const channel = supabase
      .channel(`foundly-favorites-${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "favorites", filter: `user_id=eq.${activeUserId}` },
        (payload) => {
          const record = payload.eventType === "DELETE" ? payload.old : payload.new;
          const itemId = record.item_id;
          if (typeof itemId !== "string") return;
          setCloudFavorites((current) => {
            const currentIds = current?.userId === activeUserId ? current.ids : [];
            const ids = payload.eventType === "DELETE"
              ? currentIds.filter((id) => id !== itemId)
              : [...new Set([...currentIds, itemId])];
            const state = { userId: activeUserId, ids };
            cloudFavoriteIdsRef.current = state;
            return state;
          });
        },
      )
      .subscribe((status, error) => {
        if (!active) return;
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setCloudError({
            userId: activeUserId,
            message: error?.message ?? "Не удалось подключить синхронизацию избранного.",
          });
        }
      });

    void (async () => {
      try {
        const legacyIds = getLegacyFavoriteIds(userId);
        if (legacyIds.length) {
          const { data: items, error: itemsError } = await supabase
            .from("items")
            .select("id")
            .in("id", legacyIds);
          if (itemsError) throw new Error(`Не удалось проверить избранное: ${itemsError.message}`);
          const existingItemIds = new Set((items ?? []).map((item) => item.id));
          const validIds = legacyIds.filter((itemId) => existingItemIds.has(itemId));
          if (validIds.length) {
            const { error } = await supabase
              .from("favorites")
              .upsert(
                validIds.map((itemId) => ({ user_id: activeUserId, item_id: itemId })),
                { onConflict: "user_id,item_id", ignoreDuplicates: true },
              );
            if (error) throw new Error(`Не удалось перенести избранное: ${error.message}`);
          }
          clearLegacyFavorites(activeUserId);
        }
        await loadFavorites();
      } catch (error) {
        if (!active) return;
        setCloudError({
          userId: activeUserId,
          message: error instanceof Error ? error.message : "Не удалось синхронизировать избранное.",
        });
      } finally {
        if (active) setCloudReadyFor(activeUserId);
      }
    })();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [authReady, userId]);

  function toggleFavorite(itemId: string) {
    if (!authReady) return;

    if (!userId) {
      setActionError("");
      try {
        setFavorite(itemId, null, !localFavoriteIds.includes(itemId));
      } catch (error) {
        setActionError(
          error instanceof Error
            ? error.message
            : "Не удалось обновить избранное.",
        );
      }
      return;
    }

    if (
      cloudReadyFor !== userId ||
      cloudFavorites?.userId !== userId ||
      pendingItemIdsRef.current.has(itemId)
    ) return;
    const currentIds = cloudFavoriteIdsRef.current?.userId === userId
      ? cloudFavoriteIdsRef.current.ids
      : cloudFavorites.ids;
    const wasFavorite = currentIds.includes(itemId);
    const nextIds = wasFavorite
      ? currentIds.filter((id) => id !== itemId)
      : [...currentIds, itemId];
    const nextState = { userId, ids: nextIds };
    cloudFavoriteIdsRef.current = nextState;
    setCloudFavorites(nextState);
    setActionError("");
    pendingItemIdsRef.current.add(itemId);

    void (async () => {
      try {
        const supabase = getSupabaseClient();
        const result = wasFavorite
          ? await supabase.from("favorites").delete().eq("user_id", userId).eq("item_id", itemId)
          : await supabase
              .from("favorites")
              .upsert(
                { user_id: userId, item_id: itemId },
                { onConflict: "user_id,item_id", ignoreDuplicates: true },
              );
        if (result.error) throw new Error(result.error.message);
      } catch (error) {
        const current = cloudFavoriteIdsRef.current?.userId === userId
          ? cloudFavoriteIdsRef.current.ids
          : [];
        const restored = wasFavorite
          ? [...new Set([...current, itemId])]
          : current.filter((id) => id !== itemId);
        const restoredState = { userId, ids: restored };
        cloudFavoriteIdsRef.current = restoredState;
        setCloudFavorites(restoredState);
        setActionError(
          error instanceof Error
            ? error.message
            : "Не удалось сохранить избранное в Supabase.",
        );
      } finally {
        pendingItemIdsRef.current.delete(itemId);
      }
    })();
  }

  const cloudFavoriteIds = cloudFavorites?.userId === userId ? cloudFavorites.ids : [];
  const cloudErrorMessage = cloudError?.userId === userId ? cloudError.message : "";
  const favoriteIds = userId && cloudFavorites?.userId === userId
    ? cloudFavoriteIds
    : localFavoriteIds;
  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds,
        error: snapshotError || actionError || cloudErrorMessage
          ? localizedError(language, snapshotError || actionError || cloudErrorMessage, "favorites.error.general")
          : "",
        isReady: authReady && (userId ? cloudReadyFor === userId : snapshot !== SERVER_FAVORITES_SNAPSHOT),
        toggleFavorite,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites must be used within FavoritesProvider");
  }
  return context;
}
