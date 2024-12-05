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

const debouncedTrackHandler = debounce((properties) => {
  mixpanel.trackEditBusinessCardAction(properties);
});

function BusinessForm({ handleValueChange, formValues, removeFile }) {
  return (
    <form>
      <div className="w-full md:max-w-[400px] 2xl:w-[400px] flex flex-col gap-y-6">
        <div className="flex flex-col gap-1">
          <Label htmlFor="yourName">Your Name</Label>
          <InputwithIcons
            id="yourName"
            name="yourName"
            startIcon={<PersonIcon />}
            placeholder="Enter your name"
            value={formValues?.yourName}
            onChange={(e) => {
              handleValueChange(e);
              debouncedTrackHandler({ name: Boolean(e.target.value) });
            }}
          />
        </div>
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
              debouncedTrackHandler({ businessName: Boolean(e.target.value) });
            }}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessAddress">Business Address</Label>
          <InputwithIcons
            id="businessAddress"
            name="businessAddress"
            value={formValues?.businessAddress}
            startIcon={<LocationIcon />}
            placeholder="Enter business address"
            onChange={(e) => {
              handleValueChange(e);
              debouncedTrackHandler({
                businessAddress: Boolean(e.target.value),
              });
            }}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="contactNumber">Your Contact Number</Label>
          <InputwithIcons
            id="contactNumber"
            name="contactNumber"
            value={formValues?.contactNumber}
            onChange={(e) => {
              handleValueChange(e);
              debouncedTrackHandler({ phoneNumber: Boolean(e.target.value) });
            }}
            startIcon={<CallIcon />}
            maxLength="17"
            placeholder="Enter your contact number"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessEmail">Business Email</Label>
          <InputwithIcons
            id="businessEmail"
            name="businessEmail"
            value={formValues?.businessEmail}
            onChange={(e) => {
              handleValueChange(e);
              debouncedTrackHandler({ email: Boolean(e.target.value) });
            }}
            startIcon={<MailIcon />}
            placeholder="Enter business email"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessImage">Business Logo</Label>
          <BusinessPhotoUpload
            id="businessImage"
            name="businessImage"
            value={formValues.businessImage}
            onChange={(e) => {
              handleValueChange(e);
              debouncedTrackHandler({ logo: Boolean(e.target.files[0]) });
            }}
            removeFile={removeFile}
            type="file"
            accept="image/*"
          />
        </div>
      </div>
    </form>
  );
}

export { BusinessForm };
