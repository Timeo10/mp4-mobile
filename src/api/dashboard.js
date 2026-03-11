import api from "./client";

export async function fetchDashboard() {
  const res = await api.get(`/dashboard`);
  return res.data;
}

export async function fetchChartData(type) {
  const res = await api.get(`/dashboard/charts`, { params: { type } });
  return res.data;
}