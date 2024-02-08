"use client";
import React, { useState } from "react";
import { BodyMd, BodySm } from "../../ui/typography";
import { ChevronRight } from "../../icons";
import { Switch } from "../../ui/switch";
import { cn } from "@/lib/utils";
import { buttonVariants } from "../../ui/button";
import Link from "next/link";
import { Card, CardBody } from "@/components/ui/card";

export const ManagePartiesSections = () => {
  const [isPartiesChecked, setPartiesChecked] = useState(false);
  const [isPartyImageChecked, setPartyImageChecked] = useState(false);
  return (
    <div className="space-y-4 w-full lg:max-w-[620px]">
      <Card>
        <CardBody>
          <Link
            href="/settings/feature-settings/parties/custom-fields"
            className="text-left font-medium text-16 text-default"
          >
            Manage Custom Fields
          </Link>
          <BodySm className="text-12 font-medium">
            Manage Custom Fields for party-related information
          </BodySm>
        </CardBody>
        <Link
          href="/settings/feature-settings/parties/custom-fields"
          className="p-2.5"
        >
          <ChevronRight />
        </Link>
      </Card>
      <Card className={cn("flex flex-col gap-4")}>
        <div className="w-full flex items-center justify-between">
          <CardBody>
            <BodyMd weight="500" className="text-left">
              Party Category
            </BodyMd>
            <BodySm className="text-12 font-medium">
              Enable Party Category to effortlessly manage parties.
            </BodySm>
          </CardBody>
          <Switch
            checked={isPartiesChecked}
            onCheckedChange={setPartiesChecked}
          />
        </div>
        {isPartiesChecked && (
          <>
            <div className="full border-t-2 border-t-soft"></div>
            <div className="w-full flex justify-between items-center">
              <Link
                href="/settings/feature-settings/parties/categories"
                className={buttonVariants({ intent: "plain" })}
              >
                Manage Parties
              </Link>
              <Link
                href="/settings/feature-settings/parties/categories"
                className="p-2.5"
              >
                <ChevronRight />
              </Link>
            </div>
          </>
        )}
      </Card>
      <Card className={cn("p-4 flex flex-col gap-4")}>
        <div className="w-full flex items-center justify-between">
          <CardBody>
            <BodyMd weight="500" className="text-left">
              Upload Party Image
            </BodyMd>
            <BodySm className="text-12 font-medium">
              Enable party image uploads to recognize parties easily.{" "}
            </BodySm>
          </CardBody>
          <Switch
            checked={isPartyImageChecked}
            onCheckedChange={setPartyImageChecked}
          />
        </div>
        {isPartyImageChecked && (
          <>
            <div className="full border-t-2 border-t-soft"></div>
            <div className="w-full flex justify-between items-center">
              <Link
                href="/settings/feature-settings/parties/categories"
                className={buttonVariants({ intent: "plain" })}
              >
                Manage Party Image
              </Link>
              <Link
                href="/settings/feature-settings/parties/categories"
                className="p-2.5"
              >
                <ChevronRight />
              </Link>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

ManagePartiesSections;
