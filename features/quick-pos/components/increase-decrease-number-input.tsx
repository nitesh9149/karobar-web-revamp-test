import { MinusIcon, PlusIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { roundOffQuantity } from "@/utils";
import { useEffect, useState } from "react";

interface IncreaseOrDecreaseNumberInputProps {
  count: any;
  setCount: (value: any) => void;
  disabled?: boolean;
  limit?: number;
  enableDecimal?: boolean;
  decimalPlace?: number;
  onLimitReached?: () => void;
}

const IncreaseOrDecreaseNumberInput = ({
  count,
  setCount,
  disabled = true,
  limit = 99999999,
  enableDecimal = false,
  decimalPlace = 2,
  onLimitReached,
}: IncreaseOrDecreaseNumberInputProps) => {
  const normalisedCount = roundOffQuantity(count);
  const [inputValue, setInputValue] = useState(normalisedCount.toString());
  const allowDecimal = enableDecimal && decimalPlace > 0;
  const roundToDecimalPlace = (value: number) => {
    const factor = 10 ** decimalPlace;
    return Math.round(value * factor) / factor;
  };

  useEffect(() => {
    setCount(normalisedCount);
    setInputValue(normalisedCount.toString());
  }, [normalisedCount]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    // Allow empty input for better UX while typing
    if (value === "") {
      setInputValue("");
      return;
    }

    // Regex: integers up to 8 digits, or decimals up to the allowed number of
    // decimal places if enabled
    const regex = allowDecimal
      ? new RegExp(`^\\d{1,8}(\\.\\d{0,${decimalPlace}})?$`)
      : /^\d{1,8}$/;

    if (regex.test(value)) {
      const numValue = parseFloat(value);
      // Only allow values up to the limit
      if (!isNaN(numValue) && numValue <= limit) {
        setInputValue(value);
        if (numValue > 0) {
          setCount(allowDecimal ? numValue : Math.floor(numValue));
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
    const numValue = parseFloat(value);

    // If empty or invalid or less than minimum, reset to 1
    if (value === "" || isNaN(numValue) || numValue < 1) {
      setCount(1);
      setInputValue("1");
    } else if (numValue > limit) {
      setCount(limit);
      setInputValue(limit.toString());
    } else {
      const finalValue = allowDecimal
        ? roundToDecimalPlace(numValue)
        : Math.floor(numValue);
      setCount(finalValue);
      setInputValue(finalValue.toString());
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
          setCount(roundOffQuantity(normalisedCount - 1));
        }}
        disabled={normalisedCount <= 1}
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
          if (normalisedCount >= limit) {
            onLimitReached?.();
            return;
          }
          setCount(roundOffQuantity(normalisedCount + 1));
        }}
        disabled={onLimitReached ? false : normalisedCount >= limit}
        intent="neutralAccent"
        className="w-7 h-7"
      >
        <PlusIcon />
      </IconButton>
    </div>
  );
};
export { IncreaseOrDecreaseNumberInput };
