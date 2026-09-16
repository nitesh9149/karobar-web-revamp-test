// the backend validates most fields, these checks cover the digit and decimal
// limits of the price and quantity inputs plus the unit and wholesale pairings

import { HS_CODE_MAX_LENGTH } from "@/components/hs-code-input";

type ItemImportRow = Record<string, unknown>;

type TranslateFn = (key: string, options?: Record<string, unknown>) => string;

// "missing" renders as "Missing", "value" renders the cell value itself and
// "error" renders as "Error" in the import table cell
export type ItemImportErrorKind = "missing" | "value" | "error";

export type ItemImportFieldError = {
  kind: ItemImportErrorKind;
  // translation key for the table cell tooltip
  message: string;
  // translation key for the edit dialog input
  formMessage: string;
  // interpolation values, fieldLabel is a translation key passed as {{field}}
  params?: Record<string, string | number>;
  fieldLabel?: string;
};

export type ItemImportRowErrors = Record<string, ItemImportFieldError>;

export type ItemImportValidateOptions = {
  // max digits before the decimal point, same as the region's amount inputs
  amountLength?: number;
  // max decimal places for quantities, from the inventory settings
  quantityDecimalPlaces?: number;
  // hs code is only checked for regions that show it
  showHSCode?: boolean;
};

const ITEM_CODE_MAX_LENGTH = 20;
const DEFAULT_AMOUNT_LENGTH = 8;
const PRICE_DECIMAL_PLACES = 2;
const CONVERSION_RATE_DECIMAL_PLACES = 2;
const DEFAULT_QUANTITY_DECIMAL_PLACES = 2;

const priceFields = [
  { field: "sales_price", label: "salesPrice" },
  { field: "purchase_price", label: "purchasePrice" },
  { field: "market_price", label: "mrpPrice" },
  { field: "wholesale_price", label: "wholesalePrice" },
  { field: "secondary_unit_sales_price", label: "secondaryUnitSalePrice" },
];

const quantityFields = [
  { field: "opening_stock", label: "openingStock" },
  { field: "wholesale_quantity", label: "minWholesaleQuantity" },
  { field: "low_stock", label: "lowStock" },
];

const isEmpty = (value: unknown) =>
  value === undefined || value === null || String(value).trim() === "";

// an optional number counts as entered when it is filled and not 0
const isEntered = (value: unknown) => !isEmpty(value) && Number(value) !== 0;

// handles exponent notation too, e.g. 1.5e-7 has 8 decimal places
const countDecimalPlaces = (value: unknown) => {
  const [mantissa, exponent] = Number(value).toString().split("e");
  const decimals =
    (mantissa.split(".")[1]?.length ?? 0) - Number(exponent ?? 0);
  return Math.max(0, decimals);
};

const normalize = (value: unknown) =>
  String(value).toLowerCase().replace(/\s+/g, "");

const fieldError = (
  kind: ItemImportErrorKind,
  message: string,
  formMessage: string,
): ItemImportFieldError => ({ kind, message, formMessage });

function validateNumberLimits(
  value: unknown,
  fieldLabel: string,
  amountLength: number,
  decimalPlaces: number,
): ItemImportFieldError | undefined {
  const number = Number(value);
  // invalid text is reported by the backend
  if (isEmpty(value) || !Number.isFinite(number)) return undefined;

  if (Math.trunc(Math.abs(number)) >= 10 ** amountLength) {
    return {
      kind: "error",
      message: "fieldHasTooManyDigits",
      formMessage: "useUpToDigitsBeforeDecimal",
      params: { digits: amountLength },
      fieldLabel,
    };
  }

  if (countDecimalPlaces(value) > decimalPlaces) {
    return {
      kind: "error",
      message: "fieldHasTooManyDecimalPlaces",
      formMessage: "useUpToDecimalPlaces",
      params: { decimals: decimalPlaces },
      fieldLabel,
    };
  }

  return undefined;
}

