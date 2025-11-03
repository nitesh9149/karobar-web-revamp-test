import * as React from "react";
import { cn } from "@/utils";
import { useTranslation } from "@/lib/next-i18next";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentPropsWithoutRef<"textarea"> & {
    error?: boolean;
    intent?: "background" | "transparent";
  }
>(
  (
    {
      className,
      error = false,
      readOnly,
      intent = "background",
      placeholder = "",
      ...props
    },
    ref,
  ) => {
    const { t } = useTranslation();
    return (
      <textarea
        ref={ref}
        readOnly={readOnly}
        className={cn(
          "flex resize-none scrollbar-thin max-h-[152px] self-stretch items-center w-full rounded-4 border border-border px-3 py-1.5 text-16 transition-colors  placeholder:text-16 placeholder:text-default-tertiary text-default disabled:cursor-not-allowed disabled:bg-fill-primary-disabled disabled:placeholder:text-disabled disabled:text-disabled",
          error && "bg-surface-error border-error focus:outline-none",
          readOnly && "bg-surface-disabled text-secondary pointer-events-none",
          !error &&
            "hover:border-hover hover:bg-secondary active:border-hover active:bg-secondary bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-soft focus-visible:ring-offset-2 focus-visible:border-primary",
          intent === "transparent" && !error && "bg-transparent",
          className,
        )}
        placeholder={placeholder ? t(placeholder) : undefined}
        {...props}
      />
    );
  },
);

Textarea.displayName = "Textarea";

export { Textarea };
