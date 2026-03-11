import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import api from "../api/client";

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  booting: true,

  bootstrap: async () => {
    try {
      const token = await SecureStore.getItemAsync("token");

      if (!token) {
        set({
          user: null,
          isAuthenticated: false,
          booting: false,
        });
        return;
      }

      const res = await api.get("/api/auth/profile");

      set({
        user: res.data.user,
        isAuthenticated: true,
        booting: false,
      });
    } catch (e) {
      await SecureStore.deleteItemAsync("token");
      set({
        user: null,
        isAuthenticated: false,
        booting: false,
      });
    }
  },

  login: async (email, password) => {
    const res = await api.post("/api/auth/login", { email, password });

    await SecureStore.setItemAsync("token", res.data.token);

    set({
      user: res.data.user,
      isAuthenticated: true,
      booting: false,
    });
  },

  register: async (payload) => {
    const res = await api.post("/api/auth/register", payload);

    await SecureStore.setItemAsync("token", res.data.token);

    set({
      user: res.data.user,
      isAuthenticated: true,
      booting: false,
    });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync("token");

    set({
      user: null,
      isAuthenticated: false,
      booting: false,
    });
  },
}));