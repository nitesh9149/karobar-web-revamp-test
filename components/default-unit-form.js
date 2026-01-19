import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PositiveDecimalInput } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { forwardRef, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import {
  Button,
  ButtonAsInput,
  ButtonWithLoader,
} from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { useAllInventoryUnits } from "@/query-mutations/inventory";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "./ui/command";

import { useTranslation } from "@/lib/next-i18next";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";

const DefaultUnitDialogContent = ({ title, children }) => {
  const { t } = useTranslation();
  return (
    <DialogContentBordered className="max-w-[500px]" title={t(title)}>
      {children}
    </DialogContentBordered>
  );
};

const DefaultUnitForm = ({
  type = "product",
  action = () => {},
  onClose,
  initialvalues,
  isLoading = false,
  selectedPrimaryUnit = "",
  selectedSecondaryUnit = "",
  closeSection = () => {},
  isEditMode = false,
  ...props
}) => {
  const { t } = useTranslation();
  const defaultUnitSchema = useDefaultUnitSchema();
  //to store short names of primary and secondary unit
  const form = useForm({
    resolver: zodResolver(defaultUnitSchema),
    defaultValues: {
      primaryUnit: initialvalues?.primaryUnit || "",
      secondaryUnit: initialvalues?.secondaryUnit || "",
      conversionRate: initialvalues?.conversionRate || "",
    },
  });

  const [watchPrimaryUnit, watchSecondaryUnit] = form.watch([
    "primaryUnit",
    "secondaryUnit",
  ]);

  const quantityFormatter = useQuantityFormatter();

  const { data: units } = useAllInventoryUnits();
  const primaryShort =
    units?.find((unit) => unit?.idx === watchPrimaryUnit)?.short || "";
  const secondaryShort =
    units?.find((unit) => unit?.idx === watchSecondaryUnit)?.short || "";

  function onSubmit(values) {
    const submitValues = {
      ...values,
      conversionRate: values?.conversionRate ?? 1,
    };
    action(submitValues);
    onClose && onClose();
  }

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={(e) => {
            e.stopPropagation();
            form.handleSubmit(onSubmit)(e);
          }}
          {...props}
        >
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="primaryUnit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("primaryUnit")}</FormLabel>
                    <UnitsComboBox
                      isEditMode={isEditMode}
                      value={field.value}
                      onChange={(value) => {
                        if (!value) {
                          form.setValue("conversionRate", "");
                        }
                        field.onChange(value);
                      }}
                      units={units}
                      disabledUnit={watchSecondaryUnit}
                      placeholder={type === "product" ? "egKilogram" : "egDays"}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="secondaryUnit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("secondaryUnit")}</FormLabel>
                    <UnitsComboBox
                      isEditMode={isEditMode}
                      value={field.value}
                      onChange={(value) => {
                        if (!value) {
                          form.setValue("conversionRate", "");
                        }
                        field.onChange(value);
                      }}
                      units={units}
                      disabledUnit={watchPrimaryUnit}
                      placeholder={type === "product" ? "egGram" : "egHours"}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="conversionRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("conversionRate")}</FormLabel>
                    <FormControl>
                      <PositiveDecimalInput
                        decimalPlace={2}
                        intent="transparent"
                        placeholder="egOne"
                        disabled={
                          !watchPrimaryUnit ||
                          !watchSecondaryUnit ||
                          (isEditMode && initialvalues?.conversionRate)
                        }
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                    {watchPrimaryUnit && watchSecondaryUnit && (
                      <div className="flex gap-2 items-center text-16 pt-1">
                        <span aria-hidden className="text-primary">
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 18 18"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M9.0013 13.168C9.23741 13.168 9.43533 13.0881 9.59505 12.9284C9.75478 12.7687 9.83464 12.5707 9.83464 12.3346V9.0013C9.83464 8.76519 9.75478 8.56728 9.59505 8.40755C9.43533 8.24783 9.23741 8.16797 9.0013 8.16797C8.76519 8.16797 8.56728 8.24783 8.40755 8.40755C8.24783 8.56728 8.16797 8.76519 8.16797 9.0013V12.3346C8.16797 12.5707 8.24783 12.7687 8.40755 12.9284C8.56728 13.0881 8.76519 13.168 9.0013 13.168ZM9.0013 6.5013C9.23741 6.5013 9.43533 6.42144 9.59505 6.26172C9.75478 6.102 9.83464 5.90408 9.83464 5.66797C9.83464 5.43186 9.75478 5.23394 9.59505 5.07422C9.43533 4.9145 9.23741 4.83464 9.0013 4.83464C8.76519 4.83464 8.56728 4.9145 8.40755 5.07422C8.24783 5.23394 8.16797 5.43186 8.16797 5.66797C8.16797 5.90408 8.24783 6.102 8.40755 6.26172C8.56728 6.42144 8.76519 6.5013 9.0013 6.5013ZM9.0013 17.3346C7.84852 17.3346 6.76519 17.1159 5.7513 16.6784C4.73741 16.2409 3.85547 15.6471 3.10547 14.8971C2.35547 14.1471 1.76172 13.2652 1.32422 12.2513C0.886719 11.2374 0.667969 10.1541 0.667969 9.0013C0.667969 7.84852 0.886719 6.76519 1.32422 5.7513C1.76172 4.73741 2.35547 3.85547 3.10547 3.10547C3.85547 2.35547 4.73741 1.76172 5.7513 1.32422C6.76519 0.886719 7.84852 0.667969 9.0013 0.667969C10.1541 0.667969 11.2374 0.886719 12.2513 1.32422C13.2652 1.76172 14.1471 2.35547 14.8971 3.10547C15.6471 3.85547 16.2409 4.73741 16.6784 5.7513C17.1159 6.76519 17.3346 7.84852 17.3346 9.0013C17.3346 10.1541 17.1159 11.2374 16.6784 12.2513C16.2409 13.2652 15.6471 14.1471 14.8971 14.8971C14.1471 15.6471 13.2652 16.2409 12.2513 16.6784C11.2374 17.1159 10.1541 17.3346 9.0013 17.3346Z"
                              fill="currentColor"
                            />
                          </svg>
                        </span>
                        <span>
                          1 {primaryShort}{" "}
                          <span className="text-default-secondary">
                            = {quantityFormatter(field.value) || "?"}{" "}
                            {watchSecondaryUnit ? secondaryShort : "?"}
                          </span>
                        </span>
                      </div>
                    )}
                  </FormItem>
                )}
              />
              {isEditMode && initialvalues?.conversionRate > 0 && (
                <div className="flex gap-2 bg-surface-info items-center p-4 rounded-lg">
                  <span className="text-info">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 18 18"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M9.0013 13.168C9.23741 13.168 9.43533 13.0881 9.59505 12.9284C9.75478 12.7687 9.83464 12.5707 9.83464 12.3346V9.0013C9.83464 8.76519 9.75478 8.56728 9.59505 8.40755C9.43533 8.24783 9.23741 8.16797 9.0013 8.16797C8.76519 8.16797 8.56728 8.24783 8.40755 8.40755C8.24783 8.56728 8.16797 8.76519 8.16797 9.0013V12.3346C8.16797 12.5707 8.24783 12.7687 8.40755 12.9284C8.56728 13.0881 8.76519 13.168 9.0013 13.168ZM9.0013 6.5013C9.23741 6.5013 9.43533 6.42144 9.59505 6.26172C9.75478 6.102 9.83464 5.90408 9.83464 5.66797C9.83464 5.43186 9.75478 5.23394 9.59505 5.07422C9.43533 4.9145 9.23741 4.83464 9.0013 4.83464C8.76519 4.83464 8.56728 4.9145 8.40755 5.07422C8.24783 5.23394 8.16797 5.43186 8.16797 5.66797C8.16797 5.90408 8.24783 6.102 8.40755 6.26172C8.56728 6.42144 8.76519 6.5013 9.0013 6.5013ZM9.0013 17.3346C7.84852 17.3346 6.76519 17.1159 5.7513 16.6784C4.73741 16.2409 3.85547 15.6471 3.10547 14.8971C2.35547 14.1471 1.76172 13.2652 1.32422 12.2513C0.886719 11.2374 0.667969 10.1541 0.667969 9.0013C0.667969 7.84852 0.886719 6.76519 1.32422 5.7513C1.76172 4.73741 2.35547 3.85547 3.10547 3.10547C3.85547 2.35547 4.73741 1.76172 5.7513 1.32422C6.76519 0.886719 7.84852 0.667969 9.0013 0.667969C10.1541 0.667969 11.2374 0.886719 12.2513 1.32422C13.2652 1.76172 14.1471 2.35547 14.8971 3.10547C15.6471 3.85547 16.2409 4.73741 16.6784 5.7513C17.1159 6.76519 17.3346 7.84852 17.3346 9.0013C17.3346 10.1541 17.1159 11.2374 16.6784 12.2513C16.2409 13.2652 15.6471 14.1471 14.8971 14.8971C14.1471 15.6471 13.2652 16.2409 12.2513 16.6784C11.2374 17.1159 10.1541 17.3346 9.0013 17.3346Z"
                        fill="currentColor"
                      />
                    </svg>{" "}
                  </span>
                  <p className="text-info">
                    {t("conversionRateCannotBeChanged")}
                  </p>
                </div>
              )}
            </div>
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            <DialogClose asChild>
              <Button
                intent="outline"
                onClick={() => {
                  if (!initialvalues?.primaryUnit && closeSection) {
                    closeSection();
                  }
                }}
              >
                {t("cancel")}
              </Button>
            </DialogClose>
            <ButtonWithLoader
              type="submit"
              intent="primary"
              disabledAndLoading={isLoading}
            >
              {t("save")}
            </ButtonWithLoader>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const UnitsComboBox = forwardRef(function (
  { value, onChange, units, placeholder, disabledUnit, isEditMode = false },
  ref,
) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const filteredUnits = units?.filter((unit) => {
    if (isEditMode) {
      // In edit mode, exclude selected value
      return unit.idx !== disabledUnit && unit.idx !== value;
    } else {
      // In non-edit mode, only exclude other unit value
      return unit.idx !== disabledUnit;
    }
  });
  const displayValue = units?.find((unit) => unit.idx === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FormControl>
          <ButtonAsInput
            intent="transparent"
            ref={ref}
            displayValue={displayValue}
            containerClassname="max-w-10/11 truncate"
          >
            {displayValue
              ? `${displayValue?.name} (${displayValue?.short})`
              : t(placeholder)}
          </ButtonAsInput>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent
        portal={false}
        sameAsTriggerWidth
        className="border border-border p-0"
      >
        <Command>
          <CommandInput placeholder={t("searchUnits")} />
          <CommandEmpty>{t("notUnitFound")}</CommandEmpty>
          <CommandList>
            {filteredUnits?.map((unit) => {
              const isSelected = unit.idx === value;
              return (
                <CommandItem
                  key={unit.idx}
                  value={unit.name}
                  onSelect={() => {
                    onChange(isSelected ? "" : unit.idx);
                    setOpen(false);
                  }}
                >
                  <CommandItemIndicator isSelected={isSelected} />
                  <span className="break-all">
                    {unit?.name} ({unit?.short})
                  </span>
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
});

UnitsComboBox.displayName = "UnitsComboBox";

function useDefaultUnitSchema() {
  const { t } = useTranslation();
  return z
    .object({
      primaryUnit: z.any().optional(),
      secondaryUnit: z.any().optional(),
      conversionRate: z.coerce
        .number({ invalid_type_error: t("conversionRateMustBeNumber") })
        .optional(),
    })
    .refine(
      (val) =>
        //primaryUnit is required if secondary unit is selected
        val.secondaryUnit === "" || val.primaryUnit !== "",
      {
        message: t("primaryUnitIsRequired"),
        path: ["primaryUnit"],
      },
    )
    .refine(
      (val) =>
        // Check if both primaryUnit and secondaryUnit are selected
        val.primaryUnit === "" ||
        val.secondaryUnit === "" ||
        val.conversionRate >= 0.01,
      {
        message: t("conversionRateIsRequired"),
        path: ["conversionRate"],
      },
    );
}

export { DefaultUnitForm, DefaultUnitDialogContent };
