import * as React from "react";
import {
  Combobox as C,
  ComboboxButton,
  ComboboxOption,
  ComboboxOptions,
  ComboboxInput as ComboInput,
  Transition,
} from "@headlessui/react";
import { ChevronDown } from "../icons";
import { cn } from "@/utils";
import { inputVariants } from "./input";

const Combobox = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <C as="div" className={cn("relative", className)} ref={ref} {...props} />
  );
});

Combobox.displayName = "Combobox";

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

const ComboboxContent = React.forwardRef(
  (
<<<<<<< HEAD
    {
      sameAsInputWidth,
      portal = true,
      anchor = "bottom",
      afterLeave,
      className,
      children,
      ...props
    },
=======
    { sameAsInputWidth, portal = true, anchor = "bottom", className, ...props },
>>>>>>> e9cb2fc5ded10205e916fa84544ad03d2cd62dc1
    ref
  ) => (
    <ComboboxOptions
      ref={ref}
      anchor={portal === false ? undefined : anchor}
      portal={portal}
      className={cn(
        "p-2 rounded-4 border bg-background [--anchor-max-height:384px] [--anchor-gap:8px]  scrollbar-thin overflow-y-auto  border-border text-default shadow-5",
        sameAsInputWidth ? "w-[var(--input-width)]" : "min-w-[12rem]",
        portal === false && "absolute mt-2 ",
        className
      )}
      {...props}
<<<<<<< HEAD
    >
      <Transition
        leave="transition ease-in duration-100"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
        afterLeave={afterLeave}
        as="div"
      >
        {children}
      </Transition>
    </ComboboxOptions>
=======
    />
>>>>>>> e9cb2fc5ded10205e916fa84544ad03d2cd62dc1
  )
);

ComboboxContent.displayName = "ComboboxContent";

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
