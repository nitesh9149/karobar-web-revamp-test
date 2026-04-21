import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import VisuallyHidden from "./visually-hidden";
import { cn } from "@/utils";
import { Slot } from "@radix-ui/react-slot";
import { IconButton, IconButtonProps } from "./icon-button";
import { ArrowLeftIcon } from "../icons";
import { useTranslation } from "@/lib/next-i18next";

const Dialog = DialogPrimitive.Root;
const DialogPortal = DialogPrimitive.Portal;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentProps<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => {
  return (
    <DialogPrimitive.Overlay
      className={cn("overlay", className)}
      {...props}
      ref={ref}
    />
  );
});

DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const DialogHeader = ({ className, ...props }) => (
  <div className={cn("flex flex-col gap-2", className)} {...props} />
);

DialogHeader.displayName = "DialogHeader";

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn("font-semibold text-20 text-default", className)}
    {...props}
  />
));

DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-default-secondary text-16 font-normal", className)}
    {...props}
  />
));

DialogDescription.displayName = DialogPrimitive.Description.displayName;

const DialogContentBase = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    hidden?: boolean;
  }
>(({ hidden, className, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay hidden={hidden} />
    <DialogPrimitive.Content
      ref={ref}
      hidden={hidden}
      className={cn(
        "fixed left-1/2 rounded-4 top-1/2 z-50  w-[90vw] max-w-lg -translate-x-1/2 -translate-y-1/2 border border-border bg-secondary shadow-5 p-6  duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
        className,
      )}
      {...props}
    />
  </DialogPortal>
));

DialogContentBase.displayName = "DialogContentBase";

const DialogFooter = ({
  stretch = false,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { stretch?: boolean }) => (
  <div
    className={cn(
      "flex pt-4 flex-row justify-end gap-2",
      stretch && "-mx-6 px-6",
      className,
    )}
    {...props}
  />
);

DialogFooter.displayName = "DialogFooter";

// specific structure
function DialogContentBasic({
  title = undefined,
  leadingNode = undefined,
  children,
  description = undefined,
  hideCross = false,
  ...props
}: {
  title?: string;
  leadingNode?: React.ReactNode;
  children?: React.ReactNode;
  description?: string;
  hideCross?: boolean;
} & React.ComponentPropsWithoutRef<typeof DialogContentBase>) {
  const { t } = useTranslation();
  return (
    <DialogContentBase {...props}>
      {title && (
        <div className={cn("flex gap-x-3")}>
          {leadingNode}
          <DialogTitle>{t(title)}</DialogTitle>
        </div>
      )}
      {description && (
        <DialogDescription className="mt-2">{t(description)}</DialogDescription>
      )}
      {children}
      {hideCross ? null : !leadingNode && <DialogCross />}
    </DialogContentBase>
  );
}

function DialogBack({
  label = "Go Back",
  intent = "ghost",
  ...props
}: IconButtonProps) {
  return (
    <IconButton label={label} intent={intent} {...props}>
      <ArrowLeftIcon />
    </IconButton>
  );
}

function DialogContentBordered({
  leadingNode,
  trailingNode,
  children,
  className,
  headerClassName,
  title,
  hideCross = false,
  ...props
}: {
  leadingNode?: React.ReactNode;
  trailingNode?: React.ReactNode;
  headerClassName?: string;
  hideCross?: boolean;
} & React.ComponentPropsWithoutRef<typeof DialogContentBase>) {
  const { t } = useTranslation();
  return (
    <DialogContentBase className={cn("px-6 pt-0 pb-4", className)} {...props}>
      {title && (
        <div
          className={cn(
            "-mx-6 px-6 gap-x-3 py-3.5 border-b border-soft flex items-center",
            headerClassName,
          )}
        >
          {leadingNode}
          <DialogTitle>{t(title)}</DialogTitle>
          {trailingNode}
        </div>
      )}
      <Slot className="pt-4">{children}</Slot>
      {hideCross ? null : !leadingNode && <DialogCross />}
    </DialogContentBase>
  );
}

function DialogFooterBordered({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogFooter>) {
  return (
    <DialogFooter
      className={cn("mt-4 -mx-6 px-6 border-t border-soft", className)}
      {...props}
    />
  );
}

function DialogCross() {
  return (
    <DialogPrimitive.Close className="absolute right-6 top-6 flex items-center justify-center rounded-sm opacity-80 transition-opacity hover:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-soft disabled:pointer-events-none">
      <svg
        aria-hidden
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        fill="none"
        viewBox="0 0 16 16"
        className="text-icon-icon"
      >
        <g>
          <mask
            id="mask0_8590_9071"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_8590_9071)">
            <path
              fill="currentColor"
              d="M8 8.933L4.733 12.2a.632.632 0 01-.466.183.632.632 0 01-.467-.183.632.632 0 01-.183-.467c0-.189.06-.344.183-.466L7.067 8 3.8 4.733a.632.632 0 01-.183-.466c0-.19.06-.345.183-.467a.632.632 0 01.467-.183c.189 0 .344.06.466.183L8 7.067 11.267 3.8a.632.632 0 01.466-.183c.19 0 .345.06.467.183a.632.632 0 01.183.467.632.632 0 01-.183.466L8.933 8l3.267 3.267a.632.632 0 01.183.466.632.632 0 01-.183.467.632.632 0 01-.467.183.632.632 0 01-.466-.183L8 8.933z"
            ></path>
          </g>
        </g>
      </svg>

      <VisuallyHidden>Close</VisuallyHidden>
    </DialogPrimitive.Close>
  );
}

function DialogContentBorderedScrollableArea({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "-mx-6 -my-4 py-4  px-6 scrollbar-thin max-h-[calc(100vh-200px)] overflow-y-auto",
        className,
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogOverlay,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  DialogContentBase,
  DialogContentBasic,
  DialogContentBordered,
  DialogFooterBordered,
  DialogCross,
  DialogBack,
  DialogContentBorderedScrollableArea,
};
