import { useSelector } from "react-redux";
import useLoad from "@/hooks/useLoad";
import usePermissions from "@/hooks/usePermissions";
import { useAction } from "@/hooks/useActions";
import PageHeader from "@/components/common/PageHeader";
import Panel from "@/components/common/Panel";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import {
  assignFault,
  completeFault,
  fetchFaults,
  selectFaults,
} from "@/features/faults";
import { fetchUsers, selectUsers } from "@/features/users";
import { APPROVAL, FAULT_STATUS } from "@/utils/constants";
import { faultStatusVariant, severityVariant } from "@/utils/badges";
import { jobNumber } from "@/utils/format";
import {
  faultStatusLabels,
  severityLabels,
  specializationLabels,
} from "@/utils/labels";
import { getTechnicianOptions } from "@/utils/technicians";

export default function AssignmentsPage() {
  const act = useAction();
  const { user, canManage } = usePermissions();
  const { items: faults, status } = useSelector(selectFaults);
  const { items: users } = useSelector(selectUsers);
  useLoad(fetchFaults, fetchUsers);

  const rows = faults.filter(
    (f) =>
      f.approvalStatus !== APPROVAL.REJECTED &&
      (canManage || f.assignedUserId === user.userId),
  );

  const assign = (fault, userId) =>
    act(
      assignFault({
        id: fault.jobOrderFaultId,
        userId: userId ? Number(userId) : null,
      }),
      userId ? "Technician assigned" : "Assignment removed",
    );

  const columns = [
    {
      key: "fault",
      header: "Fault",
      render: (f) => (
        <>
          <b>{f.faultDescription}</b>
          <span className="d-block small text-secondary">
            {jobNumber(f.jobOrderId)}
          </span>
        </>
      ),
    },
    {
      key: "specialization",
      header: "Specialization",
      render: (f) =>
        specializationLabels[f.specializationName] ?? f.specializationName,
    },
    {
      key: "severity",
      header: "Severity",
      render: (f) => (
        <StatusBadge variant={severityVariant[f.severity]}>
          {severityLabels[f.severity] ?? f.severity}
        </StatusBadge>
      ),
    },
    {
      key: "technician",
      header: "Technician",
      render: (f) => {
        if (f.approvalStatus === APPROVAL.PENDING) {
          return (
            <StatusBadge variant="warning">
              Awaiting customer decision
            </StatusBadge>
          );
        }
        if (f.faultStatus === FAULT_STATUS.COMPLETED || !canManage)
          return f.assignedUserName || "—";
        return (
          <select
            className="form-select form-select-sm"
            style={{ maxWidth: 190 }}
            aria-label="Technician"
            value={f.assignedUserId ?? ""}
            onChange={(e) => assign(f, e.target.value)}
          >
            <option value="">— Unassigned —</option>
            {getTechnicianOptions(users, f).map((o) => (
              <option key={o.value} value={o.value} disabled={o.disabled}>
                {o.label}
              </option>
            ))}
          </select>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (f) => (
        <>
          <StatusBadge variant={faultStatusVariant[f.faultStatus]}>
            {faultStatusLabels[f.faultStatus] ?? f.faultStatus}
          </StatusBadge>
          {f.faultStatus === FAULT_STATUS.IN_PROGRESS &&
            (canManage || f.assignedUserId === user.userId) && (
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm ms-2"
                onClick={() =>
                  act(
                    completeFault(f.jobOrderFaultId),
                    "Fault finished. The technician is available again",
                  )
                }
              >
                Finish
              </button>
            )}
        </>
      ),
    },
  ];

  return (
    <>
      <PageHeader eyebrow="" title="Task Assignment" subtitle="" />
      <Panel
        title="Faults and technicians"
        subtitle="You can change the technician any time before the fault is finished"
      >
        <DataTable
          columns={columns}
          rows={rows}
          rowKey="jobOrderFaultId"
          loading={status === "loading"}
        />
      </Panel>
    </>
  );
}
