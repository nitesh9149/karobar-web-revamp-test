import { useUserStore } from "@/stores/user";
import { NumberFormatEnum, countries } from "@/config/region";
import { useCallback } from "react";
import { useDecimalPlaceFormatter } from "./use-decimal-place-formatter";
import { useUserCountry } from "./use-user-country";

class NumberFormat {
  /**
   * Format number string with grouping.
   * @param value number or string to format
   * @param style 'nepali' or 'international' grouping style
   * @returns formatted string with commas
   */
  static format(
    value: number | string,
    {
      formatType,
      intlCodeForNumberFormat,
    }: { formatType: NumberFormatEnum; intlCodeForNumberFormat: string },
  ) {
    const [integerPart, fractionalPart] = this.getAbsIntegerAndFractionalPart(
      String(value),
    );

    const parts = new Intl.NumberFormat(intlCodeForNumberFormat).formatToParts(
      123456789.22,
    );

    const group = parts.find((part) => part.type === "group")?.value || "";
    const decimal = parts.find((part) => part.type === "decimal")?.value || "";

    let formattedIntegerPart = "";

    if (formatType === NumberFormatEnum.international) {
      // Group every 3 digits from right
      let count = 0;
      for (let i = integerPart.length - 1; i >= 0; i--) {
        formattedIntegerPart = integerPart[i] + formattedIntegerPart;
        count++;
        if (count === 3 && i !== 0) {
          formattedIntegerPart = group + formattedIntegerPart;
          count = 0;
        }
      }
    } else if (formatType === NumberFormatEnum.nepali) {
      // First group last 3 digits, then groups of 2 digits
      const length = integerPart.length;
      if (length <= 3) {
        formattedIntegerPart = integerPart;
      } else {
        const lastThree = integerPart.slice(length - 3);
        const rest = integerPart.slice(0, length - 3);

        let result = "";
        let count = 0;

        for (let i = rest.length - 1; i >= 0; i--) {
          result = rest[i] + result;
          count++;
          if (count === 2 && i !== 0) {
            result = group + result;
            count = 0;
          }
        }
        formattedIntegerPart = result + group + lastThree;
      }
    }

    const prefix = String(value).slice(0) === "-" ? "-" : "";

    let outputStr = prefix + formattedIntegerPart;

    if (Number(fractionalPart)) {
      outputStr += decimal + fractionalPart;
    }

    return outputStr;
  }

  static getAbsIntegerAndFractionalPart(value: string | number) {
    const decimalPoint = ".";
    const valueStr = String(value);

    let integerPart = "",
      decimalPart = "";

    if (valueStr.includes(decimalPoint)) {
      integerPart = valueStr.split(decimalPoint)[0];
      decimalPart = valueStr.split(decimalPoint)[1];
    } else {
      integerPart = valueStr;
    }

    return [integerPart, decimalPart]
      .map(this.removeLeadingAndTrailingZero)
      .map(Math.abs)
      .map(String);
  }

  static removeLeadingAndTrailingZero(value: string) {
    return Number(value);
  }
}

function useNumberFormatter() {
  const country = useUserCountry();
  const decimalPlaceformatter = useDecimalPlaceFormatter();
  const numberFormat = useUserStore((state) => state.preferences.numberFormat);

  const formatter = useCallback(
    (
      value: number | string,
      options: { numberFormat?: NumberFormatEnum } = {},
    ) => {
      const formattedValue = decimalPlaceformatter(+value);
      return NumberFormat.format(formattedValue, {
        formatType: options.numberFormat ?? numberFormat,
        intlCodeForNumberFormat: country.intlCodeForNumberFormat,
      });
    },
    [country.intlCodeForNumberFormat, decimalPlaceformatter, numberFormat],
  );

  return formatter;
}

export { NumberFormat, useNumberFormatter };
