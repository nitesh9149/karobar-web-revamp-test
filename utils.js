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

export function cn(...input) {
  return customTwMerge(clsx(input));
}

export function parseBoolean(string) {
  return string === "true" ? true : string === "false" ? false : null;
}

export function sleep(delay = 1000) {
  return new Promise((resolve) => setTimeout(resolve, delay));
}

export function formatNumber(number) {
  return new Intl.NumberFormat().format(number);
}

export function formatDate(date, format = "yyyy MMM dd") {
  return fd(date, format);
}

export async function writeToClipboard(text) {
  navigator.clipboard.writeText(text);
}

export function getYoutubeIdFromEmbedLink(url) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

export function capitalize(word) {
  return word[0].toUpperCase() + word.substring(1);
}

export function findLabelByValue(options, value) {
  return options.find((option) => option.value === value)?.label;
}

export const isBrowser = typeof window !== "undefined";

export function scrollTo(position, scrollRef, scrollAmount) {
  const element = scrollRef.current;
  const scrollLeft = element.scrollLeft;
  const direction = position == "left" ? -1 : 1;
  element.scrollTo({
    top: 0,
    left: scrollLeft + direction * scrollAmount,
    behavior: "smooth",
  });
}

export function getFirstLetterOfEveryWord(inputString) {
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
  if (text) {
    navigator.clipboard.writeText(`${text}`);
  }
}
