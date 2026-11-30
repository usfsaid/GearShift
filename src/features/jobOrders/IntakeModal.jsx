import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import useLoad from "@/hooks/useLoad";
import { useNotify, useRun } from "@/hooks/useActions";
import FormModal from "@/components/common/FormModal";
import { closeIntake } from "@/app/uiSlice";
import { fetchPeople, selectPeople } from "@/features/people";
import { intakeJobOrder } from "./jobOrdersSlice";
import { jobNumber, fullName } from "@/utils/format";
import { NAME_REGEX, PHONE_REGEX, PLATE_REGEX } from "@/utils/validators";

const FIELDS = [
  { name: "phone", label: "Phone", type: "tel", full: true, ltr: true },
  { name: "firstName", label: "First name" },
  { name: "lastName", label: "Last name" },
  { name: "plateNumber", label: "Plate number : (ABC 2841)" },
  { name: "year", label: "Year", type: "number" },
  { name: "make", label: "Make" },
  { name: "model", label: "Model" },
  {
    name: "initialComplaint",
    label: "Complaint / Service",
    type: "textarea",
    full: true,
  },
];

const validate = (v) =>
  !PHONE_REGEX.test(v.phone)
    ? "Phone must be 11 digits starting with 010, 011, 012 or 015"
    : !NAME_REGEX.test(v.firstName)
      ? "First name must be letters only (2 to 40)"
      : !NAME_REGEX.test(v.lastName)
        ? "Last name must be letters only (2 to 40)"
        : !PLATE_REGEX.test(v.plateNumber)
          ? "Plate number must be 3 to 12 letters or digits"
          : !(
                Number(v.year) >= 1950 &&
                Number(v.year) <= new Date().getFullYear() + 1
              )
            ? "Enter a valid vehicle year"
            : v.make.length < 2
              ? "Enter the vehicle make"
              : v.model.length < 2
                ? "Enter the vehicle model"
                : v.initialComplaint.length < 3
                  ? "Describe the complaint clearly"
                  : "";

// Reception flow: find the customer by phone (or create), register the vehicle, open the job order
export default function IntakeModal() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const run = useRun();
  const notify = useNotify();
  const { items: people } = useSelector(selectPeople);
  useLoad(fetchPeople);

  const findPerson = (phone) => people.find((p) => p.phone === phone.trim());

  // Typing a known phone number fills in the customer's name
  const handleFieldChange = (values, name) => {
    if (name !== "phone") return undefined;
    const person = findPerson(values.phone);
    return person
      ? { firstName: person.firstName, lastName: person.lastName }
      : undefined;
  };

  const notice = (values) => {
    const person = findPerson(values.phone);
    return person ? `Registered customer: ${fullName(person)}` : null;
  };

  return (
    <FormModal
      title="New service intake"
      submitLabel="New job order"
      fields={FIELDS}
      validate={validate}
      onFieldChange={handleFieldChange}
      notice={notice}
      onClose={() => dispatch(closeIntake())}
      onSubmit={async (v) => {
        const order = await run(intakeJobOrder({ ...v, year: Number(v.year) }));
        notify(`Job order ${jobNumber(order.jobOrderId)} opened`);
        navigate("/job-orders");
      }}
    />
  );
}
