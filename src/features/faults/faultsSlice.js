import createCrudSlice from "@/app/createCrudSlice";
import createApiThunk from "@/app/createApiThunk";
import { faultService } from "./api";
import { fetchUsers } from "@/features/users";
import { fetchJobOrders } from "@/features/jobOrders";

const { reducer, thunks } = createCrudSlice("faults", faultService);

export const {
  fetchAll: fetchFaults,
  create: createFault,
  update: updateFault,
  remove: deleteFault,
} = thunks;

// Assignments change technician availability and the technicians shown on job orders
const refreshRelated = (dispatch) =>
  Promise.all([
    dispatch(fetchFaults()),
    dispatch(fetchUsers()),
    dispatch(fetchJobOrders()),
  ]);

export const setFaultApproval = createApiThunk(
  "faults/setApproval",
  async ({ id, approvalStatus }, { dispatch }) => {
    await faultService.setApproval(id, approvalStatus);
    await refreshRelated(dispatch);
  },
);

export const assignFault = createApiThunk(
  "faults/assign",
  async ({ id, userId }, { dispatch }) => {
    await faultService.assign(id, userId);
    await refreshRelated(dispatch);
  },
);

export const completeFault = createApiThunk(
  "faults/complete",
  async (id, { dispatch }) => {
    await faultService.complete(id);
    await refreshRelated(dispatch);
  },
);

export const selectFaults = (state) => state.faults;
export default reducer;
