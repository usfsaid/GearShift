import { useSelector } from "react-redux";
import useLoad from "@/hooks/useLoad";
import { selectIntakeOpen } from "@/app/uiSlice";
import { fetchJobOrders } from "./jobOrdersSlice";
import IntakeModal from "./IntakeModal";

export default function JobOrdersLayoutExtras() {
  const intakeOpen = useSelector(selectIntakeOpen);
  useLoad(fetchJobOrders); // feeds the open-orders badge in the sidebar

  return intakeOpen ? <IntakeModal /> : null;
}
