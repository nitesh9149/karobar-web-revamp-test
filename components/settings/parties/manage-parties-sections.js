"use client";
import React, { useState } from "react";
import { BodyMd, BodySm } from "../../ui/typography";
import { CaretRight, ChevronRight } from "../../icons";
import { Switch } from "../../ui/switch";
import { buttonVariants } from "../../ui/button";
import Link from "next/link";
import {
  Card,
  CardBody,
  CardSeparator,
  CardWrapper,
} from "@/components/ui/card";
import { iconButtonVariants } from "@/components/ui/icon-button";

export const ManagePartiesSections = () => {
  const [isPartiesChecked, setPartiesChecked] = useState(false);
  const [isPartyImageChecked, setPartyImageChecked] = useState(false);
  return (
    <div className="space-y-4 w-full lg:max-w-[620px]">
      <Card>
        <CardBody>
          <Link
            href="/settings/feature-settings/parties/custom-fields"
            aria-label="Visit Manage Custom Fields Page"
            aria-describedby="manageCustomFields"
            className="font-medium text-16 text-default"
          >
            Manage Custom Fields
          </Link>
          <BodySm id="manageCustomFields" className="text-12 font-medium">
            Manage Custom Fields for party-related information
          </BodySm>
        </CardBody>
        <Link
          href="/settings/feature-settings/parties/custom-fields"
          aria-label="Visit Manage Custom Fields Page"
          aria-describedby="manageCustomFields"
          className={iconButtonVariants({ intent: "ghost" })}
        >
          <CaretRight />
        </Link>
      </Card>
      <CardWrapper>
        <div className="w-full flex items-center justify-between">
          <CardBody>
            <BodyMd weight="500">Party Category</BodyMd>
            <BodySm id="partyCategory" className="text-12 font-medium">
              Enable Party Category to effortlessly manage parties.
            </BodySm>
          </CardBody>
          <Switch
            aria-label="Party Category"
            checked={isPartiesChecked}
            onCheckedChange={setPartiesChecked}
          />
        </div>
        {isPartiesChecked && (
          <>
            <CardSeparator />
            <div className="w-full flex justify-between items-center">
              <Link
                href="/settings/feature-settings/parties/categories"
                className={buttonVariants({ intent: "plain" })}
              >
                Manage Parties
              </Link>
              <Link
                href="/settings/feature-settings/parties/categories"
                aria-label="Visit Manage Parties Page"
                aria-describedby="partyCategory"
                className={iconButtonVariants({ intent: "ghost", size: 3 })}
              >
                <CaretRight />
              </Link>
            </div>
          </>
        )}
      </CardWrapper>
      <Card>
        <CardBody>
          <BodyMd weight="500" className="text-left">
            Upload Party Image
          </BodyMd>
          <BodySm className="text-12 font-medium">
            Enable party image uploads to recognize parties easily.{" "}
          </BodySm>
        </CardBody>
        <Switch
          aria-label="upload party image"
          checked={isPartyImageChecked}
          onCheckedChange={setPartyImageChecked}
        />
      </Card>
    </div>
  );
};

ManagePartiesSections;
