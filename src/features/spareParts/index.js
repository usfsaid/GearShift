import SparePartsPage from "./SparePartsPage";
import reducer from "./sparePartsSlice";
import { STAFF_ROLES } from "@/utils/constants";

export * from "./sparePartsSlice";

const sparePartsFeature = {
  key: "spareParts",
  path: "/spare-parts",
  label: "Spare Parts & Prices",
  icon: "",
  roles: STAFF_ROLES,
  component: SparePartsPage,
  reducerKey: "spareParts",
  reducer,
};

export default sparePartsFeature;
