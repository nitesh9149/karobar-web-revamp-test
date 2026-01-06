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

    // Regex: up to 8 digits before decimal, optional decimal with up to 2 digits after
    const regex = /^\d{0,8}(\.\d{0,2})?$/;

    if (regex.test(value)) {
      setInputValue(value);
      const numValue = parseFloat(value);
      if (!isNaN(numValue) && numValue >= 0) {
        setCount(numValue);
      }
    }
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numValue = parseFloat(value);

    // If empty or invalid or less than minimum, reset to 1
    if (value === "" || isNaN(numValue) || numValue < 1) {
      setCount(1);
      setInputValue("1");
    } else {
      // Format to remove trailing zeros and unnecessary decimal point
      setInputValue(numValue.toString());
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
        inputMode="decimal"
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
