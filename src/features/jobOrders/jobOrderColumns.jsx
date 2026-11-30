import StatusBadge from "@/components/common/StatusBadge";
import { jobOrderStatusVariant } from "@/utils/badges";
import { jobNumber } from "@/utils/format";
import { jobOrderStatusLabels } from "@/utils/labels";

// Used by the dashboard and the job orders page
export const jobOrderColumns = [
  {
    key: "vehicle",
    header: "Vehicle / Customer",
    render: (order) => (
      <>
        <b>{order.vehicleName}</b>
        <span className="d-block small text-secondary">
          {order.customerName} · {order.plateNumber}
        </span>
      </>
    ),
  },
  {
    key: "number",
    header: "Order no.",
    render: (order) => jobNumber(order.jobOrderId),
  },
  {
    key: "complaint",
    header: "Complaint / Service",
    render: (order) => order.initialComplaint,
  },
  {
    key: "technicians",
    header: "Technicians",
    render: (order) => order.technicians.join(", ") || "—",
  },
  {
    key: "status",
    header: "Status",
    render: (order) => (
      <StatusBadge variant={jobOrderStatusVariant[order.orderStatus]}>
        {jobOrderStatusLabels[order.orderStatus] ?? order.orderStatus}
      </StatusBadge>
    ),
  },
];
