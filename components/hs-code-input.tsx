import { forwardRef } from "react";
import { Input } from "@/components/ui/input";

const HS_CODE_MAX_LENGTH = 8;

type HSCodeInputProps = Omit<
  React.ComponentPropsWithoutRef<typeof Input>,
  "onChange" | "maxLength" | "inputMode"
> & {
  onChange?: (value: string) => void;
};

//hs codes are numeric, so only digits are accepted, up to 8 of them
const HSCodeInput = forwardRef<HTMLInputElement, HSCodeInputProps>(
  function HSCodeInput({ onChange, ...props }, ref) {
    return (
      <Input
        {...props}
        ref={ref}
        inputMode="numeric"
        maxLength={HS_CODE_MAX_LENGTH}
        onChange={(e) =>
          onChange?.(
            e.target.value.replace(/\D/g, "").slice(0, HS_CODE_MAX_LENGTH),
          )
        }
      />
    );
  },
);

export { HSCodeInput, HS_CODE_MAX_LENGTH };
