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
import { useUpdatePartySettings } from "@/query-mutations/parties";
import { useFeatureSettings } from "@/context/feature-setting";

const ManagePartiesSections = () => {
  const { mutate } = useUpdatePartySettings();
  const { featureSettings, setFeatureSettings } = useFeatureSettings();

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

      <PartyCategoryCard />

      <Card className="flex-row items-center">
        <CardBody>
          <BodyMd className="text-left font-medium">Upload Party Image</BodyMd>
          <BodySm className="text-12 font-medium">
            Enable party image uploads to recognize parties easily
          </BodySm>
        </CardBody>

        <Switch
          defaultChecked={featureSettings.partySettings.uploadPartyImage}
          onCheckedChange={(checked) => {
            setFeatureSettings((prev) => ({
              ...prev,
              partySettings: {
                ...prev.partySettings,
                uploadPartyImage: checked,
              },
            }));
            // mutate({ meta: { upload_party_image: checked } });
          }}
        />
      </Card>
    </div>
  );
};

function PartyCategoryCard() {
  const { mutate } = useUpdatePartySettings();
  const { featureSettings, setFeatureSettings } = useFeatureSettings();

  return (
    <CardWrapper>
      <div className="w-full flex items-center justify-between">
        <CardBody>
          <BodyMd className="font-medium">Party Category</BodyMd>
          <BodySm id="partyCategory" className="text-12 font-medium">
            Enable Party Category to effortlessly manage parties.
          </BodySm>
        </CardBody>
        <Switch
          aria-label="Party Category"
          aria-describedby="partyCategory"
          defaultChecked={featureSettings.partySettings.partyCategory}
          onCheckedChange={(checked) => {
            setFeatureSettings((prev) => ({
              ...prev,
              partySettings: {
                ...prev.partySettings,
                partyCategory: checked,
              },
            }));
            mutate({ meta: { party_category: checked } });
          }}
        />
      </div>

      {featureSettings.partySettings.partyCategory && (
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

export { ManagePartiesSections };
