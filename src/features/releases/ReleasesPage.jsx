import { useState } from "react";
import { useSelector } from "react-redux";
import useLoad from "@/hooks/useLoad";
import usePermissions from "@/hooks/usePermissions";
import { useNotify, useRun } from "@/hooks/useActions";
import PageHeader from "@/components/common/PageHeader";
import Panel from "@/components/common/Panel";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import FormModal from "@/components/common/FormModal";
import { fetchReleases, releaseVehicle, selectReleases } from "./releasesSlice";
import { date, jobNumber, money } from "@/utils/format";

export default function ReleasesPage() {
  const run = useRun();
  const notify = useNotify();
  const { isAdmin } = usePermissions();
  const [target, setTarget] = useState(null);
  const { items, status } = useSelector(selectReleases);
  useLoad(fetchReleases);

  // Release is blocked by unfinished faults; an unpaid balance can only be overridden by an admin
  const blockReason = (row) =>
    row.hasOpenFaults
      ? "Finish all approved faults first"
      : row.remainingAmount > 0 && !isAdmin
        ? "Unpaid balance: only an admin can release"
        : "";

  const columns = [
    {
      key: "order",
      header: "Order no.",
      render: (r) => (
        <>
          <b>{jobNumber(r.jobOrderId)}</b>
          <span className="d-block small text-secondary">
            {r.vehicleName} · {r.plateNumber}
          </span>
        </>
      ),
    },
    { key: "customerName", header: "Customer" },
    {
      key: "remaining",
      header: "Remaining",
      render: (r) => (
        <StatusBadge variant={r.remainingAmount > 0 ? "danger" : "success"}>
          {r.remainingAmount > 0 ? money(r.remainingAmount) : "Paid"}
        </StatusBadge>
      ),
    },
    {
      key: "faults",
      header: "Faults",
      render: (r) => (
        <StatusBadge variant={r.hasOpenFaults ? "warning" : "success"}>
          {r.hasOpenFaults ? "Not finished" : "Finished"}
        </StatusBadge>
      ),
    },
    // {
    //   key: "adminApproval",
    //   header: "Admin approval",
    //   render: (r) =>
    //     r.release ? (r.release.hasAdminApproval ? "✓" : "—") : "—",
    // },
    {
      key: "release",
      header: "Release",
      render: (r) =>
        r.release ? (
          <StatusBadge variant="success">
            ✓ Released · {date(r.release.releaseDate)}
          </StatusBadge>
        ) : (
          <button
            type="button"
            className="btn btn-gold btn-sm"
            disabled={Boolean(blockReason(r))}
            title={blockReason(r)}
            onClick={() => setTarget(r)}
          >
            Release
          </button>
        ),
    },
  ];

  return (
    <>
      <PageHeader eyebrow="EXIT" title="Vehicle Release" subtitle="" />
      <Panel title="Workshop vehicles" subtitle="">
        <DataTable
          columns={columns}
          rows={items}
          rowKey="jobOrderId"
          loading={status === "loading"}
        />
      </Panel>

      {target && (
        <FormModal
          title={`Release vehicle — ${jobNumber(target.jobOrderId)}`}
          fields={[
            { name: "receivedByName", label: "Received by", full: true },
            {
              name: "adminApprovalReason",
              label: "Admin approval reason",
              type: "textarea",
              full: true,
              hidden: () => target.remainingAmount <= 0,
            },
          ]}
          initialValues={{ receivedByName: target.customerName }}
          notice={() =>
            target.remainingAmount > 0
              ? `This order still has ${money(target.remainingAmount)} unpaid. An admin must give a reason to release it.`
              : null
          }
          validate={(v) =>
            v.receivedByName.length < 2
              ? "Enter the name of the person receiving the vehicle"
              : target.remainingAmount > 0 && !v.adminApprovalReason
                ? "An admin approval reason is required"
                : ""
          }
          onClose={() => setTarget(null)}
          onSubmit={async (v) => {
            await run(
              releaseVehicle({
                jobOrderId: target.jobOrderId,
                receivedByName: v.receivedByName,
                adminApprovalReason:
                  target.remainingAmount > 0 ? v.adminApprovalReason : null,
              }),
            );
            notify("Vehicle released");
          }}
        />
      )}
    </>
  );
}
