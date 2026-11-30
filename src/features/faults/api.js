import api from "@/api/axiosClient";
import { createCrudService } from "@/api/crudService";

export const faultService = {
  ...createCrudService("faults"),
  setApproval: (id, approvalStatus) =>
    api
      .patch(`/faults/${id}/approval`, { approvalStatus })
      .then((res) => res.data),
  assign: (id, userId) =>
    api.patch(`/faults/${id}/assign`, { userId }).then((res) => res.data),
  complete: (id) => api.patch(`/faults/${id}/complete`).then((res) => res.data),
};
