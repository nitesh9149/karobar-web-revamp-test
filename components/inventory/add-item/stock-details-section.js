"use client";
import { BellIcon, CaretRight, InfoCircledIcon } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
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
import {
  DatePicker,
  Input,
  InputwithDropdown,
  InputwithIcons,
} from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { useToggle } from "@/hooks/use-toggle";
import React from "react";
import { primaryUnitOptions } from "@/components/default-unit-form";

export const StockDetailsSection = ({ control, toggleOpeningStockDialog }) => {
  const [isStockAlert, toggleStockAlert] = useToggle();
  const [isSerialTracking, toggleSerialTracking] = useToggle();
  const [isBatchTracking, toggleBatchTracking] = useToggle();
  const [isBatchCloseDialogOpen, toggleBatchCloseDialog] = useToggle();
  const [isSerialCloseDialogOpen, toggleSerialCloseDialog] = useToggle();
  const unitSelected = true;
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
      </div>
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
        <Card
          onClick={toggleOpeningStockDialog}
          className="cursor-pointer flex-row items-center"
        >
          <CardBody>
            <BodyMd weight="600">Opening Stock</BodyMd>
            <BodySm id="stockDesc">Add serial numbers of opening stocks</BodySm>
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
      )}
      {!isSerialTracking && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={control}
            name="openingStock"
            render={({ field: { value, onChange, ...rest } }) => (
              <FormItem>
                <FormLabel>Opening Stock</FormLabel>
                {!unitSelected ? (
                  <FormControl>
                    <InputwithIcons
                      type="number"
                      value={value.stock}
                      onChange={(e) => onChange(e.target.value)}
                      endIcon="/kg"
                      {...rest}
                    />
                  </FormControl>
                ) : (
                  <InputwithDropdown
                    value={value.stock}
                    onChange={(e) =>
                      onChange({ ...value, stock: e.target.value })
                    }
                    type="number"
                    selectValue={value.unit}
                    className="pr-28"
                    onSelectChange={(val) => onChange({ stock: "", unit: val })}
                    options={primaryUnitOptions}
                    {...rest}
                  />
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
                <FormLabel>As Of Date</FormLabel>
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
      )}
      <Card className="border-border md:flex-col space-y-6">
        <div className="w-full flex justify-between items-center">
          <div className="flex flex-col gap-1 justify-center">
            <div className="flex items-center gap-2">
              <span className="p-1">
                <BellIcon />
              </span>
              <BodyMd weight="600">Low Stock Alert</BodyMd>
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
              render={({ field }) => (
                <FormItem className="self-stretch">
                  <FormLabel>Low Stock Quantity</FormLabel>
                  <FormControl>
                    <InputwithIcons
                      placeholder="Enter Stock Quantity"
                      endIcon="/kg"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </>
        )}
      </Card>
      <TrackingAlertDialog
        isOpen={isBatchCloseDialogOpen}
        toggleDialog={toggleBatchCloseDialog}
        action={toggleBatchTracking}
        type="Batch"
      />
      <TrackingAlertDialog
        isOpen={isSerialCloseDialogOpen}
        toggleDialog={toggleSerialCloseDialog}
        action={toggleSerialTracking}
      />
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
      <AlertDialogContent className="max-w-[430px]">
        <AlertDialogHeader>
          <AlertDialogTitle>Turn Off {type} Tracking?</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription>
          Are you sure you want to turn off {type} tracking for your inventory?
        </AlertDialogDescription>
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
      </AlertDialogContent>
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
