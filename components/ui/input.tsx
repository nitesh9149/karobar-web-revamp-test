import * as React from "react";
import { cn, debounceMixpanelTracking } from "@/utils";
import { CalendarIcon, SearchIcon } from "../icons";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Calendar } from "./calendar";
import { FormControl } from "./form";
import { ButtonAsInput } from "./button";
import { isBefore } from "date-fns";
import VisuallyHidden from "./visually-hidden";
import { cva, VariantProps } from "class-variance-authority";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";
import { region } from "@/config/region";

const inputVariants = cva(
  "flex items-center hover:border-hover hover:bg-secondary active:border-hover active:bg-secondary w-full rounded-4 border border-border   placeholder:text-default-tertiary text-default disabled:cursor-not-allowed disabled:bg-fill-primary-disabled disabled:placeholder:text-disabled disabled:text-disabled focus:outline-none focus:ring-2 focus:ring-focus focus:ring-offset-soft focus:ring-offset-2 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
  {
    variants: {
      size: {
        normal: "text-16 h-11 px-3 py-2",
        slim: "py-1 h-9 text-14 px-3",
      },
      // TODO: find better alternative which doesnt use important
      error: {
        true: "!bg-surface-error !border-error",
      },
      disabled: {
        true: "!bg-surface-disabled hover:!bg-surface-disabled !text-default pointer-events-none",
      },
      intent: {
        default: "bg-background",
        transparent: "bg-transparent",
      },
    },
    defaultVariants: {
      size: "normal",
      intent: "default",
    },
  },
);