function validateItemRow(
  row: ItemImportRow,
  {
    amountLength = DEFAULT_AMOUNT_LENGTH,
    quantityDecimalPlaces = DEFAULT_QUANTITY_DECIMAL_PLACES,
    showHSCode = false,
  }: ItemImportValidateOptions = {},
): ItemImportRowErrors {
  const errors: ItemImportRowErrors = {};
  // the first error found for a field is kept
  const addError = (field: string, error?: ItemImportFieldError) => {
    if (error && !errors[field]) errors[field] = error;
  };

  const {
    primary_unit: primaryUnit,
    secondary_unit: secondaryUnit,
    conversion_rate: conversionRate,
    secondary_unit_sales_price: secondaryUnitSalesPrice,
    wholesale_price: wholesalePrice,
    wholesale_quantity: wholesaleQuantity,
  } = row;

  priceFields.forEach(({ field, label }) => {
    addError(
      field,
      validateNumberLimits(
        row[field],
        label,
        amountLength,
        PRICE_DECIMAL_PLACES,
      ),
    );
  });

  quantityFields.forEach(({ field, label }) => {
    addError(
      field,
      validateNumberLimits(
        row[field],
        label,
        amountLength,
        quantityDecimalPlaces,
      ),
    );
  });

  const conversionRateError = validateNumberLimits(
    conversionRate,
    "conversionRate",
    amountLength,
    CONVERSION_RATE_DECIMAL_PLACES,
  );
  if (conversionRateError) {
    addError("conversion_rate", { ...conversionRateError, kind: "value" });
  }

  if (isEmpty(primaryUnit) && !isEmpty(secondaryUnit)) {
    addError(
      "primary_unit",
      fieldError(
        "error",
        "primaryUnitRequiredForSecondaryUnit",
        "selectAPrimaryUnit",
      ),
    );
  } else if (isEmpty(primaryUnit) && isEntered(conversionRate)) {
    addError(
      "primary_unit",
      fieldError(
        "missing",
        "primaryUnitRequiredForConversion",
        "selectAPrimaryUnit",
      ),
    );
  }

  if (!isEmpty(secondaryUnit)) {
    if (
      !isEmpty(primaryUnit) &&
      normalize(primaryUnit) === normalize(secondaryUnit)
    ) {
      addError(
        "secondary_unit",
        fieldError(
          "value",
          "primaryAndSecondaryUnitsCannotBeSame",
          "selectDifferentSecondaryUnit",
        ),
      );
    }
  } else if (isEntered(conversionRate)) {
    addError(
      "secondary_unit",
      fieldError(
        "value",
        "secondaryUnitRequiredForConversion",
        "selectASecondaryUnit",
      ),
    );
  } else if (isEntered(secondaryUnitSalesPrice)) {
    addError(
      "secondary_unit",
      fieldError(
        "value",
        "secondaryUnitRequiredForSalePrice",
        "selectASecondaryUnit",
      ),
    );
  }

  if (!isEmpty(primaryUnit) && !isEmpty(secondaryUnit)) {
    if (isEmpty(conversionRate)) {
      addError(
        "conversion_rate",
        fieldError(
          "missing",
          "conversionRateIsMissing",
          "enterAConversionValue",
        ),
      );
    } else if (Number(conversionRate) <= 0) {
      addError(
        "conversion_rate",
        fieldError(
          "value",
          "conversionRateMustBeGreaterThanZero",
          "enterValueGreaterThanZero",
        ),
      );
    }
  } else if (isEntered(conversionRate)) {
    addError(
      "conversion_rate",
      isEmpty(primaryUnit)
        ? fieldError(
            "value",
            "primaryUnitRequiredForConversion",
            "selectPrimaryUnitFirst",
          )
        : fieldError(
            "value",
            "secondaryUnitRequiredForConversion",
            "selectSecondaryUnitFirst",
          ),
    );
  }

  if (isEntered(secondaryUnitSalesPrice) && isEmpty(secondaryUnit)) {
    addError(
      "secondary_unit_sales_price",
      fieldError(
        "missing",
        "secondaryUnitRequiredForSalePrice",
        "selectSecondaryUnitFirst",
      ),
    );
  }

  if (isEntered(wholesalePrice) && !isEntered(wholesaleQuantity)) {
    addError(
      "wholesale_price",
      fieldError(
        "missing",
        "minWholesaleQtyRequiredForWholesalePrice",
        "enterAMinWholesaleQuantity",
      ),
    );
  }

  if (isEntered(wholesaleQuantity) && !isEntered(wholesalePrice)) {
    addError(
      "wholesale_quantity",
      fieldError(
        "missing",
        "wholesalePriceRequiredForMinWholesaleQty",
        "enterAWholesalePrice",
      ),
    );
  }

  if (
    !isEmpty(row.code) &&
    String(row.code).trim().length > ITEM_CODE_MAX_LENGTH
  ) {
    addError("code", {
      kind: "error",
      message: "fieldCannotExceedCharacters",
      formMessage: "useUpToCharacters",
      params: { length: ITEM_CODE_MAX_LENGTH },
      fieldLabel: "itemCode",
    });
  }

  if (showHSCode && !isEmpty(row.hs_code)) {
    const hsCode = String(row.hs_code).trim();
    //hs codes are digits only, same as the hs code input
    if (!/^\d+$/.test(hsCode)) {
      addError(
        "hs_code",
        fieldError("error", "hsCodeHasInvalidFormat", "enterValidHsCode"),
      );
    } else if (hsCode.length > HS_CODE_MAX_LENGTH) {
      addError("hs_code", {
        kind: "error",
        message: "fieldCannotExceedCharacters",
        formMessage: "useUpToCharacters",
        params: { length: HS_CODE_MAX_LENGTH },
        fieldLabel: "hsCode",
      });
    }
  }

  return errors;
}

// translated tooltip and input messages for a frontend validation error
function translateItemImportError(t: TranslateFn, error: ItemImportFieldError) {
  const params = {
    ...error.params,
    ...(error.fieldLabel && { field: t(error.fieldLabel) }),
  };
  return {
    message: t(error.message, params),
    formMessage: t(error.formMessage, params),
  };
}

export {
  validateItemRow,
  translateItemImportError,
  ITEM_CODE_MAX_LENGTH,
  CONVERSION_RATE_DECIMAL_PLACES,
};
