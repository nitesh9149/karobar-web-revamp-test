import clsx, { ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { formatDistance, getDaysInMonth, isEqual } from "date-fns";
import { DATE_FILTERS, LAST_USED_PREFIX_KEY } from "./data/constants";
import {
  endOfMonth,
  endOfWeek,
  endOfYear,
  isSameDay,
  isToday,
  isYesterday,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
} from "date-fns";
import { CalendarTypeEnum, Country, countries, region } from "./config/region";
import NepaliDate from "nepali-date-converter";
import _debounce from "lodash/debounce";
import { useBusinessStore } from "./stores/business";
import {
  getYearIndex,
  monthDaysMappings,
} from "nepali-date-converter/dist/lib/nepali-date-helper";
import { TRANSACTION_STATUS } from "./features/transaction/constants";
import { type DebouncedFunc, type DebounceSettings } from "lodash";
import { useUserStore } from "./stores/user";
import { ValueOf } from "./types";
import FiscalYearTypeEnum from "./config/region/fiscal-year-type";
import { itemRegionHeaderMap } from "./components/import-data/items/items-table";
import { partyRegionHeaderMap } from "./components/import-data/parties/parties-table";
import JsBarcode from "jsbarcode";

function debounce<T extends (...args: any[]) => any>(
  fn: T,
  wait: number = 300,
  options?: DebounceSettings,
): DebouncedFunc<T> {
  return _debounce(fn, wait, options);
}

// It is generally used in event handlers for minimizing
// amount of event being emitted to mixpanel
function debounceMixpanelTracking<T extends (...args: any[]) => any>(
  fn: T,
  wait: number = 2000,
  options?: DebounceSettings,
): DebouncedFunc<T> {
  return _debounce(fn, wait, options);
}

const customTwMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        "text-12",
        "text-14",
        "text-16",
        "text-18",
        "text-20",
        "text-24",
        "text-32",
        "text-36",
      ],
    },
  },
});

function cn(...input: ClassValue[]) {
  return customTwMerge(clsx(input));
}

function parseBoolean(value: string) {
  return value === "true" ? true : value === "false" ? false : null;
}

async function writeTextToClipboard(text: string) {
  navigator.clipboard.writeText(text);
}

function getYoutubeIdFromEmbedLink(url: string) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url?.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

function capitalize(word: string) {
  if (!word) return "";
  return word[0].toUpperCase() + word.substring(1);
}

const convertToFloat = (num, size = 2) => {
  if (!num) return 0.0;
  return parseFloat(num).toFixed(size);
};

function scrollTo(
  position: "left" | "right",
  scrollRef: React.MutableRefObject<any>,
  scrollAmount: number,
) {
  const element = scrollRef.current;
  const scrollLeft = element?.scrollLeft;
  const direction = position == "left" ? -1 : 1;
  element?.scrollTo({
    top: 0,
    left: scrollLeft + direction * scrollAmount,
    behavior: "smooth",
  });
}

function getFirstLetter(input: string) {
  return input.slice(0, 1);
}

function getFirstLetterOfEveryWord(inputString: string) {
  if (!inputString || inputString.length === 0) {
    return "";
  }
  const words = inputString.split(" ");

  // Extract the first letter of each word
  const firstLetters = words.map((word) => {
    // Ensure that the word is not empty
    if (word.length > 0) {
      return word.charAt(0); // Get the first character of the word
    } else {
      return ""; // Return an empty string for empty words
    }
  });

  // Join the first letters back into a single string
  return firstLetters.join("");
}

// copied from chatgpt
function snakeToCamelCase(obj) {
  if (typeof obj !== "object" || obj === null) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((element) => snakeToCamelCase(element));
  }

  const camelCaseObj = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const camelCaseKey = key.replace(/_([a-z])/g, (_, letter) =>
        letter.toUpperCase(),
      );
      camelCaseObj[camelCaseKey] = snakeToCamelCase(obj[key]);
    }
  }
  return camelCaseObj;
}

// calculation for due date distance and overdue
function getDueDuration(date, dueDate) {
  let dueDistance = dueDate
    ? formatDistance(new Date(date), new Date(dueDate))
    : "";
  let overdue = new Date(dueDate).getTime() < new Date(date).getTime();
  let dueDuration =
    dueDate && overdue ? "Overdue" : dueDistance ? "Due in " + dueDistance : "";
  return dueDuration;
}

