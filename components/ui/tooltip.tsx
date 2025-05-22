import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "@/utils";
import { useTranslation } from "@/lib/next-i18next";

const TooltipProvider = TooltipPrimitive.Provider;

const Tooltip = TooltipPrimitive.Root;

const TooltipTrigger = TooltipPrimitive.Trigger;

const TooltipArrow = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Arrow>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Arrow> & {
    intent?: "error" | "warning";
  }
>(({ className, intent, ...props }, ref) => (
  <TooltipPrimitive.Arrow
    ref={ref}
    className={cn(
      "fill-tertiary",
      intent === "error" && "fill-error",
      intent === "warning" && "fill-warning",
    )}
    {...props}
  />
));

TooltipArrow.displayName = TooltipPrimitive.Arrow.displayName;

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.TooltipContent>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.TooltipContent> & {
    shortCut?: string;
    intent?: "error" | "warning";
  }
>(
  (
    { className, intent, title, shortCut = "", sideOffset = 4, ...props },
    ref,
  ) => {
    const { t } = useTranslation();
    return (
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          ref={ref}
          sideOffset={sideOffset}
          className={cn(
            "z-50 overflow-hidden text-center  rounded-4 bg-tertiary px-2 py-1 text-14 text-default animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
            intent === "error" && "bg-fill-error text-white",
            intent === "warning" && "bg-fill-orange text-white",
            className,
          )}
          {...props}
        >
          {title ? <h3 className="font-medium">{t(title)}</h3> : null}
          {shortCut ? (
            <p className="text-default-tertiary">{t(shortCut)}</p>
          ) : null}
          <TooltipArrow intent={intent} />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    );
  },
);

TooltipContent.displayName = TooltipPrimitive.Content.displayName;

export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
  TooltipArrow,
};
