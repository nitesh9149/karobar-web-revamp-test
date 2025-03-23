import { useRouter } from "next/router";
import { IconButton } from "./icon-button";
import { cn } from "@/utils";

function GoBackButton({ className }: { className?: string }) {
  const { back } = useRouter();
  return (
    <IconButton
      label="Go Back"
      size="2"
      onClick={back}
      intent="neutralSoft"
      className={cn("bg-transparent", className)}
    >
      <svg
        className="text-icon-icon"
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="none"
        viewBox="0 0 20 20"
      >
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M16.75 10a.75.75 0 01-.75.75H6.31l2.72 2.72a.75.75 0 01-1.06 1.06l-4-4a.75.75 0 010-1.06l4-4a.75.75 0 011.06 1.06L6.31 9.25H16a.75.75 0 01.75.75z"
          clipRule="evenodd"
        ></path>
      </svg>
    </IconButton>
  );
}

export { GoBackButton };
