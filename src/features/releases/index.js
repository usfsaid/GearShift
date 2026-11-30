import ReleasesPage from "./ReleasesPage";
import reducer from "./releasesSlice";
import { STAFF_ROLES } from "@/utils/constants";

export * from "./releasesSlice";

const releasesFeature = {
  key: "releases",
  path: "/releases",
  label: "Vehicle Release",
  icon: "",
  roles: STAFF_ROLES,
  component: ReleasesPage,
  reducerKey: "releases",
  reducer,
};

export default releasesFeature;
