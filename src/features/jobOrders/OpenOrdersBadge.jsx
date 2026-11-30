import { useSelector } from "react-redux";
import { isActiveOrder } from "@/utils/constants";

export default function OpenOrdersBadge() {
  const count = useSelector(
    (state) => state.jobOrders.items.filter(isActiveOrder).length,
  );
  if (!count) return null;
  return (
    <span className="badge rounded-pill text-bg-secondary ms-auto">
      {count}
    </span>
  );
}
