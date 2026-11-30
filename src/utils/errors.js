// solve api errors
export const parseApiError = (error) => {
  if (error?.code === "ERR_NETWORK") return { code: "NETWORK_ERROR" };

  const data = error?.response?.data;
  if (data?.code) return { code: data.code, params: data.params, force: data.force };

  // Thunks reject with an already-normalised payload: { code, params }
  if (error?.code && !error.response) {
    return { code: error.code, params: error.params, force: error.force };
  }
  return { code: "UNKNOWN" };
};

// Friendly text for the error codes returned by the API (backend/src/errors.js)
const MESSAGES = {
  NETWORK_ERROR: "Cannot reach the server. Check your connection and try again",
  UNKNOWN: "Something went wrong. Please try again",
  UNAUTHORIZED: "Your session has expired. Sign in again",
  INVALID_CREDENTIALS: "Wrong username or password",
  ACCOUNT_DISABLED: "This account is disabled. Ask an administrator to activate it",
  FORBIDDEN: "You are not allowed to do this",
  NOT_FOUND: "This record no longer exists",

  PHONE_EXISTS: "This phone number is already used by another person",
  NATIONAL_ID_EXISTS: "This national ID is already used by another person",
  PERSON_HAS_USER:
    "This person still has a login account. Delete the account from Employees first",
  PERSON_HAS_JOBS:
    "This person is a customer with vehicles. Delete the customer's vehicles and job orders first",

  USERNAME_EXISTS: "This username is already used by another account",
  PERSON_ALREADY_USER: "This person already has a login account",
  CANNOT_MODIFY_SELF: "You cannot delete or disable your own account",
  USER_BUSY: "This technician is working on a task. Finish or reassign it first",
  LAST_ADMIN: "At least one active admin account must remain",
  USER_HAS_HISTORY:
    "This account has job orders or assignments in its history, so it can only be deactivated",
  TECH_NEEDS_SPECIALIZATION: "A technician needs a technical specialization",

  ORDER_RELEASED:
    "The vehicle of this order was already released, so the order can no longer be deleted",
  ORDER_HAS_OPEN_FAULTS: "Finish the approved faults before completing this order",
  PLATE_OTHER_OWNER: "This plate number belongs to another customer",
  PLATE_OPEN_ORDER: "This vehicle already has an open job order",

  FAULT_NOT_APPROVED: "The customer has not approved this fault yet",
  FAULT_COMPLETED: "This fault is already completed",
  FAULT_NOT_ASSIGNED: "Assign the fault to a technician first",
  TECH_UNAVAILABLE: "This technician is not available",
  SPECIALIZATION_MISMATCH: "The technician's specialization does not match this fault",
  TECH_BUSY: "{name} is busy with another task",
  NOT_YOUR_TASK: "This task is assigned to another technician",

  INVOICE_RELEASED:
    "The vehicle of this invoice was already released, so the invoice can no longer be deleted",
  INVOICE_EXISTS: "This job order already has an invoice",
  TOTAL_BELOW_PAID: "The total is lower than the amount already paid",
  PAYMENT_EXCEEDS_REMAINING: "The amount is higher than the remaining balance",
  DISCOUNT_EXCEEDS_SUBTOTAL: "The discount is higher than the subtotal",
  ALREADY_RELEASED: "This vehicle was already released",
  RELEASE_FAULTS_OPEN: "Finish the approved faults before releasing the vehicle",
  RELEASE_UNPAID: "This invoice still has an unpaid balance",

  PART_CODE_EXISTS: "This part code already exists",
};

const fillParams = (text, params) =>
  text.replace(/\{(\w+)\}/g, (match, key) => params?.[key] ?? match);

export const errorMessage = (error) => {
  const { code, params } = parseApiError(error);
  const text = MESSAGES[String(code).toUpperCase()] ?? MESSAGES.UNKNOWN;
  return fillParams(text, params);
};
