"use client";
import { useRouter } from "next/navigation";
import VisuallyHidden from "./visually-hidden";
function GoBackButton() {
  const router = useRouter();
  return (
    <button type="button" onClick={router.back} className="flex item-center">
      <span className="material-symbols-outlined cursor-pointer text-default-secondary">
        arrow_left_alt
      </span>
      <VisuallyHidden>Go Back</VisuallyHidden>
    </button>
  );
}
export { GoBackButton };
