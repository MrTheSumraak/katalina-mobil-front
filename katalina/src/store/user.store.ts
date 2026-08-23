import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { TUser } from "@/lib/types.ts/userType";

interface IUserStore {
    me: TUser | null;
    user: TUser | null;
    isLoading: boolean;
    isMeLoading: boolean;
    hasHydrated: boolean;
    setMe: (user: TUser | null) => void;
    setUser: (user: TUser | null) => void;
    setLoading: (loading: boolean) => void;
    setMeLoading: (loading: boolean) => void;
    setHasHydrated: (value: boolean) => void;
    logout: () => void;
}

export const useUserStore = create<IUserStore>()(
    devtools(
        persist(
            (set) => ({
                me: null,
                user: null,
                isLoading: false,
                isMeLoading: true, // считаем "загружается", пока не доказано обратное
                hasHydrated: false,
                setMe: (user) => set({ me: user }),
                setUser: (user) => set({ user }),
                setLoading: (loading) => set({ isLoading: loading }),
                setMeLoading: (loading) => set({ isMeLoading: loading }),
                setHasHydrated: (value) => set({ hasHydrated: value }),
                logout: () => set({ me: null, user: null }),
            }),
            {
                name: "user-storage",
                partialize: (state) => ({ me: state.me }), // кэшируем только me, не user/isLoading
                onRehydrateStorage: () => (state) => {
                    state?.setHasHydrated(true);
                },
            }
        ),
        { name: "UserStore" }
    )
);