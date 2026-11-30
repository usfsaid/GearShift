import createCrudSlice from "@/app/createCrudSlice";
import createApiThunk from "@/app/createApiThunk";
import { invoiceService } from "./api";

const { reducer, thunks } = createCrudSlice("invoices", invoiceService);

export const {
  fetchAll: fetchInvoices,
  create: createInvoice,
  update: updateInvoice,
  remove: deleteInvoice,
} = thunks;

export const addPayment = createApiThunk(
  "invoices/addPayment",
  async ({ id, payload }, { dispatch }) => {
    await invoiceService.addPayment(id, payload);
    await dispatch(fetchInvoices());
  },
);

export const selectInvoices = (state) => state.invoices;
export default reducer;
