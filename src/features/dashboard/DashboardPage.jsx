import { useSelector } from "react-redux";
import useLoad from "@/hooks/useLoad";
import usePermissions from "@/hooks/usePermissions";
import PageHeader from "@/components/common/PageHeader";
import Panel from "@/components/common/Panel";
import StatCard from "@/components/common/StatCard";
import DataTable from "@/components/common/DataTable";
import {
  fetchJobOrders,
  selectJobOrders,
  jobOrderColumns,
} from "@/features/jobOrders";
import { fetchFaults, selectFaults } from "@/features/faults";
import { fetchUsers, selectUsers } from "@/features/users";
import { fetchReleases, selectReleases } from "@/features/releases";
import {
  fetchSpecializations,
  selectSpecializations,
} from "@/features/specializations";
import {
  APPROVAL,
  ROLES,
  isActiveOrder,
  isTechnicalSpecialization,
} from "@/utils/constants";
import { date } from "@/utils/format";
import { specializationLabels } from "@/utils/labels";

export default function DashboardPage() {
  const { user } = usePermissions();
  const { items: orders } = useSelector(selectJobOrders);
  const { items: faults } = useSelector(selectFaults);
  const { items: users } = useSelector(selectUsers);
  const { items: releases } = useSelector(selectReleases);
  const { items: specializations } = useSelector(selectSpecializations);

  useLoad(
    fetchJobOrders,
    fetchFaults,
    fetchUsers,
    fetchReleases,
    fetchSpecializations,
  );

  const activeOrders = orders.filter(isActiveOrder);
  const technicians = users.filter(
    (u) => u.role === ROLES.TECHNICIAN && u.isActive,
  );
  const busyTechnicians = technicians.filter((u) => u.activeFault);
  const readyForRelease = releases.filter(
    (r) => !r.release && !r.hasOpenFaults && r.remainingAmount <= 0,
  );
  const pendingApprovals = faults.filter(
    (f) => f.approvalStatus === APPROVAL.PENDING,
  );

  const workload = specializations
    .filter(isTechnicalSpecialization)
    .map((s) => {
      const members = technicians.filter(
        (u) => u.specializationId === s.specializationId,
      );
      return {
        name: s.specializationName,
        total: members.length,
        busy: members.filter((u) => u.activeFault).length,
      };
    });

  return (
    <>
      <PageHeader title={`Welcome, ${user.firstName}`} subtitle="" />

      <div className="row g-3 mb-3">
        <div className="col-6 col-lg-3">
          <StatCard
            label="Open job orders"
            value={activeOrders.length}
            hint="Orders not completed yet"
          />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard
            label="Awaiting customer approval"
            value={pendingApprovals.length}
            hint=""
          />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard
            label="Busy technicians"
            value={`${busyTechnicians.length} / ${technicians.length}`}
            hint=""
          />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard
            label="Ready for release"
            value={readyForRelease.length}
            hint=""
          />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-xl-8">
          <Panel title="Active job orders" subtitle="">
            <DataTable
              columns={jobOrderColumns}
              rows={activeOrders}
              rowKey="jobOrderId"
            />
          </Panel>
        </div>
        <div className="col-12 col-xl-4">
          <Panel
            title="Technician workload"
            subtitle="Busy technicians per specialization"
          >
            <div className="card-body">
              {workload.map(({ name, total, busy }) => (
                <div key={name} className="mb-3">
                  <div className="d-flex justify-content-between">
                    <span>{specializationLabels[name] ?? name}</span>
                    <span className="text-secondary">
                      {busy} / {total}
                    </span>
                  </div>
                  <div className="progress mt-1" style={{ height: 6 }}>
                    <div
                      className="progress-bar bg-warning"
                      style={{ width: `${total ? (busy / total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
