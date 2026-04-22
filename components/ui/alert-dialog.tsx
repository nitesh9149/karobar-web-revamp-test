import { cn } from "@/utils";
import * as React from "react";
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import VisuallyHidden from "./visually-hidden";
import { BodyLg } from "./typography";
import { useTranslation } from "@/lib/next-i18next";

const AlertDialog = AlertDialogPrimitive.Root;
const AlertDialogTrigger = AlertDialogPrimitive.Trigger;
const AlertDialogPortal = AlertDialogPrimitive.Portal;
const AlertDialogCancel = AlertDialogPrimitive.Cancel;
const AlertDialogAction = AlertDialogPrimitive.Action;

const AlertDialogOverlay = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Overlay
    className={cn("overlay", className)}
    {...props}
    ref={ref}
  />
));

AlertDialogOverlay.displayName = AlertDialogPrimitive.Overlay.displayName;

const AlertDialogHeader = ({
  children,
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div className={cn("flex flex-col gap-2", className)} {...props}>
    {children}
  </div>
);

AlertDialogHeader.displayName = "AlertDialogHeader";

const AlertDialogTitle = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Title
    ref={ref}
    className={cn("text-20 font-semibold text-default", className)}
    {...props}
  />
));

AlertDialogTitle.displayName = AlertDialogPrimitive.Title.displayName;

const AlertDialogDescription = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Description
    ref={ref}
    className={cn("text-16 text-default-secondary font-normal", className)}
    {...props}
  />
));

AlertDialogDescription.displayName =
  AlertDialogPrimitive.Description.displayName;

const AlertDialogFooter = ({
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div
    className={cn("flex mt-4 flex-row justify-end gap-2", className)}
    {...props}
  />
);

AlertDialogFooter.displayName = "AlertDialogFooter";

const AlertDialogContentBase = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content>
>(({ className, hidden, ...props }, ref) => (
  <AlertDialogPortal>
    <AlertDialogOverlay hidden={hidden} />
    <AlertDialogPrimitive.Content
      ref={ref}
      hidden={hidden}
      className={cn(
        "fixed left-1/2 rounded-4 top-1/2 z-50 w-[90vw] max-w-lg -translate-x-1/2 -translate-y-1/2 border border-border bg-secondary shadow-5 p-6  duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
        className,
      )}
      {...props}
    />
  </AlertDialogPortal>
));

AlertDialogContentBase.displayName = "AlertDialogContentBase";

function AlertDialogContentBasic({
  title,
  children,
  description,
  note = "",
  descriptionClassName = "",
  hideCancel = false,
  ...props
}) {
  const { t } = useTranslation();
  return (
    <AlertDialogContentBase {...props}>
      {title && (
        <div className="flex gap-x-3 items-center">
          <AlertDialogTitle>{t(title)}</AlertDialogTitle>
          {!hideCancel && (
            <AlertDialogPrimitive.Cancel className="ml-auto flex items-center justify-center  rounded-sm opacity-70  transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-soft rounded-1 disabled:pointer-events-none">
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
            </AlertDialogPrimitive.Cancel>
          )}
        </div>
      )}

      {description && (
        <AlertDialogDescription className={cn("mt-2", descriptionClassName)}>
          {t(description)}
        </AlertDialogDescription>
      )}
      {note && <AlertDialogDescription>{t(note)}</AlertDialogDescription>}
      {children}
    </AlertDialogContentBase>
  );
}

function AlertDialogLoader({ children }) {
  return (
    <AlertDialogContentBase className="max-w-[400px]">
      <div className="flex gap-3 items-center">
        <span className="animate-spin">
          <svg
            aria-hidden
            focusable={false}
            xmlns="http://www.w3.org/2000/svg"
            width="19"
            height="19"
            fill="none"
            viewBox="0 0 19 19"
          >
            <path
              fill="#65636D"
              fillRule="evenodd"
              d="M8.698.96a1.25 1.25 0 01-.83 1.561 6.75 6.75 0 108.457 8.335 1.25 1.25 0 012.4.696 9.249 9.249 0 01-17.783-.056A9.25 9.25 0 017.137.13a1.25 1.25 0 011.561.83z"
              clipRule="evenodd"
            ></path>
          </svg>
        </span>

        <BodyLg className="font-normal">{children}</BodyLg>
      </div>
    </AlertDialogContentBase>
  );
}

export {
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogPortal,
  AlertDialog,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogHeader,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContentBase,
  AlertDialogContentBasic,
  AlertDialogLoader,
};
