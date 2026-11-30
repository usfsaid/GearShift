import { useDispatch } from "react-redux";
import { openIntake } from "@/app/uiSlice";

export default function NewIntakeButton() {
  const dispatch = useDispatch();
  return (
    <button
      type="button"
      className="btn btn-gold text-nowrap"
      onClick={() => dispatch(openIntake())}
    >
      ＋ New service intake
    </button>
  );
}
