import { useMemo } from "react";

function usePrefixOptions(data, includeEmptyPrefix = true) {
  return useMemo(() => {
    if (!data) return [];

    // Filter out empty prefixes if includeEmptyPrefix is false
    const filteredPrefixes = includeEmptyPrefix
      ? data
      : data.filter((obj) => obj.prefix !== "");

    // Map the filtered prefixes to the desired format
    return filteredPrefixes.map((obj) => {
      const prefix = obj.prefix === "" ? "None" : obj.prefix;
      const serialNumber = obj.last_number;

      return {
        prefix,
        serialNumber,
      };
    });
  }, [data, includeEmptyPrefix]);
}

export default usePrefixOptions;
