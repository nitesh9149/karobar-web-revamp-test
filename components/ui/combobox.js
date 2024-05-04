import { Label } from "./label";
import { FormLabel } from "./form";
import {
  LabelContext,
  useContextProps,
  ComboBox as C,
  Popover,
  InputContext,
  ListBoxItem,
  ListBox,
} from "react-aria-components";
import { Input } from "./input";
import { Fragment, forwardRef } from "react";
import { cn } from "@/utils";

const ComboBoxList = ListBox;

function ComboBox({ menuTrigger = "focus", ...props }) {
  return <C menuTrigger={menuTrigger} {...props} />;
}

function ComboBoxContent({
  className,
  children,
  sameAsTriggerWidth = false,
  ...props
}) {
  return (
    <Popover
      className={cn(
        "relative z-50 p-2 scrollbar-thin  overflow-y-auto rounded-4 border bg-background border-border text-default shadow-5",
        "data-[entering]:animate-in data-[exiting]:animate-out data-[exiting]:fade-out-0 data-[entering]:fade-in-0 data-[exiting]:zoom-out-95 data-[entering]:zoom-in-95",
        sameAsTriggerWidth && "w-[--trigger-width]",
        className
      )}
      {...props}
    >
      {children}
    </Popover>
  );
}

function ComboBoxItem({ className, children, ...props }) {
  return (
    <ListBoxItem
      className={({ isDisabled, isSelected, isFocused, isHovered }) =>
        cn(
          "relative text-14  flex rounded-3  px-1.5 py-2 text-default outline-none",
          {
            "bg-tertiary": isFocused || isHovered,
            "font-medium": isSelected,
            "cursor-not-allowed": isDisabled,
          },
          className
        )
      }
      {...props}
    >
      {({ isSelected }) => (
        <Fragment>
          <span
            className={cn(
              "text-icon-primary mr-2 flex items-center justify-center",
              isSelected ? "opacity-100" : "opacity-0"
            )}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 16 16"
              className="w-4 h-4"
            >
              <mask
                id="mask0_2046_785"
                style={{ maskType: "alpha" }}
                width="16"
                height="16"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
              </mask>
              <g mask="url(#mask0_2046_785)">
                <path
                  fill="currentColor"
                  d="M6.367 10.1l5.65-5.65a.65.65 0 01.475-.2c.183 0 .341.067.475.2.133.133.2.292.2.475a.649.649 0 01-.2.475l-6.134 6.133a.64.64 0 01-.466.2.64.64 0 01-.467-.2L3.033 8.667a.62.62 0 01-.191-.475.68.68 0 01.208-.475.649.649 0 01.475-.2c.183 0 .342.066.475.2L6.367 10.1z"
                ></path>
              </g>
            </svg>
          </span>
          {children}
        </Fragment>
      )}
    </ListBoxItem>
  );
}

const ComboBoxFormLabel = forwardRef(function (props, ref) {
  [props, ref] = useContextProps(props, ref, LabelContext);
  return <FormLabel ref={ref} {...props} />;
});

ComboBoxFormLabel.displayName = "ComboBoxFormLabel";

const ComboBoxLabel = forwardRef(function (props, ref) {
  [props, ref] = useContextProps(props, ref, LabelContext);
  return <Label ref={ref} {...props} />;
});

ComboBoxLabel.displayName = "ComboBoxLabel";

const ComboBoxInput = forwardRef(function (props, ref) {
  [props, ref] = useContextProps(props, ref, InputContext);
  const { startIcon, className, ...otherProps } = props;
  return (
    <div className="relative">
      {startIcon && (
        <span
          aria-hidden
          className={cn(
            "text-icon-icon hover:text-icon-hover absolute inset-y-0 left-0 pl-3 flex items-center"
          )}
        >
          {startIcon}
        </span>
      )}
      <Input
        ref={ref}
        className={cn("pr-10 w-full", startIcon && "pl-10", className)}
        {...otherProps}
      />
      <span
        aria-hidden
        className="absolute inset-y-0 right-0 pr-3 flex items-center justify-center  text-icon-icon hover:text-icon-hover ml-3 group-disabled:text-icon-disabled"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M3.3442 6.56859C3.54566 6.3537 3.88317 6.34282 4.09805 6.54427L7.99995 10.2023L11.9018 6.54427C12.1168 6.34282 12.4542 6.3537 12.6557 6.56859C12.8571 6.78348 12.8462 7.121 12.6314 7.32245L8.36472 11.3225C8.15957 11.5148 7.84034 11.5148 7.63518 11.3225L3.36852 7.32245C3.15363 7.121 3.14275 6.78348 3.3442 6.56859Z"
            fill="currentcolor"
          />
        </svg>
      </span>
    </div>
  );
});

ComboBoxInput.displayName = "ComboBoxInput";

export {
  ComboBox,
  ComboBoxList,
  ComboBoxItem,
  ComboBoxInput,
  ComboBoxLabel,
  ComboBoxFormLabel,
  ComboBoxContent,
};
