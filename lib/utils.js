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

export function capitalize(word) {
  return word[0].toUpperCase() + word.substring(1);
}
