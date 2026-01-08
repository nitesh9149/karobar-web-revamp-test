import { MinusIcon, PlusIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { useEffect, useState } from "react";

const IncreaseOrDecreaseNumberInput = ({
  count,
  setCount,
  disabled = true,
  limit = 99999999,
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

    // Regex: only positive integers up to 8 digits
    const regex = /^\d{1,8}$/;

    if (regex.test(value)) {
      const numValue = parseInt(value, 10);
      // Only allow values up to the limit
      if (!isNaN(numValue) && numValue <= limit) {
        setInputValue(value);
        if (numValue > 0) {
          setCount(numValue);
        }
      } else if (!isNaN(numValue) && numValue > limit) {
        // Cap at limit
        setInputValue(limit.toString());
        setCount(limit);
      }
    }
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numValue = parseInt(value, 10);

    // If empty or invalid or less than minimum, reset to 1
    if (value === "" || isNaN(numValue) || numValue < 1) {
      setCount(1);
      setInputValue("1");
    } else if (numValue > limit) {
      // Cap at limit
      setCount(limit);
      setInputValue(limit.toString());
    } else {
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
        disabled={count >= limit}
        intent="neutralAccent"
        className="w-7 h-7"
      >
        <PlusIcon />
      </IconButton>
    </div>
  );
};
export { IncreaseOrDecreaseNumberInput };
