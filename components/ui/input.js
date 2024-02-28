import * as React from "react";
import { cn } from "@/lib/utils";
import { CalendarIcon, CrossIcon, SearchIcon, ChevronDown } from "../icons";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
import { Calendar } from "./calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { FormControl } from "./form";
import Image from "next/image";
import { Button } from "./button";
import { formatDate } from "date-fns";
import * as SelectPrimitive from "@radix-ui/react-select";
import VisuallyHidden from "./visually-hidden";
import { Slot, Slottable } from "@radix-ui/react-slot";

const Input = React.forwardRef(
  (
    {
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
          "flex items-center h-11 w-full  rounded-4 border border-border px-3 py-2 text-16 placeholder:text-16 placeholder:text-default-tertiary text-default disabled:cursor-not-allowed disabled:bg-fill-primary-disabled disabled:placeholder:text-disabled disabled:text-disabled focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-soft focus-visible:ring-offset-2",
          size == "slim" && "py-1 h-9  placeholder:text-14 text-14",
          error && "bg-surface-error border-error",
          readOnly && "bg-surface-disabled text-secondary pointer-events-none",
          !error &&
            "hover:border-hover hover:bg-secondary active:border-hover active:bg-secondary bg-background ",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";

const TransparentInput = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <Input ref={ref} className={cn("bg-transparent", className)} {...props} />
  );
});

TransparentInput.displayName = "TransparentInput";

const SearchInput = React.forwardRef(function SearchInput(
  { value, onValueChange, className, placeholder = "Search", ...props },
  ref
) {
  const handleInputChange = (event) => onValueChange(event.target.value);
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
          className="text-icon-icon outline-none focus-visible:ring-1 focus-visible:ring-focus flex items-center justify-center absolute inset-y-0 right-2"
        >
          <CrossIcon />
          <VisuallyHidden>Clear Search</VisuallyHidden>
        </button>
      )}
    </div>
  );
});

const InputwithIcons = React.forwardRef(function InputWithIcons(
  { className, startIcon, endIcon, placeholder = "", error, ...props },
  ref
) {
  return (
    <div className="relative w-full">
      {startIcon && (
        <span
          aria-hidden
          className={cn(
            "text-16 py-2 text-icon-icon hover:text-icon-hover pointer-events-none absolute inset-y-0 ps-3 flex items-center",
            error && "text-icon-error"
          )}
        >
          {startIcon}
        </span>
      )}
      <Input
        ref={ref}
        className={cn(
          "w-full",
          startIcon && "pl-10",
          endIcon && "pr-10",
          className
        )}
        error={error}
        placeholder={placeholder}
        {...props}
      />
      {endIcon && (
        <span
          aria-hidden
          className={cn(
            "text-16 py-2 text-icon-icon hover:text-icon-hover pointer-events-none absolute inset-y-0 end-0 pe-3 flex items-center",
            error && "text-icon-error"
          )}
        >
          {endIcon}
        </span>
      )}
    </div>
  );
});

const InputwithDropdown = React.forwardRef(function InputwithDropdown(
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
) {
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

        <SelectContent className="p-0" align="end">
          {options?.map(({ label, value }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
});

const ImageUpload = React.forwardRef(function ImageUpload(
  {
    className,
    value,
    placeholder = "Choose File",
    placeholderSource = "/img/avatar.png",
    ...props
  },
  ref
) {
  const [imgPreview, setImgPreview] = React.useState("");
  React.useEffect(() => {
    if (!value) {
      setImgPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(value);
    setImgPreview(objectUrl);

    // free memory when ever this component is unmounted
    return () => URL.revokeObjectURL(objectUrl);
  }, [value]);

  return (
    <div
      className={cn("w-[110px] flex flex-col items-center gap-3", className)}
    >
      <figure className="relative w-full aspect-square rounded-4 overflow-hidden">
        <Image
          src={imgPreview || placeholderSource}
          alt="image preview"
          fill
          className="object-cover"
        />
      </figure>
      <div className="w-full relative bg-background border border-soft h-9 flex items-center justify-center self-stretch rounded-4 overflow-hidden">
        <input
          ref={ref}
          className="w-full h-full absolute opacity-0"
          type="file"
          aria-label={placeholder}
          {...props}
        />
        <button className="w-full h-full rounded-4 outline-none text-14 font-medium text-default">
          {placeholder}
        </button>
      </div>
    </div>
  );
});

const SelectInput = React.forwardRef(function SelectInput(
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
) {
  return (
    <Select ref={ref} onValueChange={onChange} value={value}>
      <FormControl>
        <SelectTrigger
          intent="outline"
          className={cn(
            "relative h-11 justify-between py-0 hover:bg-secondary active:border-hover active:bg-secondary bg-background focus:outline-none focus:ring-2 focus:ring-focus focus:ring-offset-soft focus:ring-offset-2 focus:border-primary data-[placeholder]:text-default-tertiary text-default text-16",
            icon && "pl-10",
            className
          )}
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
      <SelectContent className="p-0">
        {options?.map(({ label, value }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
});

const DatePicker = React.forwardRef(function DatePicker(
  { placeholder = "Pick a date", date, setDate },
  ref
) {
  return (
    <Popover>
      <FormControl>
        <PopoverTrigger asChild>
          <Button
            iconEnd={CalendarIcon}
            intent="outline"
            size="2"
            ref={ref}
            className={cn(
              "justify-between bg-background hover:bg-secondary font-normal h-11 text-16",
              !date && "text-default-tertiary"
            )}
          >
            {(date && formatDate(date, "yyyy-MM-dd")) || placeholder}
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
});

function InputWithSelect({ children, ...props }) {
  return (
    <Slot>
      <div className="relative">
        <Slottable>
          <Input {...props} />
        </Slottable>
        <div className="flex p-1 pl-0 items-center justify-center absolute right-0 top-0 inset-y-0">
          {children}
        </div>
      </div>
    </Slot>
  );
}

export {
  Input,
  SearchInput,
  InputwithIcons,
  DatePicker,
  ImageUpload,
  SelectInput,
  InputwithDropdown,
  InputWithSelect,
  TransparentInput
};
