import api from "./client";

export async function fetchUtilisateurs(role = "all") {
  const res = await api.get(`/admin/utilisateurs`, { params: { role } });
  return res.data;
}

export async function toggleUtilisateur(id) {
  const res = await api.post(`/admin/utilisateurs/${id}/toggle`);
  return res.data;
}

export async function createAgent(payload) {
  const res = await api.post(`/admin/utilisateurs/create`, payload);
  return res.data;
}

export async function fetchClassement() {
  const res = await api.get(`/classement`);
  return res.data;
}
