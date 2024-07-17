import { BellIcon, ChevronDown, InfoCircledIcon } from "@/components/icons";
import { Card, CardSeparator } from "@/components/ui/card";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BodyMd } from "@/components/ui/typography";
import React, { useEffect, useState } from "react";
import { PositiveDecimalInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectValue,
} from "@/components/ui/select";
import * as SelectPrimitive from "@radix-ui/react-select";

const LowStockSection = ({
  form,
  decimalPlaces,
  units,
  selectedPrimaryUnit,
  selectedSecondaryUnit,
}) => {
  const watchOpeningStock = form.watch("openingStock")?.stock;
  const watchLowStock = form.watch("lowStockQuantity")?.stock;
  const [isLowStockAlert, setLowStockAlert] = useState(!!watchLowStock);
  const { primaryUnit, secondaryUnit, conversionRate } = units;

  useEffect(() => {
    if (!watchOpeningStock) {
      setLowStockAlert(false);
    }
  }, [watchOpeningStock]);

  return (
    <FormField
      control={form.control}
      name="lowStockQuantity"
      render={({ field: { value, onChange, ...rest } }) => (
        <Card className="border-border md:flex-col space-y-6">
          <div className="w-full flex justify-between items-center">
            <div className="flex flex-col gap-1 justify-center">
              <div className="flex items-center gap-2">
                <span className="p-1">
                  <BellIcon />
                </span>
                <BodyMd className="font-semibold">Low Stock Alert</BodyMd>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <IconButton intent="ghost" size="1">
                      <InfoCircledIcon />
                    </IconButton>
                  </TooltipTrigger>
                  <TooltipContent
                    className="max-w-60 text-left"
                    title="How it Works?"
                    shortCut="Our Low Stock Alert feature keeps you informed when inventory levels are running low for an item. "
                  />
                </Tooltip>
              </div>
            </div>
            <Switch
              aria-label="show Low Stock Alert"
              disabled={!watchOpeningStock}
              checked={isLowStockAlert}
              onCheckedChange={(checked) => {
                setLowStockAlert(checked);
                onChange({ stock: "", type: "primary" });
              }}
            />
          </div>
          {isLowStockAlert && (
            <>
              <CardSeparator />
              <FormItem className="self-stretch">
                <FormLabel>Low Stock Quantity</FormLabel>
                {primaryUnit && secondaryUnit ? (
                  <UnitsInputWIthSelect
                    decimalPlace={decimalPlaces}
                    value={value}
                    onChange={onChange}
                    conversionRate={conversionRate}
                    options={[
                      { label: selectedPrimaryUnit, value: "primary" },
                      { label: selectedSecondaryUnit, value: "secondary" },
                    ]}
                  />
                ) : (
                  <FormControl>
                    <PositiveDecimalInput
                      decimalPlace={decimalPlaces}
                      placeholder="Enter Stock Quantity"
                      value={value.stock}
                      className={selectedPrimaryUnit && "pr-16"}
                      onChange={(val) => onChange({ ...value, stock: val })}
                      endIcon={selectedPrimaryUnit}
                      {...rest}
                    />
                  </FormControl>
                )}
                <FormMessage />
              </FormItem>
            </>
          )}
        </Card>
      )}
    />
  );
};

const UnitsInputWIthSelect = ({
  value,
  onChange,
  options,
  placeholder,
  conversionRate,
  decimalPlaces,
  ...props
}) => {
  return (
    <div className="relative w-full">
      <FormControl>
        <PositiveDecimalInput
          decimalPlace={decimalPlaces}
          className="w-full pr-20"
          value={value.stock}
          onChange={(val) => onChange({ ...value, stock: val })}
          placeholder={placeholder}
          {...props}
        />
      </FormControl>
      <Select
        onValueChange={(val) => onChange({ ...value, type: val })}
        value={value?.type || "primary"}
        className="relative"
      >
        <SelectPrimitive.Trigger className="absolute inset-y-1 end-1 bg-surface flex items-center justify-start gap-1 px-3 py-2 border border-border hover:bg-secondary text-default text-14 rounded-3 outline-none ring-offset-2 ring-offset-soft focus-visible:ring-2 focus-visible:ring-focus">
          <SelectValue />
          <SelectPrimitive.Icon>
            <ChevronDown />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectContent align="end">
          {options?.map(({ value, label }) => (
            <SelectItemWithItemText key={value} value={value}>
              {label}
            </SelectItemWithItemText>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export { LowStockSection, UnitsInputWIthSelect };
