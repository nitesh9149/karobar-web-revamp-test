import React from "react";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { CaretRight } from "@/components/icons";
import { Switch } from "@/components/ui/switch";
import { ButtonLink } from "@/components/ui/button";
import {
  Card,
  CardBody,
  CardSeparator,
  CardWrapper,
} from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { useUpdatePartySettings } from "@/query-mutations/parties";
import { useFeatureSetting } from "@/context/feature-setting";
import { useShallow } from "zustand/react/shallow";

const ManagePartiesSections = () => {
  const { mutate } = useUpdatePartySettings();

  const { uploadPartyImage, updatePartySetting, partyCategory } =
    useFeatureSetting(
      useShallow((state) => ({
        uploadPartyImage: state.partySettings.uploadPartyImage,
        partyCategory: state.partySettings.partyCategory,
        updatePartySetting: state.updatePartySetting,
      }))
    );

  return (
    <div className="space-y-4 w-full lg:max-w-[620px]">
      {/* <Card
        href="/settings/feature-settings/parties/custom-fields"
        className="flex-row items-center"
      >
        <CardBody>
          <BodyMd className="font-medium">Manage Custom Fields</BodyMd>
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
            defaultChecked={partyCategory}
            onCheckedChange={(checked) => {
              updatePartySetting({
                partyCategory: checked,
              });
              mutate({ meta: { party_category: checked } });
            }}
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
                Manage Party Categories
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

      <Card className="flex-row items-center">
        <CardBody>
          <BodyMd className="text-left font-medium">Upload Party Image</BodyMd>
          <BodySm className="text-12 font-medium">
            Enable party image uploads to recognize parties easily
          </BodySm>
        </CardBody>

        <Switch
          defaultChecked={uploadPartyImage}
          onCheckedChange={(checked) => {
            updatePartySetting({
              uploadPartyImage: checked,
            });
            mutate({ meta: { upload_party_image: checked } });
          }}
        />
      </Card>
    </div>
  );
};

export { ManagePartiesSections };
