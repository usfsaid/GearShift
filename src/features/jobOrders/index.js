import JobOrdersPage from "./JobOrdersPage";
import JobOrdersLayoutExtras from "./JobOrdersLayoutExtras";
import NewIntakeButton from "./NewIntakeButton";
import OpenOrdersBadge from "./OpenOrdersBadge";
import reducer from "./jobOrdersSlice";
import { STAFF_ROLES } from "@/utils/constants";

export * from "./jobOrdersSlice";
export { jobOrderColumns } from "./jobOrderColumns";

const jobOrdersFeature = {
  key: "jobOrders",
  path: "/job-orders",
  label: "Reception & Job Orders",
  icon: "",
  roles: STAFF_ROLES,
  component: JobOrdersPage,
  reducerKey: "jobOrders",
  reducer,
  Badge: OpenOrdersBadge,
  TopbarAction: NewIntakeButton,
  LayoutExtras: JobOrdersLayoutExtras,
};

export default jobOrdersFeature;
