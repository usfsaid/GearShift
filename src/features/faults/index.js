import FaultsPage from "./FaultsPage";
import reducer from "./faultsSlice";
import { ROLES } from "@/utils/constants";

export * from "./faultsSlice";
export { default as FaultCard } from "./FaultCard";

const TECH_VISIBLE = [ROLES.ADMIN, ROLES.RECEPTIONIST, ROLES.TECHNICIAN];

const faultsFeature = {
  key: "faults",
  path: "/faults",
  label: "Inspection & Faults",
  icon: "",
  roles: TECH_VISIBLE,
  component: FaultsPage,
  reducerKey: "faults",
  reducer,
};

export default faultsFeature;
