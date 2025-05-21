import { LAST_USED_PREFIX_KEY } from "@/data/constants";
import { useBusinessStore } from "@/stores/business";
import { extractSerialNumber } from "@/utils";
import { useEffect, useState } from "react";
import { useShallow } from "zustand/react/shallow";

export const useIncrementSerialNumber = ({
  data,
  type,
  isEditMode = false,
}: any) => {
  const { enableTransactionPrefixes } = useBusinessStore(
    useShallow((state) => ({
      enableTransactionPrefixes:
        state.settings.transactionSettings.enableTransactionPrefixes,
    })),
  );

  const [latestPrefix, setLatestPrefix] = useState(null);

  useEffect(() => {
    //if prefixes not enabled, no need to check
    if (enableTransactionPrefixes && !isEditMode) {
      const latestLocalPrefix = JSON.parse(
        localStorage.getItem(LAST_USED_PREFIX_KEY),
      );
      setLatestPrefix(latestLocalPrefix);
    }
  }, [enableTransactionPrefixes, isEditMode, data]);

  // no need to increment in editmode
  if (isEditMode) return "";

  let prevSerialNumbers;
  //if data in in string, convert it to object
  if (typeof data === "string") {
    prevSerialNumbers = extractSerialNumber(data);
  } else {
    prevSerialNumbers = type ? data?.[type] || "" : data;
  }

  if (!prevSerialNumbers) return { prefix: "None", serialNumber: 1 };

  // if not enabled in settings, return by incrementing the empty prefix
  if (!enableTransactionPrefixes)
    return {
      prefix: "None",
      serialNumber: Number(prevSerialNumbers?.[0]?.last_number ?? 0) + 1,
    };

  const findLatestPrefix = Array.isArray(prevSerialNumbers)
    ? enableTransactionPrefixes
      ? prevSerialNumbers?.find((serial) => {
          const prefix = serial?.prefix === "" ? "None" : serial.prefix;
          return prefix === latestPrefix?.[type];
        }) || prevSerialNumbers[0]
      : prevSerialNumbers?.[0]
    : prevSerialNumbers;

  const incrementedSerialNumber = {
    prefix: findLatestPrefix?.prefix || "None",
    serialNumber:
      Number(findLatestPrefix?.serialNumber || findLatestPrefix?.last_number) +
      1,
  };

  return incrementedSerialNumber;
};
