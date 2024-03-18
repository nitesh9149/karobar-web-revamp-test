"use client";
import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import VisuallyHidden from "./visually-hidden";
import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";

const Dialog = DialogPrimitive.Root;
const DialogPortal = DialogPrimitive.Portal;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;

Dialog.displayName = DialogPrimitive.Root.displayName;

const DialogOverlay = React.forwardRef(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    className={cn("overlay", className)}
    {...props}
    ref={ref}
  />
));

DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const DialogHeader = ({ className, ...props }) => (
  <div className={cn("flex flex-col gap-2", className)} {...props} />
);

DialogHeader.displayName = "DialogHeader";

const DialogTitle = React.forwardRef(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn("font-semibold text-20 text-default", className)}
    {...props}
  />
));

DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-default-secondary text-16 font-normal", className)}
    {...props}
  />
));

DialogDescription.displayName = DialogPrimitive.Description.displayName;

const DialogContentBase = React.forwardRef(({ className, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-1/2  rounded-4 top-1/2 z-50  w-[90vw] max-w-lg -translate-x-1/2 -translate-y-1/2 border border-border bg-secondary shadow-5 p-6  duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
        className
      )}
      {...props}
    />
  </DialogPortal>
));

DialogContentBase.displayName = "DialogContentBase";

const DialogContent = React.forwardRef(
  ({ children, showClose = true, ...props }, ref) => (
    <DialogContentBase ref={ref} {...props}>
      {children}
      {showClose && (
        <DialogPrimitive.Close className="flex items-center justify-center absolute right-6 top-6 rounded-sm opacity-70  transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-focus focus:ring-offset-2 focus:ring-offset-soft rounded-1 disabled:pointer-events-none">
          <span aria-hidden className="text-icon-icon">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18 18 6M6 6l12 12"
              />
            </svg>
          </span>
          <VisuallyHidden>Close</VisuallyHidden>
        </DialogPrimitive.Close>
      )}
    </DialogContentBase>
  )
);

DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogFooter = ({ className, ...props }) => (
  <div
    className={cn("flex pt-4 flex-row justify-end gap-2", className)}
    {...props}
  />
);

DialogFooter.displayName = "DialogFooter";

// specific structure
function DialogContentBasic({
  title,
  leadingNode,
  children,
  description,
  ...props
}) {
  return (
    <DialogContentBase {...props}>
      {title && (
        <div className="flex gap-x-3 items-center">
          {leadingNode}
          <DialogTitle>{title}</DialogTitle>
          {!leadingNode && (
            <DialogPrimitive.Close className="ml-auto flex items-center justify-center  rounded-sm opacity-70  transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-focus focus:ring-offset-2 focus:ring-offset-soft rounded-1 disabled:pointer-events-none">
              <span aria-hidden className="text-icon-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-6 h-6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18 18 6M6 6l12 12"
                  />
                </svg>
              </span>
              <VisuallyHidden>Close</VisuallyHidden>
            </DialogPrimitive.Close>
          )}
        </div>
      )}
      {description && (
        <DialogDescription className="mt-2">{description}</DialogDescription>
      )}
      {children}
    </DialogContentBase>
  );
}

function DialogContentBordered({
  leadingNode,
  trailingNode,
  children,
  className,
  title,
  ...props
}) {
  return (
    <DialogContentBase className={cn("px-6 pt-0 pb-4", className)} {...props}>
      {title && (
        <div className="-mx-6 px-6 gap-x-3 py-3.5 border-b border-soft flex items-center">
          {leadingNode}
          <DialogTitle>{title}</DialogTitle>
          {trailingNode}
          {!leadingNode && (
            <DialogPrimitive.Close className="ml-auto flex items-center justify-center rounded-sm opacity-70  transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-focus focus:ring-offset-2 focus:ring-offset-soft rounded-1 disabled:pointer-events-none">
              <span aria-hidden className="text-icon-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-6 h-6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18 18 6M6 6l12 12"
                  />
                </svg>
              </span>
              <VisuallyHidden>Close</VisuallyHidden>
            </DialogPrimitive.Close>
          )}
        </div>
      )}
      <Slot className="pt-4">{children}</Slot>
    </DialogContentBase>
  );
}

function DialogFooterBordered({ className, ...props }) {
  return (
    <DialogFooter
      className={cn("mt-4 -mx-6 px-6 border-t border-soft", className)}
      {...props}
    />
  );
}

function DialogCross() {
  return (
    <DialogPrimitive.Close className="ml-auto flex items-center justify-center rounded-sm opacity-70  transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-focus focus:ring-offset-2 focus:ring-offset-soft rounded-1 disabled:pointer-events-none">
      <span aria-hidden className="text-icon-icon">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-6 h-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 18 18 6M6 6l12 12"
          />
        </svg>
      </span>
      <VisuallyHidden>Close</VisuallyHidden>
    </DialogPrimitive.Close>
  );
}

function DialogContentBorderedScrollableArea({ className, ...props }) {
  return (
    <div
      className={cn(
        "-mx-6 -my-4 py-4  px-6 scrollbar-thin max-h-[calc(100vh-200px)] overflow-y-auto",
        className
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
  DialogContent,
  DialogFooter,
  DialogClose,
  DialogContentBase,
  DialogContentBasic,
  DialogContentBordered,
  DialogFooterBordered,
  DialogCross,
  DialogContentBorderedScrollableArea,
};
