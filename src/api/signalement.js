import api from "./client";

export async function fetchSignalements(page = 1, params = {}) {
  const res = await api.get(`/signalements`, { params: { page, ...params } });
  return res.data;
}

export async function fetchSignalement(id) {
  const res = await api.get(`/signalements/${id}`);
  return res.data;
}

export async function createSignalement(formData) {
  const res = await api.post(`/signalements/create`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

// ─── Admin ────────────────────────────────────────────────
export async function fetchSignalementsAdmin(params = {}) {
  const res = await api.get(`/admin/signalements`, { params });
  return res.data;
}

export async function changerStatut(id, statut, commentaire) {
  const res = await api.patch(`/signalements/${id}/statut`, { statut, commentaire });
  return res.data;
}

export async function assignerAgent(id, agentId) {
  const res = await api.patch(`/signalements/${id}/assigner`, { agentId });
  return res.data;
}