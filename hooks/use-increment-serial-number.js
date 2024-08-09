import { useFeatureSetting } from "@/context/feature-setting";
import { LAST_USED_PREFIX_KEY } from "@/data/constants";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { useEffect, useState } from "react";
import { useShallow } from "zustand/react/shallow";

export const useIncrementSerialNumber = (data, type) => {
  const { enableTransactionPrefixes } = useFeatureSetting(
    useShallow((state) => ({
      enableTransactionPrefixes:
        state.transactionSettings.enableTransactionPrefixes,
    }))
  );

  const [latestPrefix, setLatestPrefix] = useState(null);

  useEffect(() => {
    //if prefixes not enabled, no need to check
    if (enableTransactionPrefixes) {
      const latestLocalPrefix = JSON.parse(
        localStorage.getItem(LAST_USED_PREFIX_KEY)
      );
      setLatestPrefix(latestLocalPrefix);
    }
  }, [enableTransactionPrefixes, data]);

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
        })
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
