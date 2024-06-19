import * as React from "react";
import { cn } from "@/utils";
import { CalendarIcon, SearchIcon, ChevronDown } from "../icons";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
import { Calendar } from "./calendar";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "./select";
import { FormControl } from "./form";
import Image from "next/image";
import { Button, buttonVariants } from "./button";
import { formatDate } from "date-fns";
import * as SelectPrimitive from "@radix-ui/react-select";
import VisuallyHidden from "./visually-hidden";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { useDropzone } from "react-dropzone";
import { cva } from "class-variance-authority";

const inputVariants = cva(
  "flex items-center hover:border-hover hover:bg-secondary active:border-hover active:bg-secondary w-full rounded-4 border border-border   placeholder:text-default-tertiary text-default disabled:cursor-not-allowed disabled:bg-fill-primary-disabled disabled:placeholder:text-disabled disabled:text-disabled focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-soft focus-visible:ring-offset-2",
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
      readOnly: {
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
  }
);

const Input = React.forwardRef(
  (
    {
      intent,
      className,
      type = "text",
      size,
      readOnly = false,
      error = false,
      ...props
    },
    ref
  ) => {
    return (
      <input
        readOnly={readOnly}
        type={type}
        className={cn(
          inputVariants({
            error: !!error,
            readOnly,
            intent,
            size,
            className,
          })
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";

const SearchInput = React.forwardRef(function SearchInput(
  {
    value,
    onValueChange,
    className,
    isLoading = false,
    placeholder = "Search",
    ...props
  },
  ref
) {
  const handleInputChange = (event) => onValueChange(event.target.value);

  return (
    <div className="relative flex-grow flex items-stretch">
      <div className="text-icon-icon pointer-events-none absolute inset-y-0 pl-3 left-0 flex items-center">
        {isLoading ? ".." : <SearchIcon />}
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
          className="text-icon-icon outline-none focus-visible:ring-1 focus-visible:ring-focus flex items-center justify-center absolute inset-y-0 right-2"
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
});

const DecimalInput = React.forwardRef(
  ({ value, onChange, prefix, suffix, error, ...props }, ref) => {
    const handleChange = (e) => {
      let text = e.target.value;
      // Remove any non-digit or non-decimal characters, except the first decimal point
      text = text.replace(/[^\d.]/g, "");
      // Ensure no more than one decimal point
      const parts = text.split(".");
      if (parts.length > 2) {
        text = parts[0] + "." + parts.slice(1).join("");
      }
      // Limit decimal places to two
      if (parts.length === 2 && parts[1].length > 2) {
        text = `${parts[0]}.${parts[1].slice(0, 2)}`;
      }
      onChange(text);
    };

    return (
      <div className="relative w-full">
        {prefix && (
          <span
            aria-hidden
            className={cn(
              "text-16 py-2 pointer-events-none absolute inset-y-0 ps-3 flex items-center",
              error && "text-icon-error"
            )}
          >
            {prefix}
          </span>
        )}
        <Input
          ref={ref}
          error={error}
          onChange={handleChange}
          value={value}
          className={cn("w-full", prefix && "pl-10", suffix && "pr-10")}
          {...props}
        />
        {suffix && (
          <span
            aria-hidden
            className={cn(
              "text-16 py-2 pointer-events-none absolute inset-y-0 ps-3 flex items-center",
              error && "text-icon-error"
            )}
          >
            {suffix}
          </span>
        )}
      </div>
    );
  }
);

DecimalInput.displayName = "DecimalInput";

const InputwithIcons = React.forwardRef(
  (
    {
      className,
      startIcon,
      endIcon,
      startIconClassName,
      endIconClassName,
      intent,
      placeholder = "",
      error,
      onChange,
      isDecimalType = false,
      ...props
    },
    ref
  ) => {
    const handleChange = (e) => {
      let text = e.target.value;
      // Remove any non-digit or non-decimal characters, except the first decimal point
      text = value?.replace(/[^\d.]/g, "");
      // Ensure no more than one decimal point
      const parts = text.split(".");
      if (parts.length > 2) {
        text = parts[0] + "." + parts.slice(1).join("");
      }
      // Limit decimal places to two
      if (parts.length === 2 && parts[1].length > 2) {
        text = `${parts[0]}.${parts[1].slice(0, 2)}`;
      }
      onChange(text);
    };

    return (
      <div className="relative w-full">
        {startIcon && (
          <span
            aria-hidden
            className={cn(
              "text-16 py-2 text-icon-icon hover:text-icon-hover pointer-events-none absolute inset-y-0 ps-3 flex items-center",
              error && "text-icon-error",
              startIconClassName
            )}
          >
            {startIcon}
          </span>
        )}
        <Input
          ref={ref}
          intent={intent}
          className={cn(
            "w-full",
            startIcon && "pl-10",
            endIcon && "pr-10",
            className
          )}
          error={error}
          onChange={(value) => {
            isDecimalType ? handleChange(value) : onChange(value);
            // const text = e.target.value;
            // isDecimalType ? handleChange(text) : onChange(text);
          }}
          placeholder={placeholder}
          {...props}
        />
        {endIcon && (
          <span
            aria-hidden
            className={cn(
              "text-16 py-2 text-icon-icon hover:text-icon-hover pointer-events-none absolute inset-y-0 end-0 pe-3 flex items-center",
              error && "text-icon-error",
              endIconClassName
            )}
          >
            {endIcon}
          </span>
        )}
      </div>
    );
  }
);

InputwithIcons.displayName = "InputwithIcons";

const InputwithDropdown = React.forwardRef(
  (
    {
      className,
      startIcon,
      value,
      onChange,
      selectValue,
      onSelectChange,
      options,
      selectClassName,
      placeholder = "",
      error,
      ...props
    },
    ref
  ) => {
    return (
      <div className="relative w-full">
        {startIcon && (
          <span
            aria-hidden
            className={cn(
              "text-16 text-icon-icon hover:text-icon-hover pointer-events-none absolute inset-y-0 ps-3 flex items-center",
              error && "text-icon-error"
            )}
          >
            {startIcon}
          </span>
        )}
        <FormControl>
          <Input
            ref={ref}
            className={cn("w-full pr-10", startIcon && "pl-10", className)}
            error={error}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            {...props}
          />
        </FormControl>
        <Select
          onValueChange={onSelectChange}
          value={selectValue}
          className="relative"
        >
          <SelectPrimitive.Trigger
            className={cn(
              "absolute inset-y-1 end-1 bg-surface flex items-center justify-start gap-1 px-3 py-2 border border-border hover:bg-secondary text-default text-14 rounded-3 outline-none ring-offset-2 ring-offset-soft focus-visible:ring-2 focus-visible:ring-focus",
              selectClassName
            )}
          >
            <SelectValue />
            <SelectPrimitive.Icon>
              <ChevronDown />
            </SelectPrimitive.Icon>
          </SelectPrimitive.Trigger>

          <SelectContent align="end">
            {options?.map(({ label, value }) => (
              <SelectItemWithItemText key={value} value={value}>
                {label}
              </SelectItemWithItemText>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }
);

InputwithDropdown.displayName = "InputwithDropdown";

const ImageUpload = ({
  className,
  value,
  onChange,
  placeholder = "Choose File",
  placeholderSource = "/img/avatar.png",
}) => {
  const onDrop = React.useCallback(
    (acceptedFiles) => {
      const file = acceptedFiles[0];
      const uploadedFile = Object.assign(file, {
        key: `${file.name}-${Date.now()}`,
        preview: URL.createObjectURL(file),
      });
      onChange(uploadedFile);
    },
    [onChange]
  );

  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      "image/*": [".jpeg", ".jpg", ".png"],
    },
    multiple: false,
    maxSize: 1024 * 1024 * 5,
    maxFiles: 1,
    onDrop,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "w-[110px] flex flex-col items-center gap-3 rounded-4 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-focus focus-visible:ring-offset-soft outline-none",
        className
      )}
    >
      <input {...getInputProps()} />
      <figure className="relative w-full aspect-square rounded-4 overflow-hidden">
        <Image
          src={
            typeof value === "string" && value !== ""
              ? value
              : value?.preview || placeholderSource
          }
          alt={`preview of ${value?.name}`}
          fill
          onLoad={() => {
            URL.revokeObjectURL(value?.preview);
          }}
          className="object-cover"
        />
      </figure>
      <span
        className={cn(
          buttonVariants({ intent: "outline", size: "2" }),
          "cursor-pointer w-full px-0"
        )}
      >
        {placeholder}
      </span>
    </div>
  );
};

const SelectInput = React.forwardRef(
  (
    {
      className,
      icon,
      placeholder = "Select Value",
      options = [],
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    // This will be removed in future. So don't use it
    return null;
    return (
      <Select ref={ref} onValueChange={onChange} value={value}>
        <FormControl>
          <SelectTrigger
            intent="outline"
            size="2"
            ref={ref}
            className={cn(icon && "pl-10", className)}
            {...props}
          >
            {icon && (
              <span
                aria-hidden
                className={cn(
                  "text-icon-icon hover:text-icon-hover absolute inset-y-0 left-0 pl-3 flex items-center"
                )}
              >
                {icon}
              </span>
            )}
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
        </FormControl>
        <SelectContent sameAsTriggerWidth>
          {options?.map(({ label, value }) => (
            <SelectItemWithItemText key={value} value={value}>
              {label}
            </SelectItemWithItemText>
          ))}
        </SelectContent>
      </Select>
    );
  }
);

SelectInput.displayName = "SelectInput";

const DatePicker = React.forwardRef(
  (
    {
      placeholder = "Pick a date",
      readOnly,
      format = "yyyy-MM-dd",
      date,
      setDate,
    },
    ref
  ) => {
    return (
      <Popover>
        <FormControl>
          <PopoverTrigger asChild>
            <Button
              iconEnd={CalendarIcon}
              intent="outline"
              readOnly={readOnly}
              size="2"
              ref={ref}
              className={cn(
                "justify-between font-normal h-11 text-16",
                !date && "text-default-tertiary"
              )}
            >
              {(date && formatDate(date, format)) || placeholder}
            </Button>
          </PopoverTrigger>
        </FormControl>
        <PopoverContent className="w-auto p-0" sideOffset="1">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            initialFocus
          />
        </PopoverContent>
      </Popover>
    );
  }
);

DatePicker.displayName = "DatePicker";

const InputWithSelect = React.forwardRef(({ children, ...props }, ref) => {
  return (
    <Slot>
      <div className="relative">
        <Slottable>
          <Input ref={ref} {...props} />
        </Slottable>
        <div className="flex p-1 pl-0 items-center justify-center absolute right-0 top-0 inset-y-0">
          {children}
        </div>
      </div>
    </Slot>
  );
});

InputWithSelect.displayName = "InputWithSelect";

const TimePicker = React.forwardRef(
  (
    { intent, className, size, readOnly = false, error = false, ...props },
    ref
  ) => {
    return (
      <input
        readOnly={readOnly}
        type="time"
        className={cn(
          inputVariants({
            error: !!error,
            readOnly,
            intent,
            size,
            className,
          })
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

TimePicker.displayName = "TimePicker";

export {
  Input,
  SearchInput,
  InputwithIcons,
  DatePicker,
  ImageUpload,
  SelectInput,
  InputwithDropdown,
  InputWithSelect,
  inputVariants,
  TimePicker,
  DecimalInput,
};
