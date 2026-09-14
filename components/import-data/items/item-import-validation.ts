// the backend validates most fields, these checks cover the unit and
// wholesale pairings and price decimal places

type ItemImportRow = Record<string, unknown>;

// "missing" renders as "Missing", "value" renders the cell value itself and
// "error" renders as "Error" in the import table cell
export type ItemImportErrorKind = "missing" | "value" | "error";

export type ItemImportFieldError = {
  kind: ItemImportErrorKind;
  // translation key for the table cell tooltip
  message: string;
  // translation key for the edit dialog input
  formMessage: string;
};

export type ItemImportRowErrors = Record<string, ItemImportFieldError>;

const MAX_PRICE_DECIMAL_PLACES = 2;

const decimalPlaceChecks = [
  { field: "sales_price", message: "salesPriceHasTooManyDecimalPlaces" },
  { field: "purchase_price", message: "purchasePriceHasTooManyDecimalPlaces" },
  { field: "market_price", message: "mrpPriceHasTooManyDecimalPlaces" },
];

const isEmpty = (value: unknown) =>
  value === undefined || value === null || String(value).trim() === "";

// an optional number counts as entered when it is filled and not 0
const isEntered = (value: unknown) => !isEmpty(value) && Number(value) !== 0;

const countDecimalPlaces = (value: unknown) => {
  const number = Number(value);
  if (isEmpty(value) || !Number.isFinite(number)) return 0;
  return number.toString().split(".")[1]?.length ?? 0;
};

const normalize = (value: unknown) =>
  String(value).toLowerCase().replace(/\s+/g, "");

const fieldError = (
  kind: ItemImportErrorKind,
  message: string,
  formMessage: string,
): ItemImportFieldError => ({ kind, message, formMessage });

function validateItemRow(row: ItemImportRow): ItemImportRowErrors {
  const errors: ItemImportRowErrors = {};
  const {
    primary_unit: primaryUnit,
    secondary_unit: secondaryUnit,
    conversion_rate: conversionRate,
    secondary_unit_sales_price: secondaryUnitSalesPrice,
    wholesale_price: wholesalePrice,
    wholesale_quantity: wholesaleQuantity,
  } = row;

  decimalPlaceChecks.forEach(({ field, message }) => {
    if (countDecimalPlaces(row[field]) > MAX_PRICE_DECIMAL_PLACES) {
      errors[field] = fieldError("error", message, "useUpToTwoDecimalPlaces");
    }
  });

  if (isEmpty(primaryUnit) && !isEmpty(secondaryUnit)) {
    errors.primary_unit = fieldError(
      "error",
      "primaryUnitRequiredForSecondaryUnit",
      "selectAPrimaryUnit",
    );
  }

  if (!isEmpty(secondaryUnit)) {
    if (
      !isEmpty(primaryUnit) &&
      normalize(primaryUnit) === normalize(secondaryUnit)
    ) {
      errors.secondary_unit = fieldError(
        "value",
        "primaryAndSecondaryUnitsCannotBeSame",
        "selectDifferentSecondaryUnit",
      );
    }
  } else if (isEntered(conversionRate)) {
    errors.secondary_unit = fieldError(
      "value",
      "secondaryUnitRequiredForConversion",
      "selectASecondaryUnit",
    );
  } else if (isEntered(secondaryUnitSalesPrice)) {
    errors.secondary_unit = fieldError(
      "value",
      "secondaryUnitRequiredForSalePrice",
      "selectASecondaryUnit",
    );
  }

  if (!isEmpty(primaryUnit) && !isEmpty(secondaryUnit)) {
    if (isEmpty(conversionRate)) {
      errors.conversion_rate = fieldError(
        "missing",
        "conversionRateIsMissing",
        "enterAConversionValue",
      );
    } else if (Number(conversionRate) <= 0) {
      errors.conversion_rate = fieldError(
        "error",
        "conversionRateMustBeGreaterThanZero",
        "enterValueGreaterThanZero",
      );
    }
  } else if (isEntered(conversionRate)) {
    errors.conversion_rate = isEmpty(primaryUnit)
      ? fieldError(
          "missing",
          "primaryUnitRequiredForConversion",
          "selectPrimaryUnitFirst",
        )
      : fieldError(
          "missing",
          "secondaryUnitRequiredForConversion",
          "selectSecondaryUnitFirst",
        );
  }

  if (isEntered(secondaryUnitSalesPrice) && isEmpty(secondaryUnit)) {
    errors.secondary_unit_sales_price = fieldError(
      "missing",
      "secondaryUnitRequiredForSalePrice",
      "selectSecondaryUnitFirst",
    );
  }

  if (isEntered(wholesalePrice) && !isEntered(wholesaleQuantity)) {
    errors.wholesale_price = fieldError(
      "missing",
      "minWholesaleQtyRequiredForWholesalePrice",
      "enterAMinWholesaleQuantity",
    );
  }

  if (isEntered(wholesaleQuantity) && !isEntered(wholesalePrice)) {
    errors.wholesale_quantity = fieldError(
      "missing",
      "wholesalePriceRequiredForMinWholesaleQty",
      "enterAWholesalePrice",
    );
  }

  return errors;
}

export { validateItemRow };
