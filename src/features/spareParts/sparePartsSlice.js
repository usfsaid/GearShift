import createCrudSlice from "@/app/createCrudSlice";
import { sparePartService } from "./api";

const { reducer, thunks } = createCrudSlice("spareParts", sparePartService);

export const {
  fetchAll: fetchSpareParts,
  create: createSparePart,
  update: updateSparePart,
  remove: deleteSparePart,
} = thunks;
export const selectSpareParts = (state) => state.spareParts;
export default reducer;
