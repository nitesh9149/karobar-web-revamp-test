import clsx from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { formatDate as fd } from "date-fns/format";
import { formatDistance } from "date-fns";
import _debounce from "lodash/debounce";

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
function formatNumber(number) {
  return "use formatter returned by useNumberFormatter";
  // return new Intl.NumberFormat().format(number);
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
  const scrollLeft = element.scrollLeft;
  const direction = position == "left" ? -1 : 1;
  element.scrollTo({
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
function getInvoiceStatus(totalAmount, usedAmount) {
  const status =
    Number(totalAmount) > 0 && Number(usedAmount) == 0
      ? "UNPAID"
      : Number(totalAmount) == Number(usedAmount)
      ? "PAID"
      : "PARTIAL";
  return status;
}

function extractSerialNumber(serialNum, increment = true) {
  // if serialNum is in string, it means it is in editmode and is separated by "-"
  if (typeof serialNum === "string") {
    const splitSerial = serialNum.split("-");
    if (splitSerial?.length > 1) {
      return { prefix: splitSerial[0], serialNumber: splitSerial[1] };
    } else {
      return { prefix: "None", serialNumber: splitSerial[0] };
    }
  }
  // get the latest serial number/prefix
  const prevSerialNumber = serialNum?.[0];
  if (!prevSerialNumber) return { prefix: "None", serialNumber: 1 };
  const incrementedSerialNumber = {
    prefix: prevSerialNumber.prefix || "None",
    serialNumber: increment
      ? Number(prevSerialNumber.last_number) + 1
      : Number(prevSerialNumber),
  };
  return incrementedSerialNumber;
}

function extractPrefixOptions(data) {
  return data.map((obj) => {
    let prefix = obj.prefix === "" ? "None" : obj.prefix;
    let serialNumber = obj.last_number;

    return {
      prefix,
      serialNumber,
    };
  });
}

function getUTCDateTime(date, time) {
  const localSetupTimeString = new Date(formatBackendDate(date) + " " + time);
  const isoString = localSetupTimeString.toISOString();
  const [dateString, timeString] = isoString.split("T");
  const [hours, minutes, seconds] = timeString.split(":");
  const formattedSeconds = seconds.split(".")[0];
  return {
    utcDate: dateString,
    utcTime: `${hours}:${minutes}:${formattedSeconds}`,
  };
}

function getLocaleTime(isoString) {
  if (isoString) {
    // Parse the string into a Date object
    const date = new Date(isoString);

    // Extract local hours, minutes, and seconds
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  }
}

function getFirstCharUpperCase(inputStr) {
  return capitalize(inputStr[0]);
}

export {
  cn,
  sleep,
  debounce,
  parseBoolean,
  formatNumber,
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
  getInvoiceStatus,
  extractSerialNumber,
  extractPrefixOptions,
  getUTCDateTime,
  getLocaleTime,
  getFirstCharUpperCase,
};
