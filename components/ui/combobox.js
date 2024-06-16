import * as React from "react";
import {
  Combobox,
  ComboboxButton,
  ComboboxOption,
  ComboboxOptions,
  ComboboxInput as ComboInput,
} from "@headlessui/react";
import { ChevronDown } from "../icons";
import { cn } from "@/utils";
import { inputVariants } from "./input";

const ComboboxInput = React.forwardRef(
  ({ size, error, readOnly, intent, className, ...props }, ref) => {
    return (
      <div className="relative">
        <ComboInput
          readOnly={readOnly}
          ref={ref}
          autoComplete="off"
          className={cn(
            inputVariants({
              size,
              error: !!error,
              readOnly,
              intent,
              className,
            })
          )}
          {...props}
        />
        <ComboboxButton className="absolute inset-y-0 right-2.5">
          <ChevronDown />
        </ComboboxButton>
      </div>
    );
  }
);

ComboboxInput.displayName = "ComboboxInput";

const ComboboxContent = ({
  sameAsInputWidth,
  anchor = "bottom start",
  className,
  ...props
}) => (
  <ComboboxOptions
    anchor={anchor}
    className={cn(
      "p-2 rounded-4 border  bg-background [--anchor-max-height:384px] [--anchor-gap:8px]  scrollbar-thin overflow-y-auto  border-border text-default shadow-5",
      sameAsInputWidth ? "w-[var(--input-width)]" : "min-w-[12rem]",
      className
    )}
    {...props}
  />
);

const ComboboxItem = ({ className, ...props }) => (
  <ComboboxOption
    className={cn(
      "relative text-14 flex w-full rounded-3 select-none items-center px-1.5 py-2 text-default outline-none data-[selected]:font-medium data-[focus]:bg-tertiary  ",
      className
    )}
    {...props}
  />
);

export { Combobox, ComboboxInput, ComboboxContent, ComboboxItem };
