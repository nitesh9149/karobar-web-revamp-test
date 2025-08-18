import { InputwithIcons } from "@/components/ui/input";
import { Page, PageHeader } from "@/components/ui/page";
import { useUserCountry } from "@/hooks/use-user-country";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useState, forwardRef } from "react";

export default function DemoPage() {
  const totalAmount = 564053;
  const [discount, setDiscount] = useState({ percent: "", amount: "" });

  function handleDiscountAmountChange(amount) {
    const isAmountNaN = isNaN(amount);
    setDiscount({
      ...discount,
      percent: isAmountNaN
        ? discount.percent
        : Math.min((amount / totalAmount) * 100, 100),
      amount: isAmountNaN ? amount : Math.min(totalAmount, amount),
    });
  }

  function handleDiscountPercentChange(percent) {
    const isPercentNaN = isNaN(percent);
    console.log({ percent });
    const hasDecimalPointAtEnd = percent.at(-1) === ".";
    console.log({ hasDecimalPointAtEnd });

    setDiscount({
      ...discount,
      percent:
        isPercentNaN || hasDecimalPointAtEnd ? percent : Math.min(percent, 100),
      amount: isPercentNaN
        ? discount.amount
        : Math.min(totalAmount * (percent / 100), totalAmount),
    });
  }

  console.log({ discount });

  return (
    <Page>
      <PageHeader back title={totalAmount} />
      <div className="flex gap-x-2.5">
        <PositiveDecimalInput
          value={discount.percent}
          onChange={handleDiscountPercentChange}
          placeholder="Enter discount percent"
        />
        <PositiveDecimalInput
          value={discount.amount}
          onChange={handleDiscountAmountChange}
          placeholder="Enter discount amount"
        />
      </div>
    </Page>
  );
}

export const PositiveDecimalInput = forwardRef(
  ({ value, onChange, decimalPlace = 2, ...props }, ref) => {
    const country = useUserCountry();

    const parts = new Intl.NumberFormat(
      country.intlCodeForNumberFormat,
    ).formatToParts(123.23);

    const decimalSeparator = parts.find((part) => {
      if (part.type === "decimal") {
        return part.value;
      }
    }).value;

    const regex = new RegExp(`[^\\d\\${decimalSeparator}]`, "g");

    // const [localeValue, setLocaleValue] = useState(() => {
    //   return String(value).replace(".", decimalSeparator);
    // });

    const handleChange = (e) => {
      let input = e.target.value;

      input = input.replace(regex, "");

      const parts = input.split(decimalSeparator);

      let output = "";

      if (parts[0].length > country.amountLength) {
        parts[0] = parts[0].substring(0, country.amountLength);
      }

      if (parts.length > 1 && parts[1].length > decimalPlace) {
        parts[1] = parts[1].substring(0, decimalPlace);
      }

      output =
        parts.length > 1 ? parts[0] + decimalSeparator + parts[1] : parts[0];

      // setLocaleValue(output);
      onChange(output.replace(decimalSeparator, "."));
    };

    // TODO: This is not a good approach, Refactor when you have time
    // useEffect(() => {
    //   const newLocaleValue = String(value).replace(".", decimalSeparator);
    //   console.log({ newLocaleValue });
    //   setLocaleValue(newLocaleValue);
    // }, [decimalSeparator, value]);

    // console.log({ localeValue, value });
    //

    // console.log({ value });
    return (
      <InputwithIcons
        ref={ref}
        value={String(value).replace(".", decimalSeparator)}
        onChange={handleChange}
        {...props}
      />
    );
  },
);

PositiveDecimalInput.displayName = "PositiveDecimalInput";

DashboardLayoutWrapper(DemoPage);