// returns status by comparing total amount and used amount
function getTransactionStatusTransKey(
  totalAmount: number | string,
  usedAmount: number | string,
) {
  const status =
    Number(totalAmount) > 0 && Number(usedAmount) == 0
      ? TRANSACTION_STATUS.unpaid
      : Number(totalAmount) == Number(usedAmount)
        ? TRANSACTION_STATUS.paid
        : TRANSACTION_STATUS.partial;
  return status;
}

//used to extract prefix and serial Number in object form from string
function extractSerialNumber(data) {
  if (!data) return {};
  const splitSerial = data?.split("-");
  if (splitSerial?.length > 1) {
    return { prefix: splitSerial[0], serialNumber: splitSerial[1] };
  } else {
    return { prefix: "None", serialNumber: splitSerial[0] };
  }
}

//used in save and new modes
function incrementSerialWithoutPrefix(data) {
  if (!data) return "";
  let prevSerialNumber;
  if (typeof data === "string") {
    prevSerialNumber = extractSerialNumber(data);
  }
  return {
    prefix: data?.prefix || "none",
    serialNumber:
      Number(
        prevSerialNumber?.serialNumber || prevSerialNumber?.last_number || 0,
      ) + 1,
  };
}

function incrementSerialNumber(data, enabledInSettings = true, type = "") {
  let prevSerialNumbers;
  //if data in in string, convert it to object
  if (typeof data === "string") {
    prevSerialNumbers = extractSerialNumber(data);
  } else {
    prevSerialNumbers = type ? data?.[type] || "" : data;
  }

  if (!prevSerialNumbers) return { prefix: "None", serialNumber: 1 };
  // if not enabled in SettingsIcon, return by incremneting one with "" empty prefix
  if (!enabledInSettings)
    return {
      prefix: "None",
      serialNumber: Number(prevSerialNumbers?.[0]?.last_number ?? 0) + 1,
    };

  const latestPrefix = JSON.parse(localStorage.getItem(LAST_USED_PREFIX_KEY));

  //if there are multiple prefixes available, extract the latest prefix stored in local storage
  const findLatestPrefix = Array.isArray(prevSerialNumbers)
    ? prevSerialNumbers?.find(
        ({ prefix }) => prefix === latestPrefix?.[type],
      ) || prevSerialNumbers?.[0]
    : prevSerialNumbers;

  const incrementedSerialNumber = {
    prefix: findLatestPrefix?.prefix || "None",
    serialNumber:
      Number(findLatestPrefix?.serialNumber || findLatestPrefix?.last_number) +
      1,
  };

  return incrementedSerialNumber;
}

function extractPrefixOptions(data, includeEmptyPrefix = true) {
  if (!data) return [];
  //empty prefixes are ignored in prefix table
  const fileredPrefixes = includeEmptyPrefix
    ? data
    : data?.filter((obj) => obj.prefix !== "");
  return fileredPrefixes?.map((obj) => {
    let prefix = obj.prefix === "" ? "None" : obj.prefix;
    let serialNumber = obj.last_number;

    return {
      prefix,
      serialNumber,
    };
  });
}

function getFirstCharUpperCase(inputStr: string, count: number = 1) {
  if (!inputStr) return "";
  return capitalize(inputStr.slice(0, count));
}

function updatePrefixInLocalStorage(newPrefixObj) {
  if (!newPrefixObj) return;
  const lastUsedPrefixObj =
    JSON.parse(localStorage.getItem(LAST_USED_PREFIX_KEY)) || {};
  Object.assign(lastUsedPrefixObj, newPrefixObj);
  localStorage.setItem(LAST_USED_PREFIX_KEY, JSON.stringify(lastUsedPrefixObj));
}

function getInitialsOfFirstTwoWords(str: string) {
  if (!str?.trim()) return "";
  const words = str.trim().split(" ");

  // Extract and capitalize the first character of the first two words
  const firstInitial = words.length > 0 ? words[0].charAt(0).toUpperCase() : "";
  const secondInitial =
    words.length > 1 ? words[1].charAt(0).toUpperCase() : "";

  return firstInitial + secondInitial;
}

// used to concatenate prefix and serialnum to send to backend
function getConcatenatedPrefixAndSerial(data) {
  if (!data || typeof data !== "object") return "";

  if (data.serialNumber) {
    // none means prefix is Empty, only serialnum is returned
    if (data.prefix === "None") {
      //converted 0001 to 1
      return parseInt(data.serialNumber);
    } else {
      return `${data.prefix}-${parseInt(data.serialNumber)}`;
    }
  } else {
    if (data.prefix === "None") {
      return "";
    } else {
      return data.prefix;
    }
  }
}

