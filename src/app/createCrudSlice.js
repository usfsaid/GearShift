import { createSlice } from "@reduxjs/toolkit";
import createApiThunk from "./createApiThunk";

export default function createCrudSlice(name, service) {
  //get data
  const fetchAll = createApiThunk(`${name}/fetchAll`, () => service.getAll());

  //create
  const create = createApiThunk(
    `${name}/create`,
    async (payload, { dispatch }) => {
      const created = await service.create(payload);
      await dispatch(fetchAll());
      return created;
    },
  );

  //update
  const update = createApiThunk(
    `${name}/update`,
    async ({ id, payload }, { dispatch }) => {
      const updated = await service.update(id, payload);
      await dispatch(fetchAll());
      return updated;
    },
  );

  //remove: accepts an id, or { id, force } to also delete the dependants
  const remove = createApiThunk(`${name}/remove`, async (arg, { dispatch }) => {
    const { id, force } = typeof arg === "object" ? arg : { id: arg };
    await service.remove(id, { force });
    await dispatch(fetchAll());
  });

  const slice = createSlice({
    name,
    initialState: { items: [], status: "idle" },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchAll.pending, (state) => {
          state.status = "loading";
        })
        .addCase(fetchAll.fulfilled, (state, action) => {
          state.status = "succeeded";
          state.items = action.payload;
        })
        .addCase(fetchAll.rejected, (state) => {
          state.status = "failed";
        });
    },
  });

  return {
    reducer: slice.reducer,
    thunks: { fetchAll, create, update, remove },
  };
}
