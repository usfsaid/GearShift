import api from "./axiosClient";

export const createCrudService = (resource) => ({
  //get
  getAll: () => api.get(`/${resource}`).then((res) => res.data),

  //post
  create: (payload) =>
    api.post(`/${resource}`, payload).then((res) => res.data),

  //put
  update: (id, payload) =>
    api.put(`/${resource}/${id}`, payload).then((res) => res.data),

  //remove (force=true also deletes the dependants listed in the confirmation)
  remove: (id, { force } = {}) =>
    api
      .delete(`/${resource}/${id}`, {
        params: force ? { force: "true" } : undefined,
      })
      .then((res) => res.data),
});
