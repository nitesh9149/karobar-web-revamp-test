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
import { IconButtonLink } from "@/components/ui/icon-button";
import { useShallow } from "zustand/react/shallow";
import { useUpdatePartySettings } from "../queries-mutations";
import { debounce } from "@/utils";
import { useBusinessStore } from "@/stores/business";
import mixpanel from "@/lib/mixpanel";

const ManagePartiesSections = () => {
  const { mutate } = useUpdatePartySettings();

  const {
    isPersonalFinance,
    partyCategory,
    uploadPartyImage,
    updatePartySettings,
  } = useBusinessStore(
    useShallow((state) => ({
      isPersonalFinance: state.business.isPersonalFinance,
      partyCategory: state.settings.partySettings.partyCategory,
      uploadPartyImage: state.settings.partySettings.uploadPartyImage,
      updatePartySettings: state.updatePartySettings,
    })),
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

      {!isPersonalFinance && (
        <CardWrapper>
          <div className="w-full flex items-center justify-between">
            <CardBody>
              <BodyMd className="font-medium">Party Category</BodyMd>
              <BodySm className="text-12 font-medium">
                Enable Party Category to effortlessly manage parties.
              </BodySm>
            </CardBody>

            <Switch
              defaultChecked={partyCategory}
              onCheckedChange={debounce((checked) => {
                mixpanel.trackPartySettings({ partyCategory: checked });
                updatePartySettings({ partyCategory: checked });
                mutate({ meta: { party_category: checked } });
              })}
            />
          </div>

          {partyCategory && (
            <>
              <CardSeparator />
              <div
                onClick={() =>
                  mixpanel.trackPartySettings({ manageCategory: true })
                }
                className="w-full flex justify-between items-center"
              >
                <ButtonLink
                  size="2"
                  intent="plain"
                  className="p-0"
                  href="/settings/feature-settings/parties/categories"
                >
                  Manage Party Categories
                </ButtonLink>
                <IconButtonLink
                  size="3"
                  intent="ghost"
                  href="/settings/feature-settings/parties/categories"
                >
                  <CaretRight />
                </IconButtonLink>
              </div>
            </>
          )}
        </CardWrapper>
      )}

      <Card className="flex-row items-center">
        <CardBody>
          <BodyMd className="text-left font-medium">Upload Party Image</BodyMd>
          <BodySm className="text-12 font-medium">
            Enable party image uploads to recognize parties easily
          </BodySm>
        </CardBody>

        <Switch
          defaultChecked={uploadPartyImage}
          onCheckedChange={debounce((checked) => {
            mixpanel.trackPartySettings({ uploadImage: checked });
            updatePartySettings({ uploadPartyImage: checked });
            mutate({ meta: { upload_party_image: checked } });
          })}
        />
      </Card>
    </div>
  );
};

export { ManagePartiesSections };
