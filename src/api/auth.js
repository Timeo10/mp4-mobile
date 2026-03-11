import api from "./client";

export async function login(email, password) {
  const res = await api.post(`/auth/login`, { email, password });
  return res.data; // { token, user }
}

export async function register(payload) {
  const res = await api.post(`/auth/register`, payload);
  return res.data; // { token, user }
}

export async function fetchProfile() {
  const res = await api.get(`/auth/profile`);
  return res.data;
}