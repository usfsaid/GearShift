import StatusBadge from "@/components/common/StatusBadge";
import {
  approvalVariant,
  faultStatusVariant,
  severityVariant,
} from "@/utils/badges";
import { jobNumber, money } from "@/utils/format";
import {
  approvalLabels,
  faultStatusLabels,
  severityLabels,
  specializationLabels,
} from "@/utils/labels";
import { APPROVAL } from "@/utils/constants";

export default function FaultCard({ fault, canDecide, onDecision, onMenu }) {
  return (
    <div className="card h-100" onContextMenu={(e) => onMenu(e, fault)}>
      <div className="card-body d-flex flex-column">
        <div className="d-flex flex-wrap gap-1 mb-2">
          <StatusBadge variant={severityVariant[fault.severity]}>
            {severityLabels[fault.severity] ?? fault.severity}
          </StatusBadge>
          <StatusBadge variant={approvalVariant[fault.approvalStatus]}>
            {approvalLabels[fault.approvalStatus]}
          </StatusBadge>
          <StatusBadge variant={faultStatusVariant[fault.faultStatus]}>
            {faultStatusLabels[fault.faultStatus] ?? fault.faultStatus}
          </StatusBadge>
        </div>

        <h3 className="h6 fw-bold">{fault.faultDescription}</h3>
        <p className="text-secondary flex-grow-1 mb-3">
          {jobNumber(fault.jobOrderId)}
          <br />
          Specialization:{" "}
          {specializationLabels[fault.specializationName] ??
            fault.specializationName}
          {fault.assignedUserName && ` · Technician: ${fault.assignedUserName}`}
        </p>

        <div className="d-flex justify-content-between align-items-center gap-2 border-top pt-2">
          <span className="text-secondary">
            Labor <b className="text-body">{money(fault.laborCost)}</b>
          </span>
          <span className="d-inline-flex align-items-center gap-1">
            {canDecide && fault.approvalStatus === APPROVAL.PENDING && (
              <>
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  onClick={() => onDecision(fault, APPROVAL.APPROVED)}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => onDecision(fault, APPROVAL.REJECTED)}
                >
                  Reject
                </button>
              </>
            )}
            <button
              type="button"
              className="btn btn-link btn-sm text-warning text-decoration-none"
              onClick={(e) => onMenu(e, fault)}
            >
              ⋮
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
