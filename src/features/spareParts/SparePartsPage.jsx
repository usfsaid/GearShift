import { useSelector } from "react-redux";
import useLoad from "@/hooks/useLoad";
import useModalState from "@/hooks/useModalState";
import usePermissions from "@/hooks/usePermissions";
import { useRun } from "@/hooks/useActions";
import PageHeader from "@/components/common/PageHeader";
import Panel from "@/components/common/Panel";
import DataTable from "@/components/common/DataTable";
import AddButton from "@/components/common/AddButton";
import StatusBadge from "@/components/common/StatusBadge";
import CrudModals from "@/components/common/CrudModals";
import {
  createSparePart,
  deleteSparePart,
  fetchSpareParts,
  selectSpareParts,
  updateSparePart,
} from "./sparePartsSlice";
import { money } from "@/utils/format";
import {
  INTEGER_REGEX,
  PART_CODE_REGEX,
  isNonNegative,
  isPositive,
} from "@/utils/validators";

const stockVariant = (qty) =>
  qty === 0 ? "danger" : qty <= 2 ? "warning" : "success";

const columns = [
  { key: "partCode", header: "Code" },
  { key: "partName", header: "Part", render: (p) => <b>{p.partName}</b> },
  {
    key: "stock",
    header: "Stock",
    render: (p) => (
      <StatusBadge variant={stockVariant(p.quantityInStock)}>
        {p.quantityInStock === 0 ? "Out of stock" : p.quantityInStock}
      </StatusBadge>
    ),
  },
  {
    key: "purchasePrice",
    header: "Purchase price",
    render: (p) => money(p.purchasePrice),
  },
  {
    key: "sellingPrice",
    header: "Selling price",
    render: (p) => money(p.sellingPrice),
  },
  {
    key: "warranty",
    header: "Warranty",
    render: (p) => `${p.defaultWarrantyMonths} months`,
  },
];

const fields = [
  { name: "partCode", label: "Code (e.g. BP-101)", ltr: true },
  { name: "partName", label: "Part" },
  {
    name: "quantityInStock",
    label: "Stock",
    type: "number",
    defaultValue: "0",
  },
  {
    name: "defaultWarrantyMonths",
    label: "Warranty (months)",
    type: "number",
    defaultValue: "0",
  },
  { name: "purchasePrice", label: "Purchase price", type: "number" },
  { name: "sellingPrice", label: "Selling price", type: "number" },
];

const validate = (v) =>
  !PART_CODE_REGEX.test(v.partCode)
    ? "Code format must be AB-123"
    : v.partName.length < 2
      ? "Enter the part name"
      : !INTEGER_REGEX.test(v.quantityInStock) ||
          !INTEGER_REGEX.test(v.defaultWarrantyMonths)
        ? "Stock and warranty must be whole numbers"
        : !isNonNegative(v.purchasePrice) || !isPositive(v.sellingPrice)
          ? "Prices must be valid, and the selling price above zero"
          : "";

const toPayload = (v) => ({
  partCode: v.partCode,
  partName: v.partName,
  quantityInStock: Number(v.quantityInStock),
  purchasePrice: Number(v.purchasePrice),
  sellingPrice: Number(v.sellingPrice),
  defaultWarrantyMonths: Number(v.defaultWarrantyMonths),
});

export default function SparePartsPage() {
  const run = useRun();
  const modal = useModalState();
  const { canManage } = usePermissions();
  const { items, status } = useSelector(selectSpareParts);
  useLoad(fetchSpareParts);

  return (
    <>
      <PageHeader
        eyebrow="INVENTORY"
        title="Spare Parts & Prices"
        subtitle=""
      />
      <Panel
        title="Stock"
        subtitle=""
        extra={canManage && <AddButton onClick={modal.openAdd} />}
      >
        <DataTable
          columns={columns}
          rows={items}
          rowKey="sparePartId"
          loading={status === "loading"}
          getActions={canManage ? (part) => modal.crudActions(part) : undefined}
        />
      </Panel>

      <CrudModals
        modal={modal}
        entityLabel="Spare part"
        fields={fields}
        validate={validate}
        toInitial={(p) => p}
        onCreate={(v) => run(createSparePart(toPayload(v)))}
        onUpdate={(part, v) =>
          run(updateSparePart({ id: part.sparePartId, payload: toPayload(v) }))
        }
        onDelete={(part) => run(deleteSparePart(part.sparePartId))}
      />
    </>
  );
}
