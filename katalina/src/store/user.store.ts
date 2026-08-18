import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { TUser } from "@/lib/types.ts/userType";

interface IUserStore {
    me: TUser | null;
    user: TUser | null;
    isLoading: boolean;
    setMe: (user: TUser | null) => void;
    setUser: (user: TUser | null) => void;
    setLoading: (loading: boolean) => void;
    logout: () => void;
}

export const useUserStore = create<IUserStore>()(
    devtools(
        (set) => ({
            me: null,
            user: null,
            isLoading: false,
            setMe: (user) => set({ me: user }),
            setUser: (user) => set({ user }),
            setLoading: (loading) => set({ isLoading: loading }),
            logout: () => set({ me: null, user: null }),
        }),
        { name: "UserStore" }
    )
);
