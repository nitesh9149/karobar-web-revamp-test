import * as React from "react";
import {
  Combobox as C,
  ComboboxButton,
  ComboboxOption,
  ComboboxOptionProps,
  ComboboxOptions,
  ComboboxInput as ComboInput,
  Transition,
} from "@headlessui/react";
import { cn } from "@/utils";
import { inputVariants } from "./input";
import { useTranslation } from "@/lib/next-i18next";

const Combobox = React.forwardRef<any, any>(({ className, ...props }, ref) => {
  return (
    <C as="div" className={cn("relative", className)} ref={ref} {...props} />
  );
});

Combobox.displayName = "Combobox";

const ComboboxInput = React.forwardRef<any, any>(
  (
    {
      size,
      error,
      disabled,
      intent,
      isCreating,
      className,
      isIconDisplay = true,
      isInvoiceInput,
      ...props
    },
    ref,
  ) => {
    return (
      <div className={cn("relative", isInvoiceInput && "h-full")}>
        <ComboInput
          ref={ref}
          autoComplete="off"
          className={
            isInvoiceInput
              ? cn(
                  "p-3 w-full h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 focus:ring-inset [&amp;::-webkit-outer-spin-button]:appearance-none [&amp;::-webkit-inner-spin-button]:appearance-none",
                  className,
                )
              : cn(
                  inputVariants({
                    size,
                    disabled,
                    error: !!error,
                    intent,
                    className,
                  }),
                )
          }
          {...props}
        />

        {isIconDisplay && (
          <ComboboxButton
            className={cn(
              "absolute inset-y-0 right-3 text-icon-icon hover:text-icon-hover group-disabled:text-icon-disabled",
              isCreating && "animate-spin",
            )}
          >
            {isCreating ? (
              <svg
                aria-hidden
                focusable={false}
                xmlns="http://www.w3.org/2000/svg"
                width="19"
                height="19"
                fill="none"
                viewBox="0 0 19 19"
              >
                <path
                  fill="#65636D"
                  fillRule="evenodd"
                  d="M8.698.96a1.25 1.25 0 01-.83 1.561 6.75 6.75 0 108.457 8.335 1.25 1.25 0 012.4.696 9.249 9.249 0 01-17.783-.056A9.25 9.25 0 017.137.13a1.25 1.25 0 011.561.83z"
                  clipRule="evenodd"
                ></path>
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M3.3442 6.56859C3.54566 6.3537 3.88317 6.34282 4.09805 6.54427L7.99995 10.2023L11.9018 6.54427C12.1168 6.34282 12.4542 6.3537 12.6557 6.56859C12.8571 6.78348 12.8462 7.121 12.6314 7.32245L8.36472 11.3225C8.15957 11.5148 7.84034 11.5148 7.63518 11.3225L3.36852 7.32245C3.15363 7.121 3.14275 6.78348 3.3442 6.56859Z"
                  fill="currentcolor"
                />
              </svg>
            )}
          </ComboboxButton>
        )}
      </div>
    );
  },
);

ComboboxInput.displayName = "ComboboxInput";

const ComboboxContent = React.forwardRef<any, any>(
  (
    {
      sameAsInputWidth,
      portal = true,
      anchor = "bottom",
      afterLeave,
      className,
      children,
      ...props
    },
    ref,
  ) => (
    <Transition
      as={React.Fragment}
      afterLeave={afterLeave}
      leaveFrom="opacity-100"
      leaveTo="opacity-0"
      leave="transition ease-in duration-100"
    >
      <ComboboxOptions
        ref={ref}
        anchor={portal === false ? undefined : anchor}
        portal={portal}
        className={cn(
          "z-10 p-2 rounded-4 border bg-background [--anchor-max-height:200px] [--anchor-gap:8px]  scrollbar-thin overflow-y-auto  border-border text-default shadow-5",
          sameAsInputWidth ? "w-[var(--input-width)]" : "min-w-[12rem]",
          portal === false && "absolute mt-2 ",
          className,
        )}
        {...props}
      >
        {children}
      </ComboboxOptions>
    </Transition>
  ),
);

ComboboxContent.displayName = "ComboboxContent";

const ComboboxItem = ({ className, ...props }: ComboboxOptionProps) => (
  <ComboboxOption
    className={cn(
      "relative text-14 flex w-full rounded-3 select-none items-center px-1.5 py-2 text-default outline-none data-[selected]:font-medium data-[focus]:bg-tertiary  ",
      className,
    )}
    {...props}
  />
);

const ComboboxEmpty = ({
  className,
  text,
}: {
  className?: string;
  text?: string;
}) => {
  const { t } = useTranslation();
  return (
    <div
      className={cn(
        "grid place-content-center text-14 py-4 px-1.5 text-default",
        className,
      )}
    >
      {t(text ?? "noResultsFound")}
    </div>
  );
};

const ComboboxLoader = ({ className }: { className?: string }) => (
  <div className={cn("grid place-content-center py-4", className)}>
    <span className="animate-spin">
      <svg
        aria-hidden
        focusable={false}
        xmlns="http://www.w3.org/2000/svg"
        width="19"
        height="19"
        fill="none"
        viewBox="0 0 19 19"
      >
        <path
          fill="#65636D"
          fillRule="evenodd"
          d="M8.698.96a1.25 1.25 0 01-.83 1.561 6.75 6.75 0 108.457 8.335 1.25 1.25 0 012.4.696 9.249 9.249 0 01-17.783-.056A9.25 9.25 0 017.137.13a1.25 1.25 0 011.561.83z"
          clipRule="evenodd"
        ></path>
      </svg>
    </span>
  </div>
);

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxItem,
  ComboboxEmpty,
  ComboboxLoader,
};
