import { LAST_SEEN_NOTIFICATION_KEY } from "@/data/constants";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type NotificationStore = {
  lastSeen: Record<string, number>; // { businessIdx: timestamp }
  setLastSeen: (businessIdx: string, timestamp: number) => void;
  getLastSeen: (businessIdx: string) => number | undefined;
};

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      lastSeen: {},
      setLastSeen: (businessIdx, timestamp) =>
        set((state) => ({
          lastSeen: {
            ...state.lastSeen,
            [businessIdx]: timestamp,
          },
        })),
      getLastSeen: (businessIdx) => {
        const state = get();
        if (!state.lastSeen[businessIdx]) {
          const now = Date.now();
          set((s) => ({
            lastSeen: { ...s.lastSeen, [businessIdx]: now },
          }));
          return now;
        }
        return state.lastSeen[businessIdx];
      },
    }),
    {
      name: LAST_SEEN_NOTIFICATION_KEY, // saves in localStorage
    },
  ),
);
