import api from "@/api/axiosClient";
import { createCrudService } from "@/api/crudService";

export const invoiceService = {
  ...createCrudService("invoices"),
  addPayment: (id, payload) =>
    api.post(`/invoices/${id}/payments`, payload).then((res) => res.data),
};
