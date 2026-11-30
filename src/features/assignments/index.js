import AssignmentsPage from "./AssignmentsPage";
import { ROLES } from "@/utils/constants";

const TECH_VISIBLE = [ROLES.ADMIN, ROLES.RECEPTIONIST, ROLES.TECHNICIAN];

const assignmentsFeature = {
  key: "assignments",
  path: "/assignments",
  label: "Task Assignment",
  icon: "",
  roles: TECH_VISIBLE,
  component: AssignmentsPage,
};

export default assignmentsFeature;
