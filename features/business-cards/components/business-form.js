import {
  CallIcon,
  LocationIcon,
  MailIcon,
  PersonIcon,
  StoreIcon,
} from "@/components/icons";
import { Label } from "@/components/ui/label";
import mixpanel from "@/lib/mixpanel";
import { debounce } from "@/utils";
import { InputwithIcons } from "@/components/ui/input";
import { BusinessPhotoUpload } from "@/components/business-photo-upload";
import { useTranslation } from "next-i18next";

const debouncedTrackHandler = debounce((properties) => {
  mixpanel.trackEditBusinessCardAction(properties);
});

function BusinessForm({ handleValueChange, formValues, removeFile }) {
  const { t } = useTranslation();
  return (
    <form>
      <div className="w-full md:max-w-[400px] 2xl:w-[400px] flex flex-col gap-y-6">
        <div className="flex flex-col gap-1">
          <Label htmlFor="yourName">{t("yourName")}</Label>
          <InputwithIcons
            id="yourName"
            name="yourName"
            startIcon={<PersonIcon />}
            placeholder={t("enterYourName")}
            value={formValues?.yourName}
            onChange={(e) => {
              handleValueChange(e);
              debouncedTrackHandler({ name: Boolean(e.target.value) });
            }}
          />
        </div>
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
              debouncedTrackHandler({ businessName: Boolean(e.target.value) });
            }}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessAddress">{t("businessAddress")}</Label>
          <InputwithIcons
            id="businessAddress"
            name="businessAddress"
            value={formValues?.businessAddress}
            startIcon={<LocationIcon />}
            placeholder={t("enterBusinessAddress")}
            onChange={(e) => {
              handleValueChange(e);
              debouncedTrackHandler({
                businessAddress: Boolean(e.target.value),
              });
            }}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="contactNumber">{t("yourContactNumber")}</Label>
          <InputwithIcons
            maxLength="17"
            id="contactNumber"
            name="contactNumber"
            startIcon={<CallIcon />}
            value={formValues?.contactNumber}
            placeholder={t("enterContactNumber")}
            onChange={(e) => {
              handleValueChange(e);
              debouncedTrackHandler({ phoneNumber: Boolean(e.target.value) });
            }}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessEmail">{t("businessEmail")}</Label>
          <InputwithIcons
            id="businessEmail"
            name="businessEmail"
            startIcon={<MailIcon />}
            value={formValues?.businessEmail}
            placeholder={t("enterYourBusinessEmail")}
            onChange={(e) => {
              handleValueChange(e);
              debouncedTrackHandler({ email: Boolean(e.target.value) });
            }}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessImage">{t("businessLogo")}</Label>
          <BusinessPhotoUpload
            type="file"
            accept="image/*"
            id="businessImage"
            name="businessImage"
            removeFile={removeFile}
            value={formValues.businessImage}
            onChange={(e) => {
              handleValueChange(e);
              debouncedTrackHandler({ logo: Boolean(e.target.files[0]) });
            }}
          />
        </div>
      </div>
    </form>
  );
}

export { BusinessForm };
