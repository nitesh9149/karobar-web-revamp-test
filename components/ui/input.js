import * as React from "react";
import { cn } from "@/lib/utils";
import { SearchIcon } from "../icons";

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
    <div className="relative  flex-grow flex items-stretch">
      <div className="pointer-events-none absolute inset-y-0  pl-3 left-0 flex items-center">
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

export { Input, SearchInput };
