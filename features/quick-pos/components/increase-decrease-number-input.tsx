import { MinusIcon, PlusIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { useEffect, useState } from "react";

const IncreaseOrDecreaseNumberInput = ({
  count,
  setCount,
  disabled = true,
}) => {
  const [inputValue, setInputValue] = useState(count.toString());

  useEffect(() => {
    setCount(count);
    setInputValue(count.toString());
  }, [count]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    // Allow empty input for better UX while typing
    if (value === "") {
      setInputValue("");
      return;
    }

    // Only allow numbers
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue) && numValue >= 1 && numValue <= 99999999) {
      setInputValue(value);
      setCount(numValue);
    }
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.target.value;

    // If empty or invalid, reset to 1
    if (value === "" || parseInt(value, 10) < 1) {
      setCount(1);
      setInputValue("1");
    }
  };

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
      }}
      className="flex gap-2 items-center border border-border w-fit px-1 rounded-4 h-9"
    >
      <IconButton
        onClick={() => {
          setCount(count - 1);
        }}
        disabled={count <= 1}
        intent="neutralAccent"
        className="w-7 h-7"
      >
        <MinusIcon />
      </IconButton>

      <input
        type="text"
        inputMode="numeric"
        disabled={disabled}
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleInputBlur}
        className="text-14 min-w-7 max-w-[44px] text-center font-medium break-words bg-transparent border-none outline-none focus:outline-none"
        onClick={(e) => {
          e.stopPropagation();
          (e.target as HTMLInputElement).select();
        }}
      />

      <IconButton
        onClick={() => {
          setCount(count + 1);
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
