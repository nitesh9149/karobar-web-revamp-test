"use client";
import React, { useState } from "react";
import { BodyMd, BodySm } from "../../ui/typography";
import {
  CaretRight,
  ChevronRight,
  InfoIcon,
  MinusIcon,
  PlusIcon,
} from "../../icons";
import { Switch } from "../../ui/switch";
import {
  Card,
  CardBody,
  CardBodyWrapper,
  CardSeparator,
  CardWrapper,
} from "@/components/ui/card";
import { IconButton, iconButtonVariants } from "@/components/ui/icon-button";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DefaultUnitForm } from "./default-unit-form";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SerialNumberForm } from "./serial-number-form";

export const ManageInventorySections = () => {
  const [isItemImageChecked, setItemImageChecked] = useState(false);
  return (
    <div className="space-y-4 w-full">
      <Card>
        <CardBody>
          <Link
            href="/settings/feature-settings/inventory/custom-fields"
            aria-describedby="manageCustomFields"
            className="font-medium text-16 text-default"
          >
            Manage Custom Fields
          </Link>
          <BodySm id="manageCustomFields" className="text-12 font-medium">
            Manage Custom Fields for inventory-related information
          </BodySm>
        </CardBody>
        <IconButton
          href="/settings/feature-settings/inventory/custom-fields"
          label="Manage Custom Fields"
          aria-describedby="manageCustomFields"
          intent="ghost"
        >
          <CaretRight />
        </IconButton>
      </Card>
      <Card>
        <CardBody>
          <BodyMd id="inventoryImageLabel" weight="500" className="text-left">
            Upload Item Image
          </BodyMd>
          <BodySm id="inventoryImageDesc" className="text-12 font-medium">
            Enable item image uploads to recognize item easily
          </BodySm>
        </CardBody>
        <Switch
          aria-labelledby="inventoryImageLabel"
          aria-describedby="inventoryImageDesc"
          checked={isItemImageChecked}
          onCheckedChange={setItemImageChecked}
        />
      </Card>
    </div>
  );
};

