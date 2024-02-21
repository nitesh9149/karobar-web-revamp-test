"use client";
import { InfoCircledIcon } from "@/components/icons";
import { Card, CardSeparator } from "@/components/ui/card";
import { FormControl, FormItem, FormLabel } from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import { InputwithIcons } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BodyMd } from "@/components/ui/typography";
import React, { useState } from "react";

export const StockDetailsCard = ({ field }) => {
  const [isChecked, setChecked] = useState(false);
  return (
    <>
      <Card className="border-border md:flex-col">
        <div className="w-full flex justify-between items-center">
          <div className="flex flex-col gap-1 justify-center">
            <div className="flex items-center gap-2">
              <BodyMd weight="400">Low Stock Alert</BodyMd>
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButton label="Info" intent="ghost" size="1">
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
            checked={isChecked}
            onCheckedChange={setChecked}
          />
        </div>
        {isChecked && (
          <>
            <CardSeparator />
            <FormItem className="self-stretch">
              <FormLabel>Low Stock Quantity</FormLabel>
              <FormControl>
                <InputwithIcons
                  placeholder="Enter Stock Quantity"
                  endIcon="Kg"
                  {...field}
                />
              </FormControl>
            </FormItem>
          </>
        )}
      </Card>
    </>
  );
};
