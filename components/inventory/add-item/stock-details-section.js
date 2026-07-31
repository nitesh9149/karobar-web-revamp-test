import {
  BellIcon,
  CaretRight,
  ChevronDown,
  InfoCircledIcon,
} from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardSeparator } from "@/components/ui/card";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import { DatePicker, Input, PositiveDecimalInput } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { useToggle } from "@/hooks/use-toggle";
import React from "react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  AddSerialNumberDialogContent,
  AddSerialNumberForm,
} from "../add-serial-number-form";
import * as SelectPrimitive from "@radix-ui/react-select";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectValue,
} from "@/components/ui/select";
import { useShallow } from "zustand/react/shallow";
import { useBusinessStore } from "@/stores/business";
import { useIsTransactionDateLocked } from "@/hooks/use-staff-permission-check";

export const StockDetailsSection = ({
  control,
  watch,
  setValue,
  isEditMode,
  units,
  selectedPrimaryUnit,
  selectedSecondaryUnit,
}) => {
  //for quantity related inputs, we access decimal places from inv settings
  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    })),
  );

  const watchLowStock = watch("lowStockQuantity");
  const watchOpeningStock = watch("openingStock");
  const [isAddSerialNumberDialogOpen, toggleSerialNumberDialog] = useToggle();
  const [isStockAlert, toggleStockAlert] = useToggle(!!watchLowStock.stock);
  const [isSerialTracking, toggleSerialTracking] = useToggle();
  const [isBatchTracking, toggleBatchTracking] = useToggle();
  const isTransactionDateLocked = useIsTransactionDateLocked();
  const [isBatchCloseDialogOpen, toggleBatchCloseDialog] = useToggle();
  const [isSerialCloseDialogOpen, toggleSerialCloseDialog] = useToggle();
  const { primaryUnit, secondaryUnit, conversionRate } = units;

  //if no opening stock, low stock alert should be disabled
  const resetLowStock = () => {
    if (isStockAlert) {
      toggleStockAlert(false);
    }
    setValue("lowStockQuantity", { stock: "", type: "primary" });
  };
  return (
    <>
      {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TrackingCard
          checked={isBatchTracking}
          onChange={
            isBatchTracking
              ? toggleBatchCloseDialog
              : !isSerialTracking
              ? toggleBatchTracking
              : null
          }
          title="Batch Tracking"
        />
        <TrackingCard
          checked={isSerialTracking}
          onChange={
            isSerialTracking
              ? toggleSerialCloseDialog
              : !isBatchTracking
              ? toggleSerialTracking
              : null
          }
          title="Serial Tracking"
        />
      </div> */}
      {isBatchTracking && (
        <>
          <FormField
            control={control}
            name="batchName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Batch Name</FormLabel>
                <FormControl>
                  <Input placeholder="eg. Batch 1" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={control}
              name="mfgDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mfg Date</FormLabel>
                  <FormControl>
                    <DatePicker
                      date={field.value}
                      setDate={(value) => field.onChange(value)}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name="expiryDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Expiry Date</FormLabel>
                  <FormControl>
                    <DatePicker
                      date={field.value}
                      setDate={(value) => field.onChange(value)}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </>
      )}
      {isSerialTracking && (
        <FormField
          control={control}
          name="serial"
          render={({ field }) => (
            <FormItem>
              <Dialog
                open={isAddSerialNumberDialogOpen}
                onOpenChange={toggleSerialNumberDialog}
              >
                <DialogTrigger asChild>
                  <Card className="cursor-pointer flex-row items-center">
                    <CardBody>
                      <BodyMd className="font-semibold">Opening Stock</BodyMd>
                      <BodySm id="stockDesc">
                        Add serial numbers of opening stocks
                      </BodySm>
                    </CardBody>
                    <IconButton
                      intent="ghost"
                      size="1"
                      label="Opening Stock"
                      aria-describedby="stockDesc"
                    >
                      <CaretRight />
                    </IconButton>
                  </Card>
                </DialogTrigger>
                <AddSerialNumberDialogContent title="Add Serial Number">
                  <AddSerialNumberForm
                    onChange={(value) => field.onChange(value)}
                    value={field.value}
                    onClose={toggleSerialNumberDialog}
                  />
                </AddSerialNumberDialogContent>
              </Dialog>
            </FormItem>
          )}
        />
      )}
      {!isSerialTracking && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={control}
            name="openingStock"
            render={({ field: { value, onChange, ...rest } }) => (
              <FormItem>
                <FormLabel>Opening Stock</FormLabel>
                {primaryUnit && secondaryUnit && !isEditMode ? (
                  <UnitsInputWIthSelect
                    decimalPlace={inventorySettings.decimalPlaces}
                    value={value}
                    onChange={(value) => {
                      onChange(value);
                      if (value?.stock === "") {
                        resetLowStock();
                      }
                    }}
                    options={[
                      { label: selectedPrimaryUnit, value: "primary" },
                      { label: selectedSecondaryUnit, value: "secondary" },
                    ]}
                    conversionRate={conversionRate}
                  />
                ) : (
                  <FormControl>
                    <PositiveDecimalInput
                      disabled={isEditMode}
                      decimalPlace={inventorySettings.decimalPlaces}
                      value={value.stock}
                      className={selectedPrimaryUnit && "pr-16"}
                      onChange={(val) => {
                        onChange({ ...value, stock: val });
                        if (val === "") {
                          resetLowStock();
                        }
                      }}
                      endIcon={selectedPrimaryUnit}
                      {...rest}
                    />
                  </FormControl>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="asOfDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>As of Date</FormLabel>
                <FormControl>
                  <DatePicker
                    disabled={isEditMode}
                    date={field.value}
                    setDate={(value) => field.onChange(value)}
                    {...field}
                    notPermittedToUse={isTransactionDateLocked}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      )}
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
            disabled={!watchOpeningStock?.stock}
            checked={isStockAlert}
            onCheckedChange={toggleStockAlert}
          />
        </div>
        {isStockAlert && (
          <>
            <CardSeparator />
            <FormField
              control={control}
              name="lowStockQuantity"
              render={({ field: { value, onChange, ...rest } }) => (
                <FormItem className="self-stretch">
                  <FormLabel>Low Stock Quantity</FormLabel>
                  {primaryUnit && secondaryUnit ? (
                    <UnitsInputWIthSelect
                      decimalPlace={inventorySettings.decimalPlaces}
                      value={value}
                      onChange={onChange}
                      conversionRate={conversionRate}
                      options={[
                        { label: selectedPrimaryUnit, value: "primary" },
                        { label: selectedSecondaryUnit, value: "secondary" },
                      ]}
                      {...rest}
                    />
                  ) : (
                    <FormControl>
                      <PositiveDecimalInput
                        decimalPlace={inventorySettings.decimalPlaces}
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
              )}
            />
          </>
        )}
      </Card>
      {/* <TrackingAlertDialog
        isOpen={isBatchCloseDialogOpen}
        toggleDialog={toggleBatchCloseDialog}
        action={toggleBatchTracking}
        type="Batch"
      />
      <TrackingAlertDialog
        isOpen={isSerialCloseDialogOpen}
        toggleDialog={toggleSerialCloseDialog}
        action={toggleSerialTracking}
      /> */}
    </>
  );
};

const TrackingAlertDialog = ({
  isOpen,
  toggleDialog,
  action,
  type = "Serial ",
}) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={toggleDialog}>
      <AlertDialogContentBasic
        className="max-w-[430px]"
        title={`Turn Off ${type} Tracking?`}
        description={`Are you sure you want to turn off ${type} tracking for your inventory?`}
      >
        <AlertDialogFooter className="gap-3">
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              No, Keep
            </Button>
          </AlertDialogCancel>
          <Button
            size="2"
            onClick={() => {
              action();
              toggleDialog();
            }}
          >
            Yes, Turn Off
          </Button>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

const TrackingCard = ({ checked, onChange, title, info = "info" }) => {
  return (
    <Card className="flex-row bg-secondary p-3">
      <div className="flex gap-1 justify-start items-center flex-grow">
        <BodySm className="font-medium text-default">{title}</BodySm>
        <Tooltip>
          <TooltipTrigger asChild>
            <IconButton size="1" intent="ghost">
              <InfoCircledIcon />
            </IconButton>
          </TooltipTrigger>
          <TooltipContent title={info} />
        </Tooltip>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </Card>
  );
};

export const UnitsInputWIthSelect = ({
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
