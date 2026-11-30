import api from "@/api/axiosClient";

export const releaseService = {
  getAll: () => api.get("/releases").then((res) => res.data),
  release: (payload) => api.post("/releases", payload).then((res) => res.data),
};
