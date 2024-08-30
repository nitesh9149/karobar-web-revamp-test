import { useUserStore } from "@/stores/user";
import { PositiveDecimalInput } from "./ui/input";
import { forwardRef } from "react";
import { currencies } from "@/config/region";

const InputWithCurrencyPrefix = forwardRef((props, ref) => {
  const { preferences } = useUserStore();
  const isNepaliRupees = currencies.npr.code === preferences.currency.code;

  return (
    <PositiveDecimalInput
      ref={ref}
      {...props}
      startIcon={`${preferences.currency.code}${isNepaliRupees ? "." : ""}`}
    />
  );
});

InputWithCurrencyPrefix.displayName = "InputWithCurrencyPrefix";

export { InputWithCurrencyPrefix };
