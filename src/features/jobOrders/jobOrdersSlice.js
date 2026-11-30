import createCrudSlice from "@/app/createCrudSlice";
import createApiThunk from "@/app/createApiThunk";
import { jobOrderService } from "./api";

const { reducer, thunks } = createCrudSlice("jobOrders", jobOrderService);

export const {
  fetchAll: fetchJobOrders,
  update: updateJobOrder,
  remove: deleteJobOrder,
} = thunks;

// Find-or-create customer + vehicle, then open the job order
export const intakeJobOrder = createApiThunk(
  "jobOrders/intake",
  async (payload, { dispatch }) => {
    const order = await jobOrderService.intake(payload);
    await dispatch(fetchJobOrders());
    return order;
  },
);

export const changeJobOrderStatus = createApiThunk(
  "jobOrders/changeStatus",
  async ({ id, orderStatus }, { dispatch }) => {
    await jobOrderService.changeStatus(id, orderStatus);
    await dispatch(fetchJobOrders());
  },
);

export const selectJobOrders = (state) => state.jobOrders;
export default reducer;
