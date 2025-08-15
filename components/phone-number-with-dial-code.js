import { cn } from "@/utils";
import { forwardRef } from "react";
import { PhoneNumberInput } from "./ui/input";
import { useUserCountry } from "@/hooks/use-user-country";
import Image from "next/image";

function DialCodePreview() {
  const country = useUserCountry();
  return (
    <div className="flex items-center gap-x-2 text-default text-16 font-normal">
      <figure className="relative w-4 h-3 flex items-center">
        <Image
          fill
          className="object-contain"
          alt={`${country.name} Flag`}
          src={country.flag}
        />
      </figure>
      <span>{country.phoneNumberCode}</span>
    </div>
  );
}

const PhoneNumberWithDialCode = forwardRef(
  ({ startIconClassName, className, ...props }, ref) => {
    return (
      <PhoneNumberInput
        ref={ref}
        startIcon={<DialCodePreview />}
        startIconClassName={cn("pointer-events-none", startIconClassName)}
        className={cn("pl-[87px]", className)}
        {...props}
      />
    );
  },
);

PhoneNumberWithDialCode.displayName = "PhoneNumberWithDialCode";

export { PhoneNumberWithDialCode };
