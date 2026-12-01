import * as HoverCardPrimitive from "@radix-ui/react-hover-card";
import React from "react";
import { HoverCard, HoverCardContent } from "@/components/ui/hover-card";
import { InfoIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/utils";

export interface BreakdownHoverCardProps {
  title: string;
  className?: string;
  /** the icon the card opens from; the app's info icon by default */
  icon?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * An info icon that opens a card above it explaining how a billing row's
 * figure is made up. Shared by the rate and amount cells so both breakdowns
 * look the same.
 */
export function BreakdownHoverCard({
  title,
  className,
  icon = <InfoIcon />,
  children,
}: BreakdownHoverCardProps) {
  return (
    <HoverCard openDelay={100} closeDelay={100}>
      <HoverCardPrimitive.Trigger asChild>
        {/* the ghost icon button is how the app's other info icons are
            drawn, so it follows the light, dark and classic themes alike */}
        <IconButton
          intent="ghost"
          size="1"
          tabIndex={-1}
          label={title}
          className={cn("pointer-events-auto", className)}
        >
          {icon}
        </IconButton>
      </HoverCardPrimitive.Trigger>
      {/* the table cells clip their overflow, so the card renders outside */}
      <HoverCardPrimitive.Portal>
        <HoverCardContent
          side="top"
          align="center"
          sideOffset={8}
          // figma: 264px wide, 10px radius, 12px padding, 8px gap, and a
          // 0 4 24 shadow drawn as a drop-shadow so the arrow casts it too
          // (a drop-shadow's blur is half a box-shadow's for the same look)
          className="flex flex-col w-[264px] max-w-none gap-2 p-3 break-normal rounded-[10px] shadow-none [filter:drop-shadow(0_4px_12px_rgba(37,0,73,0.13))]"
        >
          <span className="font-medium text-14 text-default">{title}</span>
          <BreakdownDivider />
          {children}
          {/* the tailwind fill palette has no background colour, so the
              arrow takes the card's background through its variable */}
          <HoverCardPrimitive.Arrow
            width={16}
            height={8}
            className="fill-[var(--neutral-1)]"
          />
        </HoverCardContent>
      </HoverCardPrimitive.Portal>
    </HoverCard>
  );
}

export function BreakdownDivider() {
  return <div className="border-t border-soft" />;
}

/** The rows between two dividers, set closer together than the card's gap. */
export function BreakdownRows({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-1.5">{children}</div>;
}

export function BreakdownRow({
  label,
  value,
  emphasised = false,
}: {
  label: string;
  value: string;
  emphasised?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-12">
      <span
        className={cn(
          // a label carrying a long tax rate name wraps instead of pushing
          // the value out of the card
          "min-w-0 break-words text-default-tertiary",
          emphasised && "text-default font-semibold",
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          "text-right whitespace-nowrap font-medium text-default",
          emphasised && "font-semibold",
        )}
      >
        {value}
      </span>
    </div>
  );
}
