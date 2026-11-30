import { useState } from "react";
import { useSelector } from "react-redux";
import useLoad from "@/hooks/useLoad";
import useModalState from "@/hooks/useModalState";
import useContextMenu from "@/hooks/useContextMenu";
import usePermissions from "@/hooks/usePermissions";
import { useAction, useNotify, useRun } from "@/hooks/useActions";
import PageHeader from "@/components/common/PageHeader";
import AddButton from "@/components/common/AddButton";
import ContextMenu from "@/components/common/ContextMenu";
import CrudModals from "@/components/common/CrudModals";
import FormModal from "@/components/common/FormModal";
import FaultCard from "./FaultCard";
import {
  assignFault,
  completeFault,
  createFault,
  deleteFault,
  fetchFaults,
  selectFaults,
  setFaultApproval,
  updateFault,
} from "./faultsSlice";
import { fetchJobOrders, selectJobOrders } from "@/features/jobOrders";
import {
  fetchSpecializations,
  selectSpecializations,
} from "@/features/specializations";
import { fetchUsers, selectUsers } from "@/features/users";
import { selectSearchTerm } from "@/app/uiSlice";
import {
  APPROVAL,
  FAULT_STATUS,
  SEVERITY,
  isTechnicalSpecialization,
} from "@/utils/constants";
import { jobNumber } from "@/utils/format";
import {
  approvalLabels,
  severityLabels,
  specializationLabels,
} from "@/utils/labels";
import { matchesSearch } from "@/utils/search";
import { getTechnicianOptions } from "@/utils/technicians";
import { isNonNegative } from "@/utils/validators";

const toInitial = (f) => ({
  jobOrderId: f.jobOrderId,
  severity: f.severity,
  faultDescription: f.faultDescription,
  requiredSpecializationId: f.requiredSpecializationId,
  laborCost: f.laborCost,
  approvalStatus: f.approvalStatus,
});

export default function FaultsPage() {
  const run = useRun();
  const act = useAction();
  const notify = useNotify();
  const modal = useModalState();
  const { menu, open, close } = useContextMenu();
  const { user, canManage } = usePermissions();
  const [assignTarget, setAssignTarget] = useState(null);

  const { items: faults } = useSelector(selectFaults);
  const { items: orders } = useSelector(selectJobOrders);
  const { items: specializations } = useSelector(selectSpecializations);
  const { items: users } = useSelector(selectUsers);
  const term = useSelector(selectSearchTerm);
  useLoad(fetchFaults, fetchJobOrders, fetchSpecializations, fetchUsers);

  // Technicians only see the faults assigned to them
  const visibleFaults = faults.filter(
    (f) =>
      (canManage || f.assignedUserId === user.userId) && matchesSearch(f, term),
  );

  const isEdit = modal.state?.mode === "edit";
  const fields = [
    {
      name: "jobOrderId",
      label: "Job order",
      type: "select",
      disabled: isEdit,
      options: orders.map((o) => ({
        value: o.jobOrderId,
        label: `${jobNumber(o.jobOrderId)} — ${o.vehicleName}`,
      })),
    },
    {
      name: "severity",
      label: "Severity",
      type: "select",
      defaultValue: SEVERITY.MEDIUM,
      options: Object.values(SEVERITY).map((s) => ({
        value: s,
        label: severityLabels[s] ?? s,
      })),
    },
    { name: "faultDescription", label: "Fault", full: true },
    {
      name: "requiredSpecializationId",
      label: "Specialization",
      type: "select",
      options: specializations.filter(isTechnicalSpecialization).map((s) => ({
        value: s.specializationId,
        label:
          specializationLabels[s.specializationName] ?? s.specializationName,
      })),
    },
    {
      name: "laborCost",
      label: "Labor cost (EGP)",
      type: "number",
      defaultValue: "0",
    },
    {
      name: "approvalStatus",
      label: "Customer decision",
      type: "select",
      full: true,
      defaultValue: String(APPROVAL.PENDING),
      options: Object.values(APPROVAL).map((a) => ({
        value: a,
        label: approvalLabels[a],
      })),
    },
  ];

  const validate = (v) =>
    !v.jobOrderId
      ? "Fill in all required fields"
      : v.faultDescription.length < 3
        ? "Describe the fault"
        : !isNonNegative(v.laborCost)
          ? "Labor cost must be zero or more"
          : "";

  const toPayload = (v) => ({
    jobOrderId: Number(v.jobOrderId),
    severity: v.severity,
    faultDescription: v.faultDescription,
    requiredSpecializationId: Number(v.requiredSpecializationId),
    laborCost: Number(v.laborCost),
    approvalStatus: Number(v.approvalStatus),
  });

  const decide = (fault, approvalStatus) =>
    act(
      setFaultApproval({ id: fault.jobOrderFaultId, approvalStatus }),
      approvalStatus === APPROVAL.APPROVED
        ? "Fault approved"
        : "Rejection recorded",
    );

  const getActions = (fault) => {
    const items = [];
    const isMine = fault.assignedUserId === user.userId;
    if (
      canManage &&
      fault.approvalStatus === APPROVAL.APPROVED &&
      fault.faultStatus !== FAULT_STATUS.COMPLETED
    ) {
      items.push({
        label: "⚒ Assign / change technician",
        onClick: () => setAssignTarget(fault),
      });
    }
    if (
      fault.faultStatus === FAULT_STATUS.IN_PROGRESS &&
      (canManage || isMine)
    ) {
      items.push({
        label: "✓ Finish fault",
        onClick: () =>
          act(
            completeFault(fault.jobOrderFaultId),
            "Fault finished. The technician is available again",
          ),
      });
    }
    if (canManage) items.push(...modal.crudActions(fault));
    return items;
  };

  return (
    <>
      <PageHeader
        eyebrow=""
        title="Inspection & Faults"
        subtitle=""
        actions={canManage && <AddButton onClick={modal.openAdd} />}
      />

      {visibleFaults.length ? (
        <div className="row g-3">
          {visibleFaults.map((fault) => (
            <div
              key={fault.jobOrderFaultId}
              className="col-12 col-md-6 col-xl-4"
            >
              <FaultCard
                fault={fault}
                canDecide={canManage}
                onDecision={decide}
                onMenu={(event, f) => open(event, getActions(f))}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="card card-body text-secondary">
          No tasks are assigned to you.
        </div>
      )}
      <ContextMenu menu={menu} onClose={close} />

      <CrudModals
        modal={modal}
        entityLabel="Fault"
        fields={fields}
        validate={validate}
        toInitial={toInitial}
        onCreate={(v) => run(createFault(toPayload(v)))}
        onUpdate={(fault, v) =>
          run(updateFault({ id: fault.jobOrderFaultId, payload: toPayload(v) }))
        }
        onDelete={(fault) => run(deleteFault(fault.jobOrderFaultId))}
      />

      {assignTarget && (
        <FormModal
          title="Assign technician"
          fields={[
            {
              name: "userId",
              label: "Technician",
              type: "select",
              full: true,
              options: [
                { value: "", label: "— Unassigned —" },
                ...getTechnicianOptions(users, assignTarget),
              ],
            },
          ]}
          initialValues={{ userId: assignTarget.assignedUserId ?? "" }}
          onClose={() => setAssignTarget(null)}
          onSubmit={async (v) => {
            await run(
              assignFault({
                id: assignTarget.jobOrderFaultId,
                userId: v.userId ? Number(v.userId) : null,
              }),
            );
            notify(v.userId ? "Technician assigned" : "Assignment removed");
          }}
        />
      )}
    </>
  );
}