function extractImageFiles(data) {
  const imageFiles = [];

  for (const key in data) {
    if (data.hasOwnProperty(key)) {
      const value = data[key];

      if (value instanceof File && value.type.startsWith("image/")) {
        imageFiles.push(value);
      } else if (typeof value === "object" && value !== null) {
        imageFiles.push(...extractImageFiles(value));
      }
    }
  }

  return imageFiles;
}

function roundOffUptoTwoDecimalPlaces(value) {
  const num = Number(value);
  const roundedNum = Number(Math.round(num + "e+2") + "e-2");
  return roundedNum;
}

const MAX_QUANTITY_DECIMAL_PLACES = 3;

function roundOffQuantity(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return num;
  return Number(num.toFixed(MAX_QUANTITY_DECIMAL_PLACES));
}

function formatNumberToMetricPrefix(value) {
  const absValue = Math.abs(value);

  let formattedValue;
  if (absValue >= 1000000) {
    formattedValue = (absValue / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  } else if (absValue >= 1000) {
    formattedValue = (absValue / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  } else {
    formattedValue = absValue.toString();
  }

  return value < 0 ? `-${formattedValue}` : formattedValue;
}

function getDateRangeFromFilterKeyword(
  keyword: ValueOf<typeof DATE_FILTERS>,
  calendarType: CalendarTypeEnum,
  country: Country,
) {
  const currentDate = new Date();
  const currentBsDate = NepaliDate.fromAD(currentDate);

  const currentBsYear = currentBsDate.getYear();
  const currentBsMonth = currentBsDate.getMonth();
  const isBikramSambatCalendar = CalendarTypeEnum.bs === calendarType;

  switch (keyword) {
    case DATE_FILTERS.allDate: {
      return { from: undefined, to: undefined };
    }

    case DATE_FILTERS.today: {
      return { from: new Date(), to: new Date() };
    }

    case DATE_FILTERS.yesterday: {
      const yesterday = subDays(new Date(), 1);
      return { from: yesterday, to: yesterday };
    }

    case DATE_FILTERS.thisWeek: {
      const weekStartDate = startOfWeek(currentDate);
      const weekEndDate = endOfWeek(currentDate);
      return { from: weekStartDate, to: weekEndDate };
    }

    case DATE_FILTERS.thisMonth: {
      const monthStartDate = startOfMonth(currentDate);
      const monthEndDate = endOfMonth(currentDate);

      if (isBikramSambatCalendar) {
        const bsMonthStartDate = new NepaliDate(
          currentBsYear,
          currentBsMonth,
          1,
        );

        const [bsEndDateInMonth] =
          monthDaysMappings[getYearIndex(currentBsYear)][currentBsMonth];

        const bsMonthEndDate = new NepaliDate(
          currentBsYear,
          currentBsMonth,
          bsEndDateInMonth,
        );

        return {
          from: bsMonthStartDate.toJsDate(),
          to: bsMonthEndDate.toJsDate(),
        };
      }
      return { from: monthStartDate, to: monthEndDate };
    }

    case DATE_FILTERS.lastMonth: {
      if (isBikramSambatCalendar) {
        const bsYear = currentBsMonth === 0 ? currentBsYear - 1 : currentBsYear;
        const bsMonth = currentBsMonth === 0 ? 11 : currentBsMonth - 1;
        const bsLastMonthStartDate = new NepaliDate(bsYear, bsMonth, 1);

        const bsLastMonthEndDate = new NepaliDate(
          bsYear,
          bsMonth,
          monthDaysMappings[getYearIndex(bsYear)][bsMonth][0],
        );

        return {
          from: bsLastMonthStartDate.toJsDate(),
          to: bsLastMonthEndDate.toJsDate(),
        };
      }

      const lastMonthDate = subMonths(currentDate, 1);
      const lastMonthStartDate = startOfMonth(lastMonthDate);
      const lastMonthEndDate = endOfMonth(lastMonthDate);

      return { from: lastMonthStartDate, to: lastMonthEndDate };
    }

    case DATE_FILTERS.thisYear: {
      if (CalendarTypeEnum.bs === calendarType) {
        const bsYearStartDate = new NepaliDate(currentBsYear, 0, 1);

        const [bsLastDateInYear] =
          monthDaysMappings[getYearIndex(currentBsYear)].at(-1);

        const bsYearEndDate = new NepaliDate(
          currentBsYear,
          11,
          bsLastDateInYear,
        );

        return {
          from: bsYearStartDate.toJsDate(),
          to: bsYearEndDate.toJsDate(),
        };
      }

      const yearStartDate = startOfYear(currentDate);
      const yearEndDate = endOfYear(currentDate);

      return { from: yearStartDate, to: yearEndDate };
    }

    case DATE_FILTERS.thisFiscalYear: {
      return getFiscalYear(country);
    }

    default: {
      throw new Error("Unsupported keyword");
    }
  }
}

function getFilterKeywordTransKeyFromDateRange(
  range: { from?: Date; to?: Date },
  calendarType: CalendarTypeEnum,
  country: Country,
) {
  if (!range?.from && !range?.to) {
    return DATE_FILTERS.allDate;
  }

  const currentDate = new Date();
  const yesterdayDate = subDays(currentDate, 1);

  const weekStartDate = startOfWeek(currentDate);
  const weekEndDate = endOfWeek(currentDate);

  const isBikramSambatCalendar = CalendarTypeEnum.bs === calendarType;

  if (isBikramSambatCalendar) {
    const bsCurrentDate = NepaliDate.fromAD(currentDate);
    const bsCurrentYear = bsCurrentDate.getYear();
    const bsCurrentMonth = bsCurrentDate.getMonth();
    const bsCurrentYearIndex = getYearIndex(bsCurrentYear);

    const [bsLastDateInMonth] =
      monthDaysMappings[bsCurrentYearIndex][bsCurrentMonth];

    const bsYesterdayDate = NepaliDate.fromAD(yesterdayDate);
    const bsWeekStartDate = NepaliDate.fromAD(weekStartDate);
    const bsWeekEndDate = NepaliDate.fromAD(weekEndDate);

    const bsMonthStartDate = new NepaliDate(bsCurrentYear, bsCurrentMonth, 1);

    const bsMonthEndDate = new NepaliDate(
      bsCurrentYear,
      bsCurrentMonth,
      bsLastDateInMonth,
    );

    const bsLastMonthStartDate = new NepaliDate(
      bsCurrentMonth === 0 ? bsCurrentYear - 1 : bsCurrentYear,
      bsCurrentMonth === 0 ? 11 : bsCurrentMonth - 1,
      1,
    );

    const bsLastMonthEndDate = new NepaliDate(
      bsCurrentMonth === 0 ? bsCurrentYear - 1 : bsCurrentYear,
      bsCurrentMonth === 0 ? 11 : bsCurrentMonth - 1,
      monthDaysMappings[
        getYearIndex(bsCurrentMonth === 0 ? bsCurrentYear - 1 : bsCurrentYear)
      ][bsCurrentMonth === 0 ? 11 : bsCurrentMonth - 1][0],
    );

    const bsYearStartDate = new NepaliDate(bsCurrentYear, 0, 1);
    const bsYearEndDate = new NepaliDate(
      bsCurrentYear,
      11,
      monthDaysMappings[bsCurrentYearIndex][11][0],
    );

    function isSameDay(date1, date2) {
      return (
        date1.getYear() === date2.getYear() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getDate() === date2.getDate()
      );
    }

    function isToday(date) {
      return isSameDay(date, bsCurrentDate);
    }

    if (range.from && range.to) {
      const { from, to } = {
        from: NepaliDate.fromAD(range.from),
        to: NepaliDate.fromAD(range.to),
      };

      if (isToday(from) && isToday(to)) {
        return DATE_FILTERS.today;
      } else if (
        isSameDay(from, bsYesterdayDate) &&
        isSameDay(to, bsYesterdayDate)
      ) {
        return DATE_FILTERS.yesterday;
      } else if (
        isSameDay(from, bsWeekStartDate) &&
        isSameDay(to, bsWeekEndDate)
      ) {
        return DATE_FILTERS.thisWeek;
      } else if (
        isSameDay(from, bsMonthStartDate) &&
        isSameDay(to, bsMonthEndDate)
      ) {
        return DATE_FILTERS.thisMonth;
      } else if (
        isSameDay(from, bsLastMonthStartDate) &&
        isSameDay(to, bsLastMonthEndDate)
      ) {
        return DATE_FILTERS.lastMonth;
      } else if (
        isSameDay(from, bsYearStartDate) &&
        isSameDay(to, bsYearEndDate)
      ) {
        return DATE_FILTERS.thisYear;
      }
    }
  }

  const lastMonthDate = subMonths(currentDate, 1);

  if (range?.from && range?.to) {
    const monthStartDate = startOfMonth(currentDate);
    const monthEndDate = endOfMonth(currentDate);

    const lastMonthStartDate = startOfMonth(lastMonthDate);
    const lastMonthEndDate = endOfMonth(lastMonthDate);

    const yearStartDate = startOfYear(currentDate);
    const yearEndDate = endOfYear(currentDate);

    if (isToday(range.from) && isToday(range.to)) {
      return DATE_FILTERS.today;
    } else if (isYesterday(range.from) && isYesterday(range.to)) {
      return DATE_FILTERS.yesterday;
    } else if (
      isSameDay(range.from, weekStartDate) &&
      isSameDay(range.to, weekEndDate)
    ) {
      return DATE_FILTERS.thisWeek;
    } else if (
      isSameDay(range.from, monthStartDate) &&
      isSameDay(range.to, monthEndDate)
    ) {
      return DATE_FILTERS.thisMonth;
    } else if (
      isSameDay(range.from, lastMonthStartDate) &&
      isSameDay(range.to, lastMonthEndDate)
    ) {
      return DATE_FILTERS.lastMonth;
    } else if (
      isSameDay(range.from, yearStartDate) &&
      isSameDay(range.to, yearEndDate)
    ) {
      return DATE_FILTERS.thisYear;
    } else if (
      isSameDay(range.from, getFiscalYear(country).from) &&
      isSameDay(range.to, getFiscalYear(country).to)
    ) {
      return DATE_FILTERS.thisFiscalYear;
    }
  }
}

function areDatesEqual(date1: Date, date2: Date) {
  if (!date1 || !date2) return false;

  const d1 = new Date(date1);
  const d2 = new Date(date2);

  return isEqual(d1, d2);
}

const convertMsToDays = (ms: number) => {
  const msInOneSecond = 1000;
  const secondsInOneMinute = 60;
  const minutesInOneHour = 60;
  const hoursInOneDay = 24;

  const minutesInOneDay = hoursInOneDay * minutesInOneHour;
  const secondsInOneDay = secondsInOneMinute * minutesInOneDay;
  const msInOneDay = msInOneSecond * secondsInOneDay;

  return Math.ceil(ms / msInOneDay);
};

const getDaysBetweenDates = (dateOne: Date, dateTwo: Date) => {
  let differenceInMs = dateTwo.getTime() - dateOne.getTime();

  if (differenceInMs < 0) {
    differenceInMs = 0;
  }

  return convertMsToDays(differenceInMs);
};

function generateTransactionUUID() {
  const currentTime = new Date();
  const formattedTime =
    currentTime.toISOString().slice(2, 10).replace(/-/g, "") +
    "-" +
    currentTime.getHours() +
    currentTime.getMinutes() +
    currentTime.getSeconds();
  return formattedTime;
}

function generateSignature(
  totalAmount: string | number,
  transactionUUID: ReturnType<typeof generateTransactionUUID>,
  productCode: string,
) {
  const secretKey = process.env.NEXT_PUBLIC_ESEWA_SECRET_KEY;
  const hash = CryptoJS.HmacSHA256(
    `total_amount=${totalAmount},transaction_uuid=${transactionUUID},product_code=${productCode}`,
    secretKey,
  );
  const hashInBase64 = CryptoJS.enc.Base64.stringify(hash);
  return hashInBase64;
}

function getHiddenInvoiceNumber() {
  // Get current time in seconds since epoch
  const secondsSinceEpoch = Math.floor(Date.now() / 1000);

  // Generate a random 4-digit number (1000 - 9999)
  const randomFourDigits = Math.floor(1000 + Math.random() * 9000);

  // Extract the first 4 characters of the business idx
  const businessIdx = useBusinessStore.getState().business?.idx.substring(0, 4);

  return `${businessIdx}-${secondsSinceEpoch}${randomFourDigits}`;
}

function formatDateToISOWithTime(
  value: Date | null | undefined,
  start: boolean = true,
) {
  if (!value) return null;

  let date: Date;

  if (start) {
    date = new Date(
      value.getFullYear(),
      value.getMonth(),
      value.getDate(),
      0,
      0,
      0,
      0,
    );
  } else {
    date = new Date(
      value.getFullYear(),
      value.getMonth(),
      value.getDate(),
      23,
      59,
      59,
      999,
    );
  }

  return date.toISOString();
}

function coerceToDate(
  value: string | Date | null | undefined,
  options: { fallback: true },
): Date;
function coerceToDate(
  value: string | Date | null | undefined,
  options?: { fallback?: boolean },
): Date | null;
function coerceToDate(
  value: string | Date | null | undefined,
  options: { fallback?: boolean } = { fallback: false },
) {
  if (value instanceof Date) return value;

  if (!value) return options.fallback ? new Date() : null;

  const date = new Date(value);

  if (date.toString() === "Invalid Date") {
    return options.fallback ? new Date() : null;
  }

  return date;
}

function getIsHiddenInvoiceNumber(number) {
  const serialnum = extractSerialNumber(number);
  const firstFourLettersOfBusinessIdx = useBusinessStore
    .getState()
    .business?.idx?.slice(0, 4)
    .toLowerCase();
  return serialnum.prefix.toLowerCase() === firstFourLettersOfBusinessIdx;
}

function constructLocaleFromLang({ languageCode, countryCode }) {
  return `${languageCode}-${countryCode}`;
}

function isOneOf<T>(value: T, list: T[]) {
  return list.includes(value);
}

function isCurrentBusinessArchived() {
  const currentBusiness = useBusinessStore.getState().business;
  return currentBusiness?.archived;
}

function sanitizeExcelValueOfObj(payload: object) {
  function sanitizeValue(value: string) {
    if (typeof value !== "string") return value;

    if (
      value.startsWith("=") ||
      value.startsWith("+") ||
      value.startsWith("-") ||
      value.startsWith("@")
    ) {
      value = "'" + value;
    }

    return value;
  }

  return Object.entries(payload).reduce((acc, [key, value]) => {
    acc[key] = sanitizeValue(value);
    return acc;
  }, {});
}

function sheetHeaderMapper(title: string, type: "parties" | "items"): string {
  const country = process.env.NEXT_PUBLIC_REGION;
  const currentMapper =
    type === "parties"
      ? partyRegionHeaderMap[country]
      : itemRegionHeaderMap[country] || {};
  return currentMapper[title] || title;
}

function isGreaterThanGivenDigits(value: number | string): boolean {
  const user = useUserStore.getState().user;
  const country = region.countries.find(
    (country) => country.code === user?.country?.code,
  );
  const amountLength = country?.amountLength || 8;
  const digitsOnly =
    typeof value === "number"
      ? Math.floor(Math.abs(value)).toString()
      : value.replace(/\D/g, ""); // remove non-digit characters

  return digitsOnly.length > amountLength;
}

function getShippingDetailLines(transaction: any): string[] | null {
  const shippingDetails =
    transaction?.details?.meta?.shipping_details ??
    transaction?.shipping_details;

  if (!shippingDetails) return null;

  const carrier = [shippingDetails.vehicle_number, shippingDetails.driver_name]
    .filter(Boolean)
    .join(", ");

  const lines = [
    shippingDetails.shipping_address,
    carrier,
    shippingDetails.contact_number,
  ].filter(Boolean);

  return lines.length ? lines : null;
}

function getManualOrNumber(
  manualNumber: string | number | null,
  number: string | number | null,
  withPrefix: boolean = true,
) {
  return manualNumber || number
    ? `${withPrefix ? "#" : ""}${manualNumber || number}`
    : "";
}

function getFiscalYear(country: Country) {
  const fiscalYearType = country.fiscalYearType;

  switch (fiscalYearType) {
    case FiscalYearTypeEnum.shrawanToAsad: {
      const fiscalStartMonth = 3;
      const fiscalEndMonth = 2;
      const nepaliDate = new NepaliDate();
      const month = nepaliDate.getMonth();

      let year = nepaliDate.getYear();

      if (month < fiscalStartMonth) {
        year = year - 1;
      }

      const startDate = new NepaliDate(year, fiscalStartMonth, 1);

      const endYear = year + 1;
      const endYearIndex = getYearIndex(endYear);

      const [totalDaysInFiscalEndMonth] =
        monthDaysMappings[endYearIndex][fiscalEndMonth];

      const endDate = new NepaliDate(
        endYear,
        fiscalEndMonth,
        totalDaysInFiscalEndMonth,
      );

      return { from: startDate.toJsDate(), to: endDate.toJsDate() };
    }

    case FiscalYearTypeEnum.julyToJune: {
      const date = new Date();

      const monthIndex = date.getMonth();

      let fiscalStartMonth = 6;
      let fiscalEndMonth = 5;
      let startYear = date.getFullYear();

      if (monthIndex < fiscalStartMonth) {
        startYear--;
      }

      const startDate = new Date(startYear, fiscalStartMonth, 1);
      const endDate = new Date(
        startYear + 1,
        fiscalEndMonth,
        getDaysInMonth(new Date(date.getFullYear(), fiscalEndMonth)),
      );

      return { from: startDate, to: endDate };
    }
    default: {
      const date = new Date();
      return { from: startOfYear(date), to: endOfYear(date) };
    }
  }
}

// Generate barcode encoding data for react-pdf SVG rendering
const generateBarcodeEncoding = (value: string) => {
  // Create a temporary canvas to get the encoding
  const canvas = document.createElement("canvas");

  try {
    JsBarcode(canvas, value, {
      format: "CODE128",
      displayValue: false,
      width: 2,
      height: 50,
      margin: 0,
    });

    // Get the canvas context and extract bar data
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const bars: { x: number; width: number }[] = [];

    let inBar = false;
    let barStart = 0;

    // Scan the first row to find bar positions
    for (let x = 0; x < canvas.width; x++) {
      const pixelIndex = x * 4; // RGBA
      const isBlack = imageData.data[pixelIndex] === 0; // Check red channel

      if (isBlack && !inBar) {
        inBar = true;
        barStart = x;
      } else if (!isBlack && inBar) {
        inBar = false;
        bars.push({ x: barStart, width: x - barStart });
      }
    }

    // Handle last bar if it extends to the edge
    if (inBar) {
      bars.push({ x: barStart, width: canvas.width - barStart });
    }

    return {
      bars,
      width: canvas.width,
      height: canvas.height,
    };
  } catch (e) {
    return null;
  }
};

function clampDecimalInput(
  rawValue: string | number,
  {
    decimalSeparator,
    amountLength,
    decimalPlace = 2,
    integerTrimLength = amountLength,
  }: {
    decimalSeparator: string;
    amountLength: number;
    decimalPlace?: number;
    integerTrimLength?: number;
  },
) {
  const regex = new RegExp(`[^\\d\\${decimalSeparator}]`, "g");
  const input = String(rawValue).replace(regex, "");
  const parts = input.split(decimalSeparator);

  if (parts[0].length > amountLength) {
    parts[0] = parts[0].substring(0, integerTrimLength);
  }
  if (parts.length > 1 && parts[1].length > decimalPlace) {
    parts[1] = parts[1].substring(0, decimalPlace);
  }
  if (parts.length > 1 && parts[0] === "") {
    parts[0] = "0";
  }

  const output =
    parts.length > 1 ? parts[0] + decimalSeparator + parts[1] : parts[0];
  return output.replace(decimalSeparator, ".");
}

/**
 * Tax rates are stored on the business meta as a list of single key entries,
 * where the key is the rate and the value its display name
 * e.g. [{ "0": "VAT 0%" }, { "13": "VAT 13%" }]. Names are unique but rates
 * can repeat ("VAT 100%" and "GST 100%" are both 100), so a tax select tells
 * its options apart by rate and name together (see `toTaxRateOptionValue`).
 */
type TaxRateEntry = Record<string, string>;

function readTaxRateEntry(entry: TaxRateEntry) {
  const [percent] = Object.keys(entry);
  return { percent, name: entry[percent] };
}

const TAX_RATE_OPTION_SEPARATOR = "::";

/**
 * A tax select option's value: the rate's percent and name together. Options
 * sharing a value are all treated as picked by the select, so a value of the
 * percent alone would show "VAT 100%GST 100%" for two rates at 100%.
 */
function toTaxRateOptionValue(percent, name) {
  return `${percent}${TAX_RATE_OPTION_SEPARATOR}${name ?? ""}`;
}

/** The percent and name a tax select option's value was made of. */
function parseTaxRateOptionValue(value) {
  const text = String(value ?? "");
  const separatorAt = text.indexOf(TAX_RATE_OPTION_SEPARATOR);
  if (separatorAt === -1) return { taxPercent: text, taxName: "" };
  return {
    taxPercent: text.slice(0, separatorAt),
    taxName: text.slice(separatorAt + TAX_RATE_OPTION_SEPARATOR.length),
  };
}

/**
 * The listed tax rate a tax refers to: the one with its name at its percent.
 * A tax with no name (one saved before names were kept, or a transaction
 * level tax, saved as a bare percent) is taken as the first rate at its
 * percent. Rates match by value, so "13" and "13.00" are the same.
 */
function findTaxRate(
  taxRates: TaxRateEntry[] | undefined,
  taxPercent,
  taxName?: string,
) {
  const ratesAtPercent = (taxRates ?? [])
    .map(readTaxRateEntry)
    .filter(({ percent }) => Number(percent) === Number(taxPercent));
  return taxName
    ? ratesAtPercent.find(({ name }) => name === taxName)
    : ratesAtPercent[0];
}

/**
 * The value of the tax select option a tax refers to, or `undefined` when no
 * listed rate matches (see `findTaxRate`).
 */
function findTaxRateOptionValue(
  taxRates: TaxRateEntry[] | undefined,
  taxPercent,
  taxName?: string,
) {
  const taxRate = findTaxRate(taxRates, taxPercent, taxName);
  return taxRate
    ? toTaxRateOptionValue(taxRate.percent, taxRate.name)
    : undefined;
}

/** Tax rates as select options, `percent` kept beside the option value. */
function transformTaxOptions(taxRates: TaxRateEntry[] | undefined) {
  return (taxRates ?? []).map((entry) => {
    const { percent, name } = readTaxRateEntry(entry);
    return {
      label: name,
      value: toTaxRateOptionValue(percent, name),
      percent,
    };
  });
}

/**
 * How much of a tax rate name printed outputs (PDFs, thermal receipts) show,
 * cut with `truncateText`, so a long name fits the tax column / receipt line.
 * The UI truncates with an ellipsis instead and shows the full name on hover.
 */
const PRINTED_TAX_NAME_MAX_LENGTH = 20;

/**
 * The name of the listed tax rate a tax refers to (see `findTaxRate`), e.g.
 * "VAT 13%", or "" when no listed rate matches.
 */
function getTaxRateName(
  taxRates: TaxRateEntry[] | undefined,
  taxPercent,
  taxName?: string,
) {
  return findTaxRate(taxRates, taxPercent, taxName)?.name ?? "";
}

/**
 * Text cut to `maxLength` characters, ending in "..." when it was cut, for
 * outputs that cannot truncate with CSS (PDFs, thermal receipts). Plain dots,
 * not "…", since receipt printer code pages and some PDF fonts lack the glyph.
 */
function truncateText(text, maxLength: number) {
  const value = String(text ?? "");
  if (value.length <= maxLength) return value;
  return `${value.slice(0, Math.max(maxLength - 3, 1)).trimEnd()}...`;
}

/** A percent written in text, e.g. the "13%" in "VAT 13%" or "12.5 %". */
const PERCENT_IN_TEXT_REGEX = /\d+(\.\d+)?\s*%/;

/**
 * The text inside a transaction's bill-level "Tax (...)" label, from the name
 * of the rate it was saved with (`details.meta.taxation.name`):
 * - a name that already carries its percent shows alone: "VAT 13%"
 * - a name without one is followed by the percent: "GST 13%"
 * - a transaction saved without a name shows the percent: "13%"
 * `percentText` is the percent as the caller formats it ("13%"); pass
 * `maxNameLength` where the name cannot truncate with CSS (PDFs, receipts).
 */
function getTransactionTaxLabel(
  details,
  percentText: string,
  maxNameLength?: number,
) {
  const taxName = details?.meta?.taxation?.name;
  if (!taxName) return percentText;
  const name = maxNameLength ? truncateText(taxName, maxNameLength) : taxName;
  // checked on the name as shown, so a percent cut off by truncation is added
  // back
  return PERCENT_IN_TEXT_REGEX.test(name) ? name : `${name} ${percentText}`;
}

export {
  cn,
  clampDecimalInput,
  debounce,
  debounceMixpanelTracking,
  parseBoolean,
  writeTextToClipboard,
  getYoutubeIdFromEmbedLink,
  capitalize,
  scrollTo,
  getFirstLetter,
  getFirstLetterOfEveryWord,
  snakeToCamelCase,
  convertToFloat,
  getDueDuration,
  getTransactionStatusTransKey,
  extractPrefixOptions,
  extractSerialNumber,
  incrementSerialNumber,
  incrementSerialWithoutPrefix,
  getFirstCharUpperCase,
  updatePrefixInLocalStorage,
  getInitialsOfFirstTwoWords,
  getConcatenatedPrefixAndSerial,
  extractImageFiles,
  roundOffUptoTwoDecimalPlaces,
  roundOffQuantity,
  formatNumberToMetricPrefix,
  getDateRangeFromFilterKeyword,
  getFilterKeywordTransKeyFromDateRange,
  areDatesEqual,
  getDaysBetweenDates,
  generateTransactionUUID,
  generateSignature,
  getHiddenInvoiceNumber,
  getIsHiddenInvoiceNumber,
  constructLocaleFromLang,
  formatDateToISOWithTime,
  coerceToDate,
  isOneOf,
  isCurrentBusinessArchived,
  sanitizeExcelValueOfObj,
  isGreaterThanGivenDigits,
  getManualOrNumber,
  getShippingDetailLines,
  getFiscalYear,
  sheetHeaderMapper,
  generateBarcodeEncoding,
  transformTaxOptions,
  PRINTED_TAX_NAME_MAX_LENGTH,
  getTaxRateName,
  findTaxRate,
  findTaxRateOptionValue,
  toTaxRateOptionValue,
  parseTaxRateOptionValue,
  truncateText,
  getTransactionTaxLabel,
};
export type { TaxRateEntry };
