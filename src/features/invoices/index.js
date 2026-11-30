import InvoicesPage from "./InvoicesPage";
import reducer from "./invoicesSlice";
import { STAFF_ROLES } from "@/utils/constants";

export * from "./invoicesSlice";

const invoicesFeature = {
  key: "invoices",
  path: "/invoices",
  label: "Invoices & Payments",
  icon: "",
  roles: STAFF_ROLES,
  component: InvoicesPage,
  reducerKey: "invoices",
  reducer,
};

export default invoicesFeature;
