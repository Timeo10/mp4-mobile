import { fetchSignalementsAdmin } from "./signalement";
import api from "./client";

async function fetchCount(statut) {
  const data = await fetchSignalementsAdmin(statut ? { statut } : {});
  return data?.pagination?.total || 0;
}

export async function fetchDashboard() {
  const [signales, enCours, collectes, total] = await Promise.all([
    fetchCount("signale"),
    fetchCount("en_cours"),
    fetchCount("collecte"),
    fetchCount(),
  ]);

  return {
    statsRapides: {
      signales,
      enCours,
      collectes,
      total,
    },
  };
}

export async function fetchChartData(type) {
  const res = await api.get(`/api/chart-data`, { params: { type } });
  return res.data;
}
