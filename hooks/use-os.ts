import { useEffect, useState } from "react";

export type OS =
  | "undetermined"
  | "macos"
  | "ios"
  | "windows"
  | "android"
  | "linux";

function isMacOS(userAgent: string) {
  const macosPattern = /(Macintosh)|(MacIntel)|(MacPPC)|(Mac68K)/i;

  return macosPattern.test(userAgent);
}

function isIOS(userAgent: string) {
  const iosPattern = /(iPhone)|(iPad)|(iPod)/i;

  return iosPattern.test(userAgent);
}

function isWindows(userAgent: string) {
  const windowsPattern = /(Win32)|(Win64)|(Windows)|(WinCE)/i;

  return windowsPattern.test(userAgent);
}

function isAndroid(userAgent: string) {
  const androidPattern = /Android/i;

  return androidPattern.test(userAgent);
}

function isLinux(userAgent: string) {
  const linuxPattern = /Linux/i;

  return linuxPattern.test(userAgent);
}

function getOS(): OS {
  if (typeof window === "undefined") {
    return "undetermined";
  }

  const { userAgent } = window.navigator;

  if (isIOS(userAgent) || (isMacOS(userAgent) && "ontouchend" in document)) {
    return "ios";
  }
  if (isMacOS(userAgent)) {
    return "macos";
  }
  if (isWindows(userAgent)) {
    return "windows";
  }
  if (isAndroid(userAgent)) {
    return "android";
  }
  if (isLinux(userAgent)) {
    return "linux";
  }

  return "undetermined";
}

function useOs() {
  const [value, setValue] = useState<OS>("undetermined");

  useEffect(() => {
    setValue(getOS);
  }, []);

  return value;
}

export { useOs, getOS, isAndroid, isIOS };
