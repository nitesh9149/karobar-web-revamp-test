import * as React from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { cn } from "@/utils";
import { cva, VariantProps } from "class-variance-authority";

const ToastProvider = ({
  children,
  ...props
}: ToastPrimitives.ToastProviderProps) => {
  return (
    <ToastPrimitives.Provider {...props}>{children}</ToastPrimitives.Provider>
  );
};

const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Viewport
    ref={ref}
    className={cn(
      "fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]",
      className,
    )}
    {...props}
  />
));

ToastViewport.displayName = ToastPrimitives.Viewport.displayName;

const toastVariants = cva(
  "group shadow-3 pointer-events-auto  relative flex w-full items-center justify-between space-x-2 overflow-hidden  p-4 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full outline-none focus:outline-none focus-visible:ring-2  focus-visible:ring-offset-2 focus-visible:ring-focus focus-visible:ring-offset-soft",
  {
    variants: {
      intent: {
        successOutline:
          "border-l-[3px] bg-background border-primary-solid rounded-1",
        destructiveOutline:
          "border-l-[3px] bg-background border-primary-solid rounded-1  border-error-solid",
        destructive:
          "destructive bg-fill-error rounded-4 text-error-on-bg-fill",
        success: "rounded-4 success bg-fill-success text-success-on-bg-fill",
      },
    },
    defaultVariants: {
      intent: "successOutline",
    },
  },
);

const Toast = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> &
    VariantProps<typeof toastVariants>
>(({ className, intent, ...props }, ref) => {
  return (
    <ToastPrimitives.Root
      ref={ref}
      className={cn(toastVariants({ intent }), className)}
      {...props}
    />
  );
});

Toast.displayName = ToastPrimitives.Root.displayName;

const ToastAction = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Action
    ref={ref}
    className={cn(
      "rounded-4 inline-flex h-9 group-[.success]:border-white group-[.success]:text-success-on-bg-fill group-[.destructive]:text-error-on-bg-fill group-[.destructive]:border-white shrink-0 items-center justify-center  border border-soft px-3 py-2 text-14 font-normal focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-focus focus-visible:ring-offset-soft disabled:cursor-not-allowed",
      className,
    )}
    {...props}
  />
));

ToastAction.displayName = ToastPrimitives.Action.displayName;

const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Close
    ref={ref}
    className={cn(
      "absolute right-1 top-1  p-1 opacity-0 transition-opacity  focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-focus focus-visible:ring-offset-soft disabled:cursor-not-allowed",
      className,
    )}
    toast-close=""
    {...props}
  >
    cross
  </ToastPrimitives.Close>
));

ToastClose.displayName = ToastPrimitives.Close.displayName;

const ToastTitle = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Title
    ref={ref}
    className={cn(
      "text-16 text-default group-[.success]:text-success-on-bg-fill group-[.destructive]:text-error-on-bg-fill font-medium ",
      className,
    )}
    {...props}
  />
));

ToastTitle.displayName = ToastPrimitives.Title.displayName;

const ToastDescription = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Description
    ref={ref}
    className={cn(
      "text-default-secondary text-14 group-[.success]:text-success-on-bg-fill group-[.destructive]:text-error-on-bg-fill font-normal",
      className,
    )}
    {...props}
  />
));

ToastDescription.displayName = ToastPrimitives.Description.displayName;

export {
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastClose,
  ToastAction,
};
