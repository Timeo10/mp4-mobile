import axios from "axios";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";

function extractHost(value) {
  if (!value || typeof value !== "string") {
    return null;
  }

  return value.split(",")[0].split(":")[0].trim() || null;
}

function buildDevApiUrl() {
  const explicitUrl =
    process.env.EXPO_PUBLIC_API_URL ||
    Constants.expoConfig?.extra?.apiUrl ||
    Constants.manifest2?.extra?.expoClient?.extra?.apiUrl;

  if (explicitUrl) {
    return explicitUrl;
  }

  const expoHost =
    extractHost(Constants.expoGoConfig?.debuggerHost) ||
    extractHost(Constants.manifest2?.extra?.expoClient?.hostUri) ||
    extractHost(Constants.expoConfig?.hostUri);

  if (expoHost) {
    return `http://${expoHost}:3000`;
  }

  return "http://127.0.0.1:3000";
}

export const API_URL = buildDevApiUrl();

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Client": "mobile",
  },
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
