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
import { useTranslation } from "next-i18next";

function GreetingForm({
  setFormValues,
  cardData,
  handleValueChange,
  formValues,
  removeFile,
}) {
  const { toast } = useToast();
  const { t } = useTranslation();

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
          <Label htmlFor="businessName">{t("businessName")}</Label>
          <InputwithIcons
            id="businessName"
            name="businessName"
            startIcon={<StoreIcon />}
            placeholder={t("enterYourBusinessName")}
            value={formValues?.businessName}
            onChange={(e) => {
              handleValueChange(e);
              mixpanel.trackEditGreetingCardAction({ changeMessage: true });
            }}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessAddress">{t("businessAddress")}</Label>
          <InputwithIcons
            id="businessAddress"
            name="businessAddress"
            startIcon={<LocationIcon />}
            placeholder={t("enterBusinessAddress")}
            value={formValues?.businessAddress}
            onChange={handleValueChange}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="contactNumber">{t("yourContactNumber")}</Label>
          <InputwithIcons
            id="contactNumber"
            name="contactNumber"
            startIcon={<CallIcon />}
            placeholder={t("enterContactNumber")}
            value={formValues?.contactNumber}
            onChange={handleValueChange}
            maxLength="17"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessImage">{t("businessLogo")}</Label>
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
          <Label htmlFor="businessImage">{t("message")}</Label>
          <div className="relative">
            <Textarea
              id="message"
              name="message"
              placeholder={t("enterMessage")}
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
                  title: t("messageCopied"),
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
