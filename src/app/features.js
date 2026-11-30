import uiReducer from "./uiSlice";
import authFeature from "@/features/auth";
import dashboardFeature from "@/features/dashboard";
import peopleFeature from "@/features/people";
import customersFeature from "@/features/customers";
import usersFeature from "@/features/users";
import jobOrdersFeature from "@/features/jobOrders";
import faultsFeature from "@/features/faults";
import assignmentsFeature from "@/features/assignments";
import sparePartsFeature from "@/features/spareParts";
import invoicesFeature from "@/features/invoices";
import releasesFeature from "@/features/releases";
import specializationsFeature from "@/features/specializations";

export const features = [
  authFeature,
  dashboardFeature,
  peopleFeature,
  customersFeature,
  usersFeature,
  jobOrdersFeature,
  faultsFeature,
  assignmentsFeature,
  sparePartsFeature,
  invoicesFeature,
  releasesFeature,
  specializationsFeature,
];

export const publicRoutes = features.filter((feature) => feature.public);

export const navRoutes = features.filter(
  (feature) => feature.path && !feature.public,
);

export const reducers = {
  ui: uiReducer,
  ...Object.fromEntries(
    features
      .filter((feature) => feature.reducer && feature.reducerKey)
      .map((feature) => [feature.reducerKey, feature.reducer]),
  ),
};
