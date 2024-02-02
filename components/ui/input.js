import * as React from "react";
import { cn } from "@/lib/utils";
import { CalendarIcon, SearchIcon } from "../icons";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
import { Calendar } from "./calendar";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { format } from "date-fns";

const Input = React.forwardRef(
  (
    { className, type, size, readOnly = false, error = false, ...props },
    ref
  ) => {
    return (
      <input
        readOnly={readOnly}
        type={type}
        className={cn(
          "flex self-stretch items-center h-11 w-full  rounded-4 border border-border px-3 py-2 text-16 placeholder:text-16 placeholder:text-default-tertiary text-default disabled:cursor-not-allowed disabled:bg-fill-primary-disabled disabled:placeholder:text-disabled disabled:text-disabled",
          size == "slim" && "py-1 h-9 placeholder:text-14 text-14",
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
  return (
    <div className="relative flex-grow flex items-stretch">
      <div className="pointer-events-none absolute inset-y-0 pl-3 left-0 flex items-center">
        <SearchIcon />
      </div>
      <Input
        ref={ref}
        className={cn("pl-10 w-full", className)}
        placeholder={placeholder}
        {...props}
      />
    </div>
  );
});

const InputwithLeadingText = React.forwardRef(function InputwithLeadingText(
  { className, text = "", placeholder = "", ...props },
  ref
) {
  return (
    <div className="relative items-stretch">
      <span className="text-16 text-default pointer-events-none absolute inset-y-0 top-0 start-0 ps-3 flex items-center">
        {text}
      </span>
      <Input
        ref={ref}
        className={cn("w-full", text && "pl-10", className)}
        placeholder={placeholder}
        {...props}
      />
    </div>
  );
});

const InputwithIcons = React.forwardRef(function InputwithLeadingText(
  { className, leadingIcon, trailingIcon, placeholder = "", ...props },
  ref
) {
  return (
    <div className="relative items-stretch">
      {leadingIcon && (
        <span
          aria-hidden
          className="text-16 text-default pointer-events-none absolute inset-y-0 top-0 start-0 ps-3 flex items-center"
        >
          {leadingIcon}
        </span>
      )}
      <Input
        ref={ref}
        className={cn(
          "w-full",
          leadingIcon && "pl-10",
          trailingIcon && "pr-10",
          className
        )}
        placeholder={placeholder}
        {...props}
      />
      {trailingIcon && (
        <span
          aria-hidden
          className="text-16 text-default pointer-events-none absolute inset-y-0 top-0 end-0 pe-3 flex items-center"
        >
          {trailingIcon}
        </span>
      )}
    </div>
  );
});

const ImageInput = React.forwardRef(function ImageInput(
  { className, preview, placeholder = "", ...props },
  ref
) {
  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <Avatar className="w-[110px]">
        <AvatarImage src={preview || "/img/avatar.png"}></AvatarImage>
        <AvatarFallback>avatar</AvatarFallback>
      </Avatar>
      <div className="relative border border-soft h-9 px-3 flex items-center justify-center self-stretch rounded-4 overflow-hidden">
        <input
          ref={ref}
          {...props}
          className="w-full h-full absolute opacity-0"
          type="file"
        />
        <span className="text-14 font-medium text-default">Choose File</span>
      </div>
    </div>
  );
});
ImageInput.displayName = "ImageInput";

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
          <div className="pointer-events-none absolute end-2.5 bottom-2.5 flex items-center">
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
DatePicker.displayName = "Datepicker";

export {
  Input,
  SearchInput,
  InputwithLeadingText,
  InputwithIcons,
  DatePicker,
  ImageInput,
};
