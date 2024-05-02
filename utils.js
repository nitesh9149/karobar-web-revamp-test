import clsx from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { formatDate as fd } from "date-fns/format";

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

function formatNumber(number) {
  return new Intl.NumberFormat().format(number);
}

function formatDate(date, format = "yyyy MMM dd") {
  return fd(date, format);
}

async function writeToClipboard(text) {
  navigator.clipboard.writeText(text);
}

function getYoutubeIdFromEmbedLink(url) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

function capitalize(word) {
  return word[0].toUpperCase() + word.substring(1);
}

function findLabelByValue(options, value) {
  return options.find((option) => option.value === value)?.label;
}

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
<<<<<<< HEAD
export function getFormattedDate(dateString) {
  let date = new Date(dateString);
  if (!(date instanceof Date)) {
    throw new Error('Invalid "date" argument. You must pass a date instance');
  }
  const year = date.getFullYear();
  const month = date.toLocaleString("default", { month: "long" });
  const day = String(date.getDate()).padStart(2, "0");
  return `${year} ${month} ${day}`;
}
export function copyText(text) {
=======

function copyText(text) {
>>>>>>> a9b297798c8d0d7bd06beb788a1fc16e87e1b472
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

export {
  cn,
  sleep,
  parseBoolean,
  formatNumber,
  formatDate,
  writeToClipboard,
  getYoutubeIdFromEmbedLink,
  capitalize,
  findLabelByValue,
  isBrowser,
  scrollTo,
  getFirstLetterOfEveryWord,
  copyText,
  snakeToCamelCase,
};
