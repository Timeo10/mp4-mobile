import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import api from "../api/client";

const useAppStore = create((set) => ({
  isAuthenticated: false,
  user: null,
  booting: true,

  bootstrap: async () => {
    try {
      const token = await SecureStore.getItemAsync("token");

      if (!token) {
        set({ isAuthenticated: false, user: null, booting: false });
        return;
      }

      // idéalement : récupérer le profil API JSON ici
      // si ton endpoint /auth/profile renvoie une vue EJS, il faut créer
      // un endpoint API dédié, par ex /api/auth/profile ou /auth/me

      set({
        isAuthenticated: true,
        user: null,
        booting: false,
      });
    } catch (e) {
      set({ isAuthenticated: false, user: null, booting: false });
    }
  },

  setAuth: async (token, user) => {
    await SecureStore.setItemAsync("token", token);
    set({ isAuthenticated: true, user, booting: false });
  },

  login: async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    await SecureStore.setItemAsync("token", res.data.token);
    set({
      isAuthenticated: true,
      user: res.data.user,
      booting: false,
    });
  },

  register: async (payload) => {
    const res = await api.post("/auth/register", payload);
    await SecureStore.setItemAsync("token", res.data.token);
    set({
      isAuthenticated: true,
      user: res.data.user,
      booting: false,
    });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync("token");
    set({ isAuthenticated: false, user: null, booting: false });
  },
}));

export default useAppStore;