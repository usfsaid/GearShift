import createCrudSlice from "@/app/createCrudSlice";
import createApiThunk from "@/app/createApiThunk";
import { releaseService } from "./api";

const { reducer, thunks } = createCrudSlice("releases", releaseService);

export const { fetchAll: fetchReleases } = thunks;

export const releaseVehicle = createApiThunk(
  "releases/release",
  async (payload, { dispatch }) => {
    await releaseService.release(payload);
    await dispatch(fetchReleases());
  },
);

export const selectReleases = (state) => state.releases;
export default reducer;
