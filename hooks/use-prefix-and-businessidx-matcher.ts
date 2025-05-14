import { useBusinessStore } from "@/stores/business";
import { extractSerialNumber } from "@/utils";
import { useShallow } from "zustand/react/shallow";

export function usePrefixAndBusinessIdxMatcher() {
  const { business } = useBusinessStore(
    useShallow((state) => ({
      business: state.business,
    })),
  );

  return (number: number) => {
    const serialnum = extractSerialNumber(number);
    if (serialnum && serialnum.prefix === business.idx.slice(0, 4)) {
      return serialnum.serialNumber;
    } else {
      return number;
    }
  };
}
