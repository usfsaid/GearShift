import api from "@/api/axiosClient";
import { createCrudService } from "@/api/crudService";

export const jobOrderService = {
  ...createCrudService("job-orders"),
  intake: (payload) =>
    api.post("/job-orders/intake", payload).then((res) => res.data),
  changeStatus: (id, orderStatus) =>
    api
      .patch(`/job-orders/${id}/status`, { orderStatus })
      .then((res) => res.data),
};