type InputVariantsOptions = VariantProps<typeof inputVariants>;
type InputProps = InputVariantsOptions &
  React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      intent,
      className,
      type = "text",
      size,
      disabled = false,
      error = false,
      placeholder,
      ...props
    },
    ref,
  ) => {
    const { t } = useTranslation();
    return (
      <input
        ref={ref}
        type={type}
        disabled={disabled}
        placeholder={placeholder ? t(placeholder) : undefined}
        className={cn(
          inputVariants({
            error: !!error,
            intent,
            disabled,
            size,
            className,
          }),
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";

type SearchInputProps = Omit<InputProps, "onChange" | "value"> & {
  value: string;
  onValueChange: (val: string) => void;
};

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    { value, onValueChange, className, placeholder = "Search", ...props },
    ref,
  ) => {
    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) =>
      onValueChange(event.target.value);

    return (
      <div className="relative flex-grow flex items-stretch">
        <div className="text-icon-icon pointer-events-none absolute inset-y-0 pl-3 left-0 flex items-center">
          <SearchIcon />
        </div>
        <Input
          ref={ref}
          value={value}
          onChange={handleInputChange}
          className={cn("px-10 w-full", className)}
          placeholder={placeholder}
          {...props}
        />
        {value && (
          <button
            onClick={(event) => {
              event.stopPropagation();
              onValueChange("");
            }}
            className="text-icon-icon outline-none focus:ring-1 focus:ring-focus flex items-center justify-center absolute inset-y-0 right-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              fill="none"
              viewBox="0 0 20 20"
            >
              <mask
                id="mask0_8356_14543"
                style={{ maskType: "alpha" }}
                width="20"
                height="20"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="#D9D9D9" d="M0 0H20V20H0z"></path>
              </mask>
              <g mask="url(#mask0_8356_14543)">
                <path
                  fill="currentColor"
                  d="M10 11.167l-2.417 2.416a.79.79 0 01-.583.23.79.79 0 01-.583-.23.79.79 0 01-.23-.583.79.79 0 01.23-.583L8.833 10 6.417 7.604a.79.79 0 01-.23-.583.79.79 0 01.23-.583.79.79 0 01.583-.23.79.79 0 01.583.23L10 8.854l2.396-2.416a.79.79 0 01.583-.23.79.79 0 01.584.23c.166.166.25.364.25.593 0 .23-.084.42-.25.573L11.146 10l2.416 2.417a.79.79 0 01.23.583.79.79 0 01-.23.583.811.811 0 01-.593.25.745.745 0 01-.573-.25L10 11.167z"
                ></path>
              </g>
            </svg>
            <VisuallyHidden>Clear Search</VisuallyHidden>
          </button>
        )}
      </div>
    );
  },
);

SearchInput.displayName = "SearchInput";

const debouncedTrackSearchTransaction = debounceMixpanelTracking(
  ({ value }) => {
    if (value) {
      mixpanel.trackSearchTransaction();
    }
  },
);

const SearchInputWithTransactionTracking = React.forwardRef<
  HTMLInputElement,
  SearchInputProps
>(({ onValueChange, ...props }, ref) => {
  return (
    <SearchInput
      ref={ref}
      onValueChange={(value) => {
        onValueChange(value);
        debouncedTrackSearchTransaction({ value });
      }}
      {...props}
    />
  );
});

SearchInputWithTransactionTracking.displayName =
  "SearchInputWithTransactionTracking";

const PositiveDecimalInput = React.forwardRef<
  HTMLInputElement,
  Omit<InputWithIconsProps, "onChange" | "value"> & {
    value: string;
    decimalPlace?: number;
    onChange: (v: string) => void;
  }
>(({ value, onChange, decimalPlace = 2, ...props }, ref) => {
  const country = useUserCountry();

  const parts = new Intl.NumberFormat(
    country.intlCodeForNumberFormat,
  ).formatToParts(123.23);

  const decimalSeparator = parts.find((part) => {
    if (part.type === "decimal") {
      return part.value;
    }
  })!.value;

  const regex = new RegExp(`[^\\d\\${decimalSeparator}]`, "g");

  const [localeValue, setLocaleValue] = React.useState(() => {
    return String(value).replace(".", decimalSeparator);
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value;

    input = input.replace(regex, "");

    const parts = input.split(decimalSeparator);

    let output = "";

    if (parts[0].length > country.amountLength) {
      parts[0] = parts[0].substring(0, country.amountLength);
    }

    if (parts.length > 1 && parts[1].length > decimalPlace) {
      parts[1] = parts[1].substring(0, decimalPlace);
    }

    output =
      parts.length > 1 ? parts[0] + decimalSeparator + parts[1] : parts[0];

    setLocaleValue(output);
    onChange(output.replace(decimalSeparator, "."));
  };

  // TODO: This is not a good approach, Refactor when you have time
  React.useEffect(() => {
    const newLocaleValue = String(value).replace(".", decimalSeparator);
    console.log({ newLocaleValue });
    setLocaleValue(newLocaleValue);
  }, [decimalSeparator, value]);

  console.log({ localeValue, value });

  return (
    <InputwithIcons
      ref={ref}
      {...props}
      value={localeValue}
      onChange={handleChange}
    />
  );
});

PositiveDecimalInput.displayName = "PositiveDecimalInput";

const PositiveDecimalInputForDecimal = React.forwardRef<
  HTMLInputElement,
  Omit<InputWithIconsProps, "onChange"> & {
    onChange: (v: string) => void;
    decimalPlace?: number;
  }
>(({ onChange, decimalPlace = 2, ...props }, ref) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let text = e.target.value;
    // Remove any non-digit or non-decimal characters, except the first decimal point
    text = text.replace(decimalPlace === 0 ? /[^\d]/g : /[^\d.]/g, "");

    // Extract the part before and after the decimal point
    const parts = text.split(".");

    if (parts.length > 2) {
      // If there's more than one dot, keep only the first part and the first dot
      text = parts[0] + "." + parts[1];
    }

    // Ensure at most 8 digits before the decimal point
    if (parts[0].length > 8) {
      parts[0] = parts[0].substring(0, 8);
    }

    // Ensure exact decimalPlace after the decimal point
    if (parts.length > 1 && parts[1].length > decimalPlace) {
      parts[1] = parts[1].substring(0, decimalPlace);
    }
    text = parts.length > 1 ? parts[0] + "." + parts[1] : parts[0];
    Number.isNaN(Number(text)) ? "" : onChange(text);
  };

  return <InputwithIcons ref={ref} {...props} onChange={handleChange} />;
});
PositiveDecimalInputForDecimal.displayName = "PositiveDecimalInputForDecimal";

const PhoneNumberInput = React.forwardRef<
  HTMLInputElement,
  Omit<InputWithIconsProps, "onChange"> & { onChange: (v: string) => void }
>(({ onChange, maxLength, ...props }, ref) => {
  const country = useUserCountry();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let text = e.target.value;
    // only accepts plus, dash and numbers and removes any other characters
    text = text.replace(/[^\d+\-\s]/g, "");
    onChange(text);
  };

  return (
    <InputwithIcons
      ref={ref}
      {...props}
      onChange={handleChange}
      maxLength={
        country?.phoneNumberLength ||
        region.defaultCountry.phoneNumberLength ||
        maxLength
      }
    />
  );
});

PhoneNumberInput.displayName = "PhoneNumberInput";

type InputWithIconsProps = InputVariantsOptions &
  React.InputHTMLAttributes<HTMLInputElement> & {
    startIcon?: React.ReactNode;
    endIcon?: React.ReactNode;
    startIconClassName?: string;
    endIconClassName?: string;
    containerClassName?: string;
    error?: boolean;
  };