export const PricingSection = () => {
  const [isWholesaleChecked, setWholesaleChecked] = useState(false);
  const [isItemWiseTaxChecked, setItemWiseTaxChecked] = useState(false);
  const [isItemLocationChecked, setItemLocationChecked] = useState(false);
  const [isPartyItemRateChecked, setPartyItemRateChecked] = useState(false);
  const [isPartyDiscountChecked, setPartyDiscountChecked] = useState(false);
  const [showDefaultUnit, setShowDefaultUnit] = useState(false);
  const [quantity, setQuantity] = useState(0);
  return (
    <div className="space-y-2">
      <BodyMd weight="500" className="text-default-tertiary">
        Pricing & Inventory Management
      </BodyMd>
      <div className="p-4 space-y-5 bg-background rounded-4 border border-soft">
        <InventorySettingsCard
          title="Wholesale Price"
          checked={isWholesaleChecked}
          onChange={() => setWholesaleChecked(!isWholesaleChecked)}
        />
        <CardSeparator />
        <InventorySettingsCard
          title="Item Wise Tax"
          checked={isItemWiseTaxChecked}
          onChange={() => setItemWiseTaxChecked(!isItemWiseTaxChecked)}
        />
        <CardSeparator />
        <InventorySettingsCard
          title="Item Location"
          checked={isItemLocationChecked}
          onChange={() => setItemLocationChecked(!isItemLocationChecked)}
        />
        <CardSeparator />
        <InventorySettingsCard
          title="Party Wise Item Rate"
          checked={isPartyItemRateChecked}
          onChange={() => setPartyItemRateChecked(!isPartyItemRateChecked)}
        />
        <CardSeparator />
        <InventorySettingsCard
          title="Party Wise Discount"
          checked={isPartyDiscountChecked}
          onChange={() => setPartyDiscountChecked(!isPartyDiscountChecked)}
        />
        <CardSeparator />
        <div className="space-y-3">
          <InventorySettingsCard
            title="Default Unit"
            aria-label="Show Set Default Unit Section"
            checked={showDefaultUnit}
            onChange={() => setShowDefaultUnit(!showDefaultUnit)}
          />
          {showDefaultUnit && <DefaultUnitDialog />}
        </div>
        <CardSeparator />
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <BodyMd weight="400" id="quantityDesc">
              Quantity (Upto Decimal Places)
            </BodyMd>
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton label="Quantity" intent="ghost" size="1">
                  <InfoIcon />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent className="max-w-40" title="Info of quantity" />
            </Tooltip>
          </div>
          <div className="flex items-center gap-2">
            <IconButton
              onClick={() =>
                setQuantity((prev) => (prev > 0 ? prev - 1 : prev))
              }
              intent="neutralSoft"
              size="2"
              label="Decrease Quantity"
              aria-describedby="quantityDesc"
            >
              <MinusIcon />
            </IconButton>
            <Input
              value={quantity}
              readOnly
              aria-label="Current Quantity"
              className="size-9 text-default-secondary"
              onChange={(e) => {
                if (e.target.value > 4 || e.target.value < 0) return;
                setQuantity(e.target.value);
              }}
            />
            <IconButton
              onClick={() =>
                setQuantity((prev) => (prev < 5 ? prev + 1 : prev))
              }
              intent="neutralSoft"
              size="2"
              label="Increase Quantity"
              aria-describedby="quantityDesc"
            >
              <PlusIcon />
            </IconButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TrackingSection = () => {
  const [isBatchTrackingOpen, setBatchTrackingOpen] = useState(false);
  const [alertDays, setAlertDays] = useState(alertTypes[0].value);
  const [isSerialNumberTrackingOpen, setSerialNumberTrackingOpen] =
    useState(false);
  const [serialNumber, setSerialNumber] = useState("");
  return (
    <div className="space-y-2">
      <BodyMd weight="500" className="text-default-tertiary">
        Inventory Tracking By
      </BodyMd>
      <div className="space-y-4">
        <CardWrapper className="md:flex-col">
          <InventorySettingsCard
            title="Batch Tracking"
            description="Organize items by batches, each with its own pricing and details."
            checked={isBatchTrackingOpen}
            onChange={() => setBatchTrackingOpen(!isBatchTrackingOpen)}
          />
          {isBatchTrackingOpen && (
            <>
              <CardSeparator />
              <CardBodyWrapper className="w-full justify-between">
                <BodySm id="alertLabel" className="font-medium text-default">
                  Alert On Expiry
                </BodySm>
                <Select value={alertDays} onValueChange={setAlertDays}>
                  <SelectTrigger
                    aria-labelledby="alertLabel"
                    className="bg-transparent px-3"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end">
                    {alertTypes.map(({ label, value }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardBodyWrapper>
            </>
          )}
        </CardWrapper>
        <CardWrapper>
          <InventorySettingsCard
            title="Serial Number Tracking"
            description="Manage your inventory with serial and IMEI tracking."
            checked={isSerialNumberTrackingOpen}
            onChange={() =>
              setSerialNumberTrackingOpen(!isSerialNumberTrackingOpen)
            }
          />
          {isSerialNumberTrackingOpen && (
            <>
              <CardSeparator />
              <CardBodyWrapper className="w-full justify-between">
                <BodySm id="serialNumDesc" className="font-medium text-default">
                  Rename Serial Number As
                </BodySm>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      iconEnd={CaretRight}
                      intent="outline"
                      size="2"
                      className="font-normal border-none"
                      aria-describedby="serialNumDesc"
                    >
                      Serial Number
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="p-0 max-w-md">
                    <DialogHeader className="border-b-2 border-soft px-6 pt-6 pb-4">
                      <DialogTitle>Rename Serial Number As</DialogTitle>
                    </DialogHeader>
                    <SerialNumberForm
                      number={serialNumber}
                      onChange={(value) => setSerialNumber(value)}
                    />
                  </DialogContent>
                </Dialog>
              </CardBodyWrapper>
            </>
          )}
        </CardWrapper>
      </div>
    </div>
  );
};

export const OthersSection = () => {
  const [stockCalculationType, setStockCalculationType] = useState(
    stockCalculationTypes[0].value
  );
  return (
    <div className="space-y-2">
      <BodyMd weight="500" className="text-default-tertiary">
        Others
      </BodyMd>
      <Card className="lg:flex-col lg:items-start">
        <div className="flex items-center gap-2">
          <BodyMd weight="500" id="valueCalculation">
            Stock Value Calculation Using
          </BodyMd>
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                label="Stock Value Calculation"
                intent="ghost"
                size="1"
              >
                <InfoIcon />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent className="max-w-40" title="Stock info" />
          </Tooltip>
        </div>
        <ButtonRadioGroup
          aria-labelledby="valueCalculation"
          value={stockCalculationType}
          onValueChange={setStockCalculationType}
        >
          {stockCalculationTypes.map(({ label, value }) => (
            <ButtonRadioItem
              key={value}
              value={value}
              intent={
                value === stockCalculationType
                  ? "primaryAccent"
                  : "neutralAccent"
              }
              size="2"
            >
              {label}
            </ButtonRadioItem>
          ))}
        </ButtonRadioGroup>
      </Card>
    </div>
  );
};

const InventorySettingsCard = ({
  title,
  description,
  info = "This is info",
  checked,
  onChange,
  ...props
}) => {
  return (
    <div className="w-full flex justify-between items-center">
      <div className="flex flex-col gap-1 justify-center">
        <div className="flex items-center gap-2">
          <BodyMd weight={description ? "600" : "400"}>{title}</BodyMd>
          {info && (
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton label={title} intent="ghost" size="1">
                  <InfoIcon />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent className="max-w-40" title={info} />
            </Tooltip>
          )}
        </div>
        {description && <BodySm>{description}</BodySm>}
      </div>
      <Switch
        aria-label={title}
        aria-description={description || ""}
        checked={checked}
        onCheckedChange={onChange}
        {...props}
      />
    </div>
  );
};

const DefaultUnitDialog = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button intent="plain">Set Default Unit</Button>
      </DialogTrigger>
      <DialogContent className="p-0 max-w-md">
        <DialogHeader className="border-b-2 border-soft px-6 pt-6 pb-4">
          <DialogTitle>Set Default Unit</DialogTitle>
        </DialogHeader>
        <DefaultUnitForm />
      </DialogContent>
    </Dialog>
  );
};

const stockCalculationTypes = [
  { label: "Sales Price", value: "salesPrice" },
  { label: "Purchase Price", value: "purchasePrice" },
];

const alertTypes = [
  { label: "No Alert", value: "0" },
  { label: "15 Days", value: "15" },
  { label: "35 Days", value: "35" },
  { label: "45 Days", value: "45" },
  { label: "60 Days", value: "60" },
  { label: "90 Days", value: "90" },
];
