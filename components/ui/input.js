import * as React from "react";
import { cn } from "@/lib/utils";
import { CalendarIcon, CrossIcon, SearchIcon } from "../icons";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
import { Calendar } from "./calendar";
import { format } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { FormControl } from "./form";
import Image from "next/image";
import VisuallyHidden from "./visually-hidden";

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
          "flex  items-center h-11  w-full  rounded-4 border border-border px-3 py-2 text-16 placeholder:text-16 placeholder:text-default-tertiary text-default disabled:cursor-not-allowed disabled:bg-fill-primary-disabled disabled:placeholder:text-disabled disabled:text-disabled",
          size == "slim" && "py-1 h-9  placeholder:text-14 text-14",
          error && "bg-surface-error border-error focus:outline-none",
          readOnly && "bg-surface-disabled text-secondary pointer-events-none",
          !error &&
            "hover:border-hover hover:bg-secondary active:border-hover active:bg-secondary bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-soft focus-visible:ring-offset-2 focus-visible:border-primary",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";

const SearchInput = React.forwardRef(function SearchInput(
  { className, placeholder = "Search", ...props },
  ref
) {
  const [value, setValue] = React.useState("");
  function handleInputChange(event) {
    const nextValue = event.target.value;
    setValue(nextValue);
  }

  return (
    <div className="relative flex-grow flex items-stretch">
      <div className="pointer-events-none absolute inset-y-0 pl-3 left-0 flex items-center">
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
            setValue("");
          }}
          className="outline-none focus-visible:ring-1 focus-visible:ring-focus flex items-center justify-center absolute inset-y-0 right-2"
        >
          <CrossIcon />
          <VisuallyHidden>Clear Search</VisuallyHidden>
        </button>
      )}
    </div>
  );
});

const InputwithIcons = React.forwardRef(function InputWithIcons(
  { className, startIcon, endIcon, placeholder = "", ...props },
  ref
) {
  return (
    <div className="relative items-stretch ">
      {startIcon && (
        <span
          aria-hidden
          className="text-16 text-default  pointer-events-none absolute inset-y-0 ps-3 flex items-center"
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
        placeholder={placeholder}
        {...props}
      />
      {endIcon && (
        <span
          aria-hidden
          className="text-16 text-default pointer-events-none absolute inset-y-0 end-0 pe-3 flex items-center"
        >
          {endIcon}
        </span>
      )}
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
      <div className="w-full relative border border-soft h-9 flex items-center justify-center self-stretch rounded-4 overflow-hidden">
        <input
          ref={ref}
          className="w-full h-full absolute opacity-0"
          type="file"
          aria-label={placeholder}
          {...props}
        />
        <span className="text-14 font-medium text-default">{placeholder}</span>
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
  },
  ref
) {
  return (
    <Select ref={ref} onValueChange={onChange} value={value}>
      <FormControl>
        <SelectTrigger
          intent="outline"
          className={cn(
            "h-11 gap-2 justify-start py-0 hover:bg-secondary active:border-hover active:bg-secondary bg-background focus:outline-none focus:ring-2 focus:ring-focus focus:ring-offset-soft focus:ring-offset-2 focus:border-primary data-[placeholder]:text-default-tertiary text-default text-16",
            className
          )}
        >
          {icon && <span>{icon}</span>}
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
  { placeholder = "Pick a date", date, setDate, className = "", ...props },
  ref
) {
  return (
    <Popover>
      <PopoverTrigger>
        <div className="relative flex-grow flex items-stretch">
          <Input
            className={cn("pr-10 w-full", className)}
            placeholder={placeholder}
            ref={ref}
            value={date && format(date, "PPP")}
            onChange={() => {}}
            {...props}
          />
          <div className="pointer-events-none absolute inset-y-0 end-0 pe-3 flex items-center">
            <CalendarIcon />
          </div>
        </div>
      </PopoverTrigger>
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

export {
  Input,
  SearchInput,
  InputwithIcons,
  DatePicker,
  ImageUpload,
  SelectInput,
};