const InputwithIcons = React.forwardRef<HTMLInputElement, InputWithIconsProps>(
  (
    {
      className,
      startIcon,
      endIcon,
      size,
      startIconClassName,
      endIconClassName,
      intent,
      placeholder = "",
      containerClassName = "",
      error = false,
      ...props
    },
    ref,
  ) => {
    return (
      <div className={cn("relative w-full", containerClassName)}>
        {startIcon && (
          <span
            aria-hidden
            className={cn(
              "text-16 py-2 text-icon-icon hover:text-icon-hover pointer-events-none absolute inset-y-0 ps-3 flex items-center",
              error && "text-icon-error",
              typeof startIcon === "string" && "text-default",
              startIconClassName,
            )}
          >
            {startIcon}
          </span>
        )}
        <Input
          ref={ref}
          size={size}
          intent={intent}
          className={cn(
            "w-full",
            startIcon && "pl-10",
            endIcon && "pr-10",
            className,
          )}
          error={error}
          placeholder={placeholder}
          {...props}
        />
        {endIcon && (
          <span
            aria-hidden
            className={cn(
              "text-14 py-2 text-icon-icon hover:text-icon-hover pointer-events-none absolute inset-y-0 end-0 pe-3 flex items-center",
              error && "text-icon-error",
              endIconClassName,
            )}
          >
            {endIcon}
          </span>
        )}
      </div>
    );
  },
);

InputwithIcons.displayName = "InputwithIcons";

type DatePickerProps = {
  placeholder?: string;
  date?: Date;
  disabled?: boolean;
  setDate?: (date: Date) => void;
  prevDateDisabled?: boolean;
};

const DatePicker = React.forwardRef<
  React.ElementRef<typeof ButtonAsInput>,
  DatePickerProps
>(
  (
    {
      placeholder = "Pick a date",
      date,
      disabled,
      setDate,
      prevDateDisabled = false,
    },
    ref,
  ) => {
    const dateFormatter = useDateFormatter();
    const [open, setOpen] = React.useState(false);
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <FormControl>
          <PopoverTrigger asChild>
            <ButtonAsInput
              ref={ref}
              intent="transparent"
              disabled={disabled}
              displayValue={date}
              iconEnd={<CalendarIcon />}
              className={cn(
                "justify-between font-normal h-11 text-16",
                !date && "text-default-tertiary",
              )}
            >
              {(date && dateFormatter(date)) || placeholder}
            </ButtonAsInput>
          </PopoverTrigger>
        </FormControl>

        <PopoverContent className="w-auto p-0" sideOffset={1}>
          <Calendar
            initialFocus
            defaultMonth={date}
            mode="single"
            selected={date}
            onSelect={(dateValue) => {
              const nextDate = dateValue ?? date;
              setOpen(false);

              const currentDateAndTime = new Date();
              const dateWithTimeAttached = new Date(
                nextDate.getFullYear(),
                nextDate.getMonth(),
                nextDate.getDate(),
                currentDateAndTime.getHours(),
                currentDateAndTime.getMinutes(),
                currentDateAndTime.getSeconds(),
                currentDateAndTime.getMilliseconds(),
              );

              setDate(dateWithTimeAttached);
            }}
            disabled={
              prevDateDisabled
                ? (date) => {
                    return isBefore(
                      date,
                      new Date(new Date().setHours(0, 0, 0, 0)),
                    );
                  }
                : false
            }
          />
        </PopoverContent>
      </Popover>
    );
  },
);

DatePicker.displayName = "DatePicker";

type TimePickerProps = InputVariantsOptions &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">;

const TimePicker = React.forwardRef<HTMLInputElement, TimePickerProps>(
  ({ intent, className, size, error = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type="time"
        className={cn(
          inputVariants({
            error: !!error,
            intent,
            size,
            className,
          }),
        )}
        {...props}
      />
    );
  },
);

TimePicker.displayName = "TimePicker";

const PanNumberInput = React.forwardRef<
  HTMLInputElement,
  Omit<InputWithIconsProps, "onChange" | "min"> & {
    onChange: (v: string) => void;
  }
>(({ onChange, ...rest }, ref) => {
  const country = useUserCountry();

  return (
    <InputwithIcons
      min="0"
      ref={ref}
      type="number"
      onChange={(e) =>
        onChange(e.target.value.slice(0, country.panNumberLength))
      }
      maxLength={country.panNumberLength}
      {...rest}
    />
  );
});

PanNumberInput.displayName = "PanNumberInput";

export type { InputVariantsOptions };
export {
  Input,
  SearchInput,
  SearchInputWithTransactionTracking,
  InputwithIcons,
  DatePicker,
  inputVariants,
  TimePicker,
  PositiveDecimalInput,
  PhoneNumberInput,
  PanNumberInput,
  PositiveDecimalInputForDecimal,
};
