import { useState } from "react";
import { errorMessage } from "@/utils/errors";
import Modal from "./Modal";

// Component ConfirmModal for Delete btn
export default function ConfirmModal({
  message,
  confirmLabel,
  onConfirm,
  onClose,
}) {
  const [error, setError] = useState("");
  const [needsForce, setNeedsForce] = useState(false);
  const [busy, setBusy] = useState(false);

  // A blocked delete turns the button into "Delete anyway" instead of
  // explaining the dependants; a second click sends the forced delete.
  const handleConfirm = async (force = false) => {
    setBusy(true);
    setError("");
    try {
      await onConfirm({ force });
      onClose();
    } catch (err) {
      if (err?.force && !force) {
        setNeedsForce(true);
      } else {
        setNeedsForce(false);
        setError(errorMessage(err));
      }
      setBusy(false);
    }
  };

  return (
    <Modal title="Confirm" onClose={onClose}>
      <div className="modal-body">
        {message}
        {error && (
          <div className="alert alert-danger py-2 mt-3 mb-0" role="alert">
            {error}
          </div>
        )}
      </div>
      <div className="modal-footer">
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onClose}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-danger"
          disabled={busy}
          onClick={() => handleConfirm(needsForce)}
        >
          {needsForce ? "Delete anyway" : (confirmLabel ?? "Delete")}
        </button>
      </div>
    </Modal>
  );
}
