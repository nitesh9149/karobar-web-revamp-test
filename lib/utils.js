import clsx from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...input) {
  return twMerge(clsx(input));
}

export function parseBoolean(string) {
  return string === "true" ? true : string === "false" ? false : null;
}

export function sleep(delay = 1000) {
  return new Promise((resolve) => setTimeout(resolve, delay));
}
