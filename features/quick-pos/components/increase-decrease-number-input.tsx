import { MinusIcon, PlusIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { useEffect } from "react";

const IncreaseOrDecreaseNumberInput = ({ count, setCount }) => {
  useEffect(() => {
    setCount(count);
  }, [count]);

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
      }}
      className="flex gap-2 items-center border border-border w-fit px-1 rounded-4 h-9"
    >
      <IconButton
        onClick={() => {
          setCount((prevCount) => prevCount - 1);
        }}
        disabled={count <= 1}
        intent="neutralAccent"
        className="w-7 h-7"
      >
        <MinusIcon />
      </IconButton>

      <div className="text-14 min-w-7 max-w-[54px] text-center font-medium break-words">
        {count}
      </div>

      <IconButton
        onClick={() => {
          setCount((prevCount) => prevCount + 1);
        }}
        disabled={count >= 99999999}
        intent="neutralAccent"
        className="w-7 h-7"
      >
        <PlusIcon />
      </IconButton>
    </div>
  );
};
export { IncreaseOrDecreaseNumberInput };
