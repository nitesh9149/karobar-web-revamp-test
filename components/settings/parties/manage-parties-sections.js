import React from "react";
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
import { IconButton } from "@/components/ui/icon-button";
import { Skeleton } from "@/components/ui/skeleton";
import { useUpdatePartySettings } from "@/query-mutations/parties";
import { debounce } from "lodash";

const ManagePartiesSections = ({ uploadPartyImage, partyCategory }) => {
  const { mutate } = useUpdatePartySettings();
  return (
    <div className="space-y-4 w-full lg:max-w-[620px]">
      {/* <Card
        href="/settings/feature-settings/parties/custom-fields"
        className="flex-row items-center"
      >
        <CardBody>
          <BodyMd weight="500">Manage Custom Fields</BodyMd>
          <BodySm id="manageCustomFields" className="text-12 font-medium">
            Manage Custom Fields for party-related information
          </BodySm>
        </CardBody>
        <IconButton
          label="Manage Custom Fields"
          aria-describedby="manageCustomFields"
          intent="ghost"
        >
          <CaretRight />
        </IconButton>
      </Card> */}

      <PartyCategoryCard partyCategory={partyCategory} />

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
          key={uploadPartyImage}
          defaultChecked={uploadPartyImage}
          onCheckedChange={debounce((checked) => {
            mutate({ meta: { upload_party_image: checked } });
          }, 300)}
          aria-labelledby="partyImageLabel"
          aria-describedby="partyImageDesc"
        />
      </Card>
    </div>
  );
};

function PartyCategoryCard({ partyCategory }) {
  const { mutate } = useUpdatePartySettings();
  return (
    <CardWrapper>
      <div className="w-full flex items-center justify-between">
        <CardBody>
          <BodyMd weight="500">Party Category</BodyMd>
          <BodySm id="partyCategory" className="text-12 font-medium">
            Enable Party Category to effortlessly manage parties.
          </BodySm>
        </CardBody>
        <Switch
          key={partyCategory}
          aria-label="Party Category"
          aria-describedby="partyCategory"
          defaultChecked={partyCategory}
          onCheckedChange={debounce((checked) => {
            mutate({ meta: { party_category: checked } });
          }, 300)}
        />
      </div>
      {partyCategory && (
        <>
          <CardSeparator />
          <div className="w-full flex justify-between items-center">
            <ButtonLink
              size="2"
              intent="plain"
              className="p-0"
              href="/settings/feature-settings/parties/categories"
            >
              Manage Parties
            </ButtonLink>
            <IconButton
              size="3"
              intent="ghost"
              aria-label="Manage Parties"
              aria-describedby="partyCategory"
              href="/settings/feature-settings/parties/categories"
            >
              <CaretRight />
            </IconButton>
          </div>
        </>
      )}
    </CardWrapper>
  );
}

function ManagePartiesSectionSkeleton() {
  return (
    <div className="space-y-4 w-full lg:max-w-[620px]">
      {/* <Skeleton className="rounded-4 h-16 w-full" /> */}
      <Skeleton className="rounded-4 h-16 w-full" />
      <Skeleton className="rounded-4 h-16 w-full" />
    </div>
  );
}

export { ManagePartiesSections, ManagePartiesSectionSkeleton };
