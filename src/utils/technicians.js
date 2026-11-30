import { ROLES } from "./constants";

// Active technicians matching the fault specialization.
// A technician already working on another fault is listed but disabled.
export const getTechnicianOptions = (users, fault) =>
  users
    .filter(
      (u) =>
        u.isActive &&
        u.role === ROLES.TECHNICIAN &&
        u.specializationId === fault.requiredSpecializationId,
    )
    .map((u) => {
      const busy =
        u.activeFault &&
        u.activeFault.jobOrderFaultId !== fault.jobOrderFaultId;
      return {
        value: u.userId,
        label: busy ? `${u.fullName} (Busy)` : u.fullName,
        disabled: Boolean(busy),
      };
    });
