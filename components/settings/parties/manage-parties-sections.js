"use client";
import React, { useState } from "react";
import { BodyMd, BodySm } from "../../ui/typography";
import { CaretRight } from "../../icons";
import { Switch } from "../../ui/switch";
import { ButtonLink } from "../../ui/button";
import {
  Card,
  CardBody,
  CardSeparator,
  CardWrapper,
} from "@/components/ui/card";
import { IconButton, iconButtonVariants } from "@/components/ui/icon-button";
import Link from "next/link";

export const ManagePartiesSections = () => {
  const [isPartiesChecked, setPartiesChecked] = useState(false);
  const [isPartyImageChecked, setPartyImageChecked] = useState(false);
  return (
    <div className="space-y-4 w-full lg:max-w-[620px]">
      <Card className="flex-row items-center">
        <CardBody>
          <Link
            href="/settings/feature-settings/parties/custom-fields"
            aria-describedby="manageCustomFields"
            className="font-medium text-16 text-default"
          >
            Manage Custom Fields
          </Link>
          <BodySm id="manageCustomFields" className="text-12 font-medium">
            Manage Custom Fields for party-related information
          </BodySm>
        </CardBody>
        <IconButton
          href="/settings/feature-settings/parties/custom-fields"
          label="Manage Custom Fields"
          aria-describedby="manageCustomFields"
          intent="ghost"
        >
          <CaretRight />
        </IconButton>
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
            aria-describedby="partyCategory"
            checked={isPartiesChecked}
            onCheckedChange={setPartiesChecked}
          />
        </div>
        {isPartiesChecked && (
          <>
            <CardSeparator />
            <div className="w-full flex justify-between items-center">
              <ButtonLink
                href="/settings/feature-settings/parties/categories"
                intent="plain"
              >
                Manage Parties
              </ButtonLink>
              <Link
                href="/settings/feature-settings/parties/categories"
                aria-label="Manage Parties"
                aria-describedby="partyCategory"
                className={iconButtonVariants({ intent: "ghost", size: 3 })}
              >
                <CaretRight />
              </Link>
            </div>
          </>
        )}
      </CardWrapper>
      <Card className="flex-row items-center">
        <CardBody>
          <BodyMd id="partyImageLabel" weight="500" className="text-left">
            Upload Party Image
          </BodyMd>
          <BodySm id="partyImageDesc" className="text-12 font-medium">
            Enable party image uploads to recognize parties easily
          </BodySm>
        </CardBody>
        <Switch
          aria-labelledby="partyImageLabel"
          aria-describedby="partyImageDesc"
          checked={isPartyImageChecked}
          onCheckedChange={setPartyImageChecked}
        />
      </Card>
    </div>
  );
};
