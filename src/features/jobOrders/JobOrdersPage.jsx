import { useDispatch, useSelector } from "react-redux";
import useLoad from "@/hooks/useLoad";
import useModalState from "@/hooks/useModalState";
import usePermissions from "@/hooks/usePermissions";
import { useAction, useRun } from "@/hooks/useActions";
import PageHeader from "@/components/common/PageHeader";
import Panel from "@/components/common/Panel";
import DataTable from "@/components/common/DataTable";
import AddButton from "@/components/common/AddButton";
import CrudModals from "@/components/common/CrudModals";
import { openIntake } from "@/app/uiSlice";
import {
  changeJobOrderStatus,
  deleteJobOrder,
  fetchJobOrders,
  selectJobOrders,
  updateJobOrder,
} from "./jobOrdersSlice";
import { jobOrderColumns } from "./jobOrderColumns";
import { JOB_ORDER_STATUS } from "@/utils/constants";
import { jobOrderStatusLabels } from "@/utils/labels";

const toInitial = (order) => ({
  initialComplaint: order.initialComplaint,
  orderStatus: order.orderStatus,
});
const validate = (v) =>
  v.initialComplaint.length < 3 ? "Describe the complaint clearly" : "";

export default function JobOrdersPage() {
  const dispatch = useDispatch();
  const run = useRun();
  const act = useAction();
  const { canManage } = usePermissions();
  const modal = useModalState(() => dispatch(openIntake())); // adding = opening the intake dialog
  const { items, status } = useSelector(selectJobOrders);
  useLoad(fetchJobOrders);

  const fields = [
    {
      name: "initialComplaint",
      label: "Complaint / Service",
      type: "textarea",
      full: true,
    },
    {
      name: "orderStatus",
      label: "Status",
      type: "select",
      full: true,
      options: Object.values(JOB_ORDER_STATUS).map((s) => ({
        value: s,
        label: jobOrderStatusLabels[s] ?? s,
      })),
    },
  ];

  const setStatus = (order, orderStatus) =>
    act(
      changeJobOrderStatus({ id: order.jobOrderId, orderStatus }),
      "Status updated",
    );

  const getActions = (order) => [
    {
      label: `▶ ${jobOrderStatusLabels.InProgress}`,
      onClick: () => setStatus(order, JOB_ORDER_STATUS.IN_PROGRESS),
    },
    {
      label: `✓ ${jobOrderStatusLabels.Completed}`,
      onClick: () => setStatus(order, JOB_ORDER_STATUS.COMPLETED),
    },
    {
      label: `✕ ${jobOrderStatusLabels.Cancelled}`,
      onClick: () => setStatus(order, JOB_ORDER_STATUS.CANCELLED),
    },
    ...modal.crudActions(order),
  ];

  return (
    <>
      <PageHeader
        eyebrow="RECEPTION"
        title="Reception & Job Orders"
        subtitle="."
      />
      <Panel
        title="Job orders"
        subtitle=""
        extra={canManage && <AddButton onClick={modal.openAdd} />}
      >
        <DataTable
          columns={jobOrderColumns}
          rows={items}
          rowKey="jobOrderId"
          loading={status === "loading"}
          getActions={canManage ? getActions : undefined}
        />
      </Panel>

      <CrudModals
        modal={modal}
        entityLabel="Job order"
        fields={fields}
        validate={validate}
        toInitial={toInitial}
        onUpdate={(order, v) =>
          run(
            updateJobOrder({
              id: order.jobOrderId,
              payload: {
                initialComplaint: v.initialComplaint,
                orderStatus: v.orderStatus,
              },
            }),
          )
        }
        onDelete={(order, options) =>
          run(deleteJobOrder({ id: order.jobOrderId, force: options?.force }))
        }
      />
    </>
  );
}
