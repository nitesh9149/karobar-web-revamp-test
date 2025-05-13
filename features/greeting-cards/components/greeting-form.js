"use client";
import { BusinessPhotoUpload } from "@/components/business-photo-upload";
import { CallIcon, LocationIcon, StoreIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { InputwithIcons } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/text-area";
import VisuallyHidden from "@/components/ui/visually-hidden";
import { useToast } from "@/hooks/use-toast";
import mixpanel from "@/lib/mixpanel";
import { useBusinessStore } from "@/stores/business";
import { writeTextToClipboard } from "@/utils";
import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";

function GreetingForm({
  setFormValues,
  cardData,
  handleValueChange,
  formValues,
  removeFile,
}) {
  const { toast } = useToast();

  const businessData = useBusinessStore(useShallow((state) => state.business));

  useEffect(() => {
    if (businessData) {
      setFormValues({
        businessName: businessData?.name || "",
        businessAddress: businessData?.address || "",
        contactNumber: businessData?.phone_number || "",
        businessImage: businessData?.photo || "",
        message: cardData?.caption || "",
      });
    }
  }, [businessData, cardData, setFormValues]);
  let { businessImage } = formValues;
  return (
    <form>
      <div className="w-full md:w-[400px] flex flex-col gap-y-6">
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessName">Business Name</Label>
          <InputwithIcons
            id="businessName"
            name="businessName"
            startIcon={<StoreIcon />}
            placeholder="Enter business name"
            value={formValues?.businessName}
            onChange={(e) => {
              handleValueChange(e);
              mixpanel.trackEditGreetingCardAction({ changeMessage: true });
            }}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessAddress">Business Address</Label>
          <InputwithIcons
            id="businessAddress"
            name="businessAddress"
            startIcon={<LocationIcon />}
            placeholder="Enter business address"
            value={formValues?.businessAddress}
            onChange={handleValueChange}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="contactNumber">Your Contact Number</Label>
          <InputwithIcons
            id="contactNumber"
            name="contactNumber"
            startIcon={<CallIcon />}
            placeholder="Enter your contact number"
            value={formValues?.contactNumber}
            onChange={handleValueChange}
            maxLength="17"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessImage">Business Logo</Label>
          <BusinessPhotoUpload
            id="businessImage"
            name="businessImage"
            type="file"
            accept="image/*"
            value={businessImage}
            onChange={handleValueChange}
            removeFile={removeFile}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessImage">Message</Label>
          <div className="relative">
            <Textarea
              id="message"
              name="message"
              placeholder="Enter Message"
              value={formValues?.message}
              onChange={handleValueChange}
              rows="4"
            />
            <IconButton
              size="2"
              intent="ghost"
              className="absolute p-0 top-2 right-2 text-icon-icon cursor-pointer hover:bg-transparent"
              onClick={() => {
                writeTextToClipboard(formValues?.message);
                toast({
                  title: "Message Copied!",
                });
              }}
            >
              <span className="material-symbols-outlined ">content_copy</span>
              <VisuallyHidden>Copy Message</VisuallyHidden>
            </IconButton>
          </div>
        </div>
      </div>
    </form>
  );
}
export { GreetingForm };
