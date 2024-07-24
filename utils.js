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

function incrementSerialNumber(prevSerialNumber) {
  if (!prevSerialNumber) return "1";
  const serialNumber = prevSerialNumber?.split("-");
  // If there is only one part, meaning no "-", just increment the number
  if (serialNumber.length === 1) {
    const number = parseInt(serialNumber[0]);
    let incrementedNumber = (number + 1).toString();
    // Pad the incremented value with leading zeros to match the original length
    while (incrementedNumber.length < serialNumber[0].length) {
      incrementedNumber = "0" + incrementedNumber;
    }
    return incrementedNumber;
  } else {
    // If there is a "-", increment the number after the "-"
    const number = parseInt(serialNumber[1]);
    let incrementedNumber = (number + 1).toString();
    // Pad the incremented value with leading zeros to match the original length
    while (incrementedNumber.length < serialNumber[1].length) {
      incrementedNumber = "0" + incrementedNumber;
    }
    serialNumber[1] = incrementedNumber;
    return serialNumber.join("-");
  }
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
  incrementSerialNumber,
  getUTCDateTime,
  getLocaleTime,
  getFirstCharUpperCase,
};
