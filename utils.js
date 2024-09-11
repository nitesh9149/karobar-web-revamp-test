import clsx from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { formatDate as fd } from "date-fns/format";
import { formatDistance, isEqual } from "date-fns";
import _debounce from "lodash/debounce";
import {
  DATE_FILTERS,
  LAST_USED_PREFIX_KEY,
  TRANSACTION_STATUS,
} from "./data/constants";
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

function debounce(fn, wait = 300, options) {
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

function cn(...input) {
  return customTwMerge(clsx(input));
}

function parseBoolean(string) {
  return string === "true" ? true : string === "false" ? false : null;
}

function sleep(delay = 1000) {
  return new Promise((resolve) => setTimeout(resolve, delay));
}

// Will be removed
function formatDate(date, format = "yyyy MMM dd") {
  return "use formatter returned by useDateFormatter";
  // return fd(date, format);
}

// will be removed
function formatBackendDate(date) {
  return date ? fd(new Date(date), "yyyy-MM-dd") : "";
}

const getImageWithPreviews = (...args) => {
  return args.map((image, i) => {
    if (image) {
      return { id: `image_${i}`, preview: image };
    } else {
      return null;
    }
  });
};

async function writeToClipboard(text) {
  navigator.clipboard.writeText(text);
}

function getYoutubeIdFromEmbedLink(url) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url?.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

function capitalize(word) {
  if (!word) return "";
  return word[0].toUpperCase() + word.substring(1);
}

function findLabelByValue(options, value) {
  return options.find((option) => option.value === value)?.label;
}

const convertToFloat = (num, size = 2) => {
  if (!num) return 0.0;
  return parseFloat(num).toFixed(size);
};

const isBrowser = typeof window !== "undefined";

function scrollTo(position, scrollRef, scrollAmount) {
  const element = scrollRef.current;
  const scrollLeft = element?.scrollLeft;
  const direction = position == "left" ? -1 : 1;
  element?.scrollTo({
    top: 0,
    left: scrollLeft + direction * scrollAmount,
    behavior: "smooth",
  });
}

function getFirstLetter(input) {
  return input.slice(0, 1);
}

function getFirstLetterOfEveryWord(inputString) {
  if (!inputString || inputString.length === 0) {
    return "";
  }

  // Split the input string into an array of words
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

function copyText(text) {
  if (text) {
    navigator.clipboard.writeText(`${text}`);
  }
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
        letter.toUpperCase()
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
function getTransactionStatus(totalAmount, usedAmount) {
  const status =
    Number(totalAmount) > 0 && Number(usedAmount) == 0
      ? TRANSACTION_STATUS.paid
      : Number(totalAmount) == Number(usedAmount)
      ? TRANSACTION_STATUS.unpaid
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
        prevSerialNumber?.serialNumber || prevSerialNumber?.last_number || 0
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
        ({ prefix }) => prefix === latestPrefix?.[type]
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

function getFirstCharUpperCase(inputStr, count = 1) {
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

function getInitialsOfFirstTwoWords(str) {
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

function formatNumberToMetricPrefix(value) {
  if (value >= 1000000) {
    return (value / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  }
  if (value >= 1000) {
    return (value / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  }
  return value.toString();
}

function getDateRangeFromFilterKeyword(keyword) {
  const currentDate = new Date();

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
      return { from: monthStartDate, to: monthEndDate };
    }
    case DATE_FILTERS.lastMonth: {
      const lastMonthDate = subMonths(currentDate, 1);
      const lastMonthStartDate = startOfMonth(lastMonthDate);
      const lastMonthEndDate = endOfMonth(lastMonthDate);
      return { from: lastMonthStartDate, to: lastMonthEndDate };
    }

    case DATE_FILTERS.thisYear: {
      const yearStartDate = startOfYear(currentDate);
      const yearEndDate = endOfYear(currentDate);
      return { from: yearStartDate, to: yearEndDate };
    }
    default: {
      break;
    }
  }
}

function getFilterKeywordFromDateRange(range) {
  const currentDate = new Date();
  const lastMonthDate = subMonths(currentDate, 1);

  if (range?.from && (range?.to || range.from)) {
    const weekStartDate = startOfWeek(currentDate);
    const weekEndDate = endOfWeek(currentDate);

    const monthStartDate = startOfMonth(currentDate);
    const monthEndDate = endOfMonth(currentDate);

    const lastMonthStartDate = startOfMonth(lastMonthDate);
    const lastMonthEndDate = endOfMonth(lastMonthDate);

    const yearStartDate = startOfYear(currentDate);
    const yearEndDate = endOfYear(currentDate);

    if (isToday(range.from) && isToday(range.to)) {
      return "Today";
    } else if (isYesterday(range.from) && isYesterday(range.to)) {
      return "Yesterday";
    } else if (
      isSameDay(range.from, weekStartDate) &&
      isSameDay(range.to, weekEndDate)
    ) {
      return "This Week";
    } else if (
      isSameDay(range.from, monthStartDate) &&
      isSameDay(range.to, monthEndDate)
    ) {
      return "This Month";
    } else if (
      isSameDay(range.from, lastMonthStartDate) &&
      isSameDay(range.to, lastMonthEndDate)
    ) {
      return "Last Month";
    } else if (
      isSameDay(range.from, yearStartDate) &&
      isSameDay(range.to, yearEndDate)
    ) {
      return "This Year";
    } else {
      return null;
    }
  } else if (!range?.from && !range?.to) {
    return "All Date";
  }
}

function areDatesEqual(date1, date2) {
  if (!date1 || !date2) {
    return false;
  }
  const d1 = new Date(date1);
  const d2 = new Date(date2);

  return isEqual(d1, d2);
}

export {
  cn,
  sleep,
  debounce,
  parseBoolean,
  formatDate,
  writeToClipboard,
  getYoutubeIdFromEmbedLink,
  capitalize,
  findLabelByValue,
  isBrowser,
  scrollTo,
  getFirstLetter,
  getFirstLetterOfEveryWord,
  copyText,
  snakeToCamelCase,
  formatBackendDate,
  getImageWithPreviews,
  convertToFloat,
  getDueDuration,
  getTransactionStatus,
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
  formatNumberToMetricPrefix,
  getDateRangeFromFilterKeyword,
  getFilterKeywordFromDateRange,
  areDatesEqual,
};
