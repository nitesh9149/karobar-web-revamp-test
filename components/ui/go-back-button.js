"use client";
import { useRouter } from "next/navigation";
export default function GoBackButton() {
  const router = useRouter();
  return (
    <span
      type="button"
      onClick={router.back}
      className="material-symbols-outlined cursor-pointer text-default-secondary"
    >
      arrow_left_alt
    </span>
  );
}
