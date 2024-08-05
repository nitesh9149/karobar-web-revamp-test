import { useUserStore } from "@/stores/user";
import { PositiveDecimalInput } from "./ui/input";
import { forwardRef } from "react";

const InputWithCurrencyPrefix = forwardRef((props, ref) => {
  const { preferences } = useUserStore();

  return (
    <PositiveDecimalInput
      ref={ref}
      {...props}
      startIcon={preferences.currency.code}
    />
  );
});

InputWithCurrencyPrefix.displayName = "InputWithCurrencyPrefix";

export { InputWithCurrencyPrefix };
