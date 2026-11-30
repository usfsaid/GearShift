import { useState } from "react";
import { useSelector } from "react-redux";
import useLoad from "@/hooks/useLoad";
import useModalState from "@/hooks/useModalState";
import { useNotify, useRun } from "@/hooks/useActions";
import PageHeader from "@/components/common/PageHeader";
import Panel from "@/components/common/Panel";
import StatCard from "@/components/common/StatCard";
import DataTable from "@/components/common/DataTable";
import AddButton from "@/components/common/AddButton";
import StatusBadge from "@/components/common/StatusBadge";
import CrudModals from "@/components/common/CrudModals";
import FormModal from "@/components/common/FormModal";
import { fetchJobOrders, selectJobOrders } from "@/features/jobOrders";
import {
  addPayment,
  createInvoice,
  deleteInvoice,
  fetchInvoices,
  selectInvoices,
  updateInvoice,
} from "./invoicesSlice";
import { PAYMENT_METHODS, PAYMENT_TYPES } from "@/utils/constants";
import { invoiceStatusVariant } from "@/utils/badges";
import { jobNumber, money } from "@/utils/format";
import { invoiceStatusLabels } from "@/utils/labels";
import { isNonNegative, isPositive } from "@/utils/validators";

const columns = [
  {
    key: "order",
    header: "Order no.",
    render: (i) => (
      <>
        <b>{jobNumber(i.jobOrderId)}</b>
        <span className="d-block small text-secondary">{i.invoiceNumber}</span>
      </>
    ),
  },
  { key: "customerName", header: "Customer" },
  { key: "total", header: "Total", render: (i) => money(i.totalAmount) },
  { key: "paid", header: "Paid", render: (i) => money(i.paidAmount) },
  {
    key: "remaining",
    header: "Remaining",
    render: (i) => (
      <StatusBadge variant={i.remainingAmount > 0 ? "danger" : "success"}>
        {money(i.remainingAmount)}
      </StatusBadge>
    ),
  },
  {
    key: "status",
    header: "Invoice status",
    render: (i) => (
      <StatusBadge variant={invoiceStatusVariant[i.invoiceStatus]}>
        {invoiceStatusLabels[i.invoiceStatus] ?? i.invoiceStatus}
      </StatusBadge>
    ),
  },
  {
    key: "progress",
    header: "Progress",
    render: (i) => (
      <div className="progress" style={{ height: 6, minWidth: 90 }}>
        <div
          className="progress-bar bg-warning"
          style={{
            width: `${i.totalAmount ? (i.paidAmount / i.totalAmount) * 100 : 0}%`,
          }}
        />
      </div>
    ),
  },
];

const toInitial = (i) => ({
  jobOrderId: i.jobOrderId,
  subtotal: i.subtotal,
  discount: i.discount,
  // taxRate: i.taxRate,
});
const toPayload = (v) => ({
  jobOrderId: Number(v.jobOrderId),
  subtotal: Number(v.subtotal),
  discount: Number(v.discount),
  // taxRate: Number(v.taxRate),
});

export default function InvoicesPage() {
  const run = useRun();
  const notify = useNotify();
  const modal = useModalState();
  const [payTarget, setPayTarget] = useState(null);
  const { items, status } = useSelector(selectInvoices);
  const { items: orders } = useSelector(selectJobOrders);
  useLoad(fetchInvoices, fetchJobOrders);

  const total = items.reduce((sum, i) => sum + i.totalAmount, 0);
  const collected = items.reduce((sum, i) => sum + i.paidAmount, 0);
  const remaining = items.reduce((sum, i) => sum + i.remainingAmount, 0);
  const openCount = items.filter((i) => i.remainingAmount > 0).length;

  const isEdit = modal.state?.mode === "edit";
  const availableOrders = isEdit
    ? orders
    : orders.filter((o) => !items.some((i) => i.jobOrderId === o.jobOrderId));

  const fields = [
    {
      name: "jobOrderId",
      label: "Job order",
      type: "select",
      full: true,
      disabled: isEdit,
      options: availableOrders.map((o) => ({
        value: o.jobOrderId,
        label: `${jobNumber(o.jobOrderId)} — ${o.customerName}`,
      })),
    },
    { name: "subtotal", label: "Subtotal", type: "number" },
    { name: "discount", label: "Discount", type: "number", defaultValue: "0" },
    // {
    //   name: "taxRate",
    //   label: "Tax rate (%)",
    //   type: "number",
    //   defaultValue: "0",
    //   full: true,
    // },
  ];

  const validate = (v) =>
    !v.jobOrderId
      ? "Fill in all required fields"
      : !isNonNegative(v.subtotal) || !isNonNegative(v.discount)
        ? "Prices must be valid, and the selling price above zero"
        : !isNonNegative(v.taxRate) || Number(v.taxRate) > 100
          ? "Tax rate must be between 0 and 100"
          : "";

  const getActions = (invoice) => [
    ...(invoice.remainingAmount > 0
      ? [{ label: "＄ Record payment", onClick: () => setPayTarget(invoice) }]
      : []),
    ...modal.crudActions(invoice),
  ];

  return (
    <>
      <PageHeader eyebrow="" title="Invoices & Payments" subtitle="" />

      <div className="row g-3 mb-3">
        <div className="col-6 col-lg-3">
          <StatCard label="Total invoiced" value={money(total)} />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard label="Collected" value={money(collected)} />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard
            label="Remaining"
            value={money(remaining)}
            hint="Needs collection"
          />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard label="Open invoices" value={openCount} />
        </div>
      </div>

      <Panel title="Invoices" extra={<AddButton onClick={modal.openAdd} />}>
        <DataTable
          columns={columns}
          rows={items}
          rowKey="invoiceId"
          loading={status === "loading"}
          getActions={getActions}
        />
      </Panel>

      <CrudModals
        modal={modal}
        entityLabel="Invoice"
        fields={fields}
        validate={validate}
        toInitial={toInitial}
        onCreate={(v) => run(createInvoice(toPayload(v)))}
        onUpdate={(invoice, v) =>
          run(updateInvoice({ id: invoice.invoiceId, payload: toPayload(v) }))
        }
        onDelete={(invoice, options) =>
          run(deleteInvoice({ id: invoice.invoiceId, force: options?.force }))
        }
      />

      {payTarget && (
        <FormModal
          title={`Record payment — ${jobNumber(payTarget.jobOrderId)}`}
          fields={[
            { name: "amount", label: "Amount", type: "number", full: true },
            {
              name: "paymentMethod",
              label: "Payment method",
              type: "select",
              options: PAYMENT_METHODS.map((m) => ({ value: m, label: m })),
            },
            {
              name: "paymentType",
              label: "Payment type",
              type: "select",
              options: PAYMENT_TYPES.map((p) => ({ value: p, label: p })),
            },
          ]}
          initialValues={{
            amount: payTarget.remainingAmount,
            paymentType: payTarget.paidAmount > 0 ? "Settlement" : "Deposit",
          }}
          validate={(v) =>
            !isPositive(v.amount)
              ? "Enter a valid amount"
              : Number(v.amount) > payTarget.remainingAmount
                ? "Amount is higher than the remaining balance"
                : ""
          }
          onClose={() => setPayTarget(null)}
          onSubmit={async (v) => {
            await run(
              addPayment({
                id: payTarget.invoiceId,
                payload: {
                  amount: Number(v.amount),
                  paymentMethod: v.paymentMethod,
                  paymentType: v.paymentType,
                },
              }),
            );
            notify("Payment recorded");
          }}
        />
      )}
    </>
  );
}
